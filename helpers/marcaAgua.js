// helper de marca de agua y validacion de imagenes con sharp
// sharp trabaja sobre libvips: es rapido y no necesita herramientas externas instaladas en el servidor
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// la fuente viaja dentro del repositorio: asi el texto se dibuja igual en la PC y en el servidor,
// que puede no tener ninguna fuente instalada
const FUENTE = path.resolve(__dirname, '..', 'assets', 'fuentes', 'DejaVuSans-Bold.ttf');

// formatos reales que acepta la aplicacion (nombres que devuelve sharp en metadata().format)
export const FORMATOS_VALIDOS = ['jpeg', 'png', 'webp', 'gif'];

// subcarpeta de uploads donde se guardan las copias con marca de agua ya generadas (cache)
export const CARPETA_MARCADAS = path.join('uploads', 'marcadas');

// lee la cabecera real del archivo y devuelve su formato, o null si no es una imagen legible
// el mimetype que manda el navegador lo decide el cliente y se puede falsificar; la cabecera del archivo no
export async function formatoReal(rutaArchivo) {
  try {
    const meta = await sharp(rutaArchivo).metadata();
    return FORMATOS_VALIDOS.includes(meta.format) ? meta.format : null;
  } catch {
    return null;
  }
}

// dibuja un texto con la fuente incluida y lo devuelve como imagen RGBA del color pedido
// sharp genera el texto como una mascara en escala de grises; se la usa como canal alfa de un color liso
async function textoRgba(texto, color, anchoDestino) {
  const mascara = await sharp({
    text: {
      // se pasa por Pango: el texto del usuario se escapa para que "<" o "&" se vean como caracteres y no como marcado
      text: texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
      font: 'DejaVu Sans Bold 64',
      fontfile: FUENTE,
      dpi: 72,
    },
  })
    .png()
    .toBuffer();

  const { width, height } = await sharp(mascara).metadata();

  // se escala al ancho pedido para que la marca guarde proporcion con la imagen
  const alto = Math.max(1, Math.round((height * anchoDestino) / width));
  const mascaraEscalada = await sharp(mascara).resize(anchoDestino, alto).toColourspace('b-w').toBuffer();

  return sharp({ create: { width: anchoDestino, height: alto, channels: 3, background: color } })
    .joinChannel(mascaraEscalada)
    .png()
    .toBuffer();
}

// arma una "baldosa": el texto en blanco con una sombra oscura, girado y con aire alrededor
// al repetirla sobre toda la imagen la marca no se puede recortar quitando una esquina
async function armarBaldosa(texto, anchoImagen) {
  const anchoTexto = Math.max(80, Math.round(anchoImagen * 0.28));
  const blanco = await textoRgba(texto, { r: 255, g: 255, b: 255 }, anchoTexto);
  const negro = await textoRgba(texto, { r: 0, g: 0, b: 0 }, anchoTexto);
  const { height } = await sharp(blanco).metadata();

  const margen = Math.round(anchoTexto * 0.25);
  const lienzoAncho = anchoTexto + margen * 2;
  const lienzoAlto = height + margen * 2;
  const desplazo = Math.max(1, Math.round(anchoTexto * 0.012));

  // sombra primero, texto blanco encima; el conjunto queda con fondo transparente
  const plano = await sharp({
    create: { width: lienzoAncho, height: lienzoAlto, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([
      { input: negro, left: margen + desplazo, top: margen + desplazo },
      { input: blanco, left: margen, top: margen },
    ])
    .png()
    .toBuffer();

  // se gira -30 grados con fondo transparente y se baja la opacidad (linear multiplica el canal alfa)
  return sharp(plano)
    .rotate(-30, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .linear([1, 1, 1, 0.45], [0, 0, 0, 0])
    .png()
    .toBuffer();
}

// genera la copia con marca de agua de una imagen y la guarda en rutaDestino
// el original NO se toca: la marca se aplica solo sobre la copia que ven los demas usuarios
export async function generarMarcaAgua(rutaOriginal, rutaDestino, texto) {
  // rotate() sin argumentos aplica la orientacion EXIF; sin eso las fotos de celular quedarian giradas
  const { data, info } = await sharp(rutaOriginal).rotate().toBuffer({ resolveWithObject: true });

  let baldosa = await armarBaldosa(texto, info.width);

  // en imagenes muy chicas la baldosa puede ser mas grande que la imagen y sharp no lo permite: se la achica para que entre
  const medida = await sharp(baldosa).metadata();
  if (medida.width > info.width || medida.height > info.height) {
    baldosa = await sharp(baldosa).resize(info.width, info.height, { fit: 'inside' }).png().toBuffer();
  }

  let imagen = sharp(data).composite([{ input: baldosa, tile: true }]);
  const formato = info.format;

  if (formato === 'jpeg') imagen = imagen.jpeg({ quality: 85 });
  else if (formato === 'png') imagen = imagen.png();
  else if (formato === 'webp') imagen = imagen.webp({ quality: 85 });
  else imagen = imagen.gif(); // de un gif animado se usa el primer cuadro

  // se escribe en un archivo temporal y se renombra: si dos pedidos llegan a la vez nunca se lee un archivo a medias
  await fs.promises.mkdir(path.dirname(rutaDestino), { recursive: true });
  const temporal = `${rutaDestino}.${process.pid}.${Date.now()}.tmp`;
  try {
    await imagen.toFile(temporal);
    await fs.promises.rename(temporal, rutaDestino);
  } catch (error) {
    await fs.promises.unlink(temporal).catch(() => { });
    throw error;
  }
}