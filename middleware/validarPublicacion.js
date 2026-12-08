// middleware para validar los datos del formulario de nueva publicacion
// importamos zod para validar datos del formulario
import { z } from 'zod';
import { descartarArchivos } from './upload.js';
import { formatoReal } from '../helpers/marcaAgua.js';

// largo maximo de cada etiqueta, igual al de la columna etiquetas.nombre
export const MAX_ETIQUETA = 50;
// largo maximo del texto de marca de agua, igual al de la columna imagenes.texto_marca_agua
const MAX_MARCA = 100;

// esquema para los datos de la publicacion en si (titulo y descripcion)
export const esquemaPublicacion = z.object({
  titulo: z.string().trim().min(1, 'El titulo es obligatorio').max(150, 'El titulo puede tener hasta 150 caracteres'),
  descripcion: z.string().optional(),
});

// esquema de la licencia elegida para una imagen
const esquemaLicencia = z.enum(['con_copyright', 'sin_copyright']);

// el formulario manda un valor por imagen (licencias y marcas); si llega uno solo Multer lo entrega como texto, por eso se normaliza a lista
function comoLista(valor) {
  if (valor === undefined) return [];
  return Array.isArray(valor) ? valor : [valor];
}

// convierte el texto "naturaleza, Viajes, naturaleza" en una lista limpia: minusculas, sin vacias y sin repetidas
// se exporta para que el formulario de edicion use exactamente la misma regla que el de alta
export function normalizarEtiquetas(texto) {
  return [
    ...new Set(
      (texto || '')
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean),
    ),
  ];
}

// funcion middleware que valida el formulario y deja los datos limpios en req.bodyValidado
export async function validarPublicacion(req, res, next) {
  const archivos = req.files || [];

  // cuando algo falla se borran los archivos ya guardados por multer y se vuelve al formulario
  const rechazar = async (mensajes) => {
    await descartarArchivos(archivos);
    req.session.flash = { tipo: 'error', mensajes };
    return res.redirect('/publicaciones/nueva');
  };

  const resultado = esquemaPublicacion.safeParse(req.body);
  if (!resultado.success) {
    return rechazar(resultado.error.issues.map((e) => e.message));
  }

  // al menos una imagen
  if (archivos.length === 0) {
    return rechazar(['Debes subir al menos una imagen']);
  }

  // el mimetype lo declara el navegador y se puede falsificar: se verifica la cabecera real de cada archivo
  // asi un .exe renombrado a .jpg se rechaza antes de quedar guardado como si fuera una imagen
  for (let i = 0; i < archivos.length; i++) {
    if (!(await formatoReal(archivos[i].path))) {
      return rechazar([`El archivo ${i + 1} no es una imagen valida (jpg, png, webp o gif)`]);
    }
  }

  // etiquetas: al menos una, sin repetidas y con el largo que admite la base
  const etiquetas = normalizarEtiquetas(req.body.etiquetas);

  if (etiquetas.length === 0) {
    return rechazar(['Debes ingresar al menos una etiqueta']);
  }

  if (etiquetas.some((e) => e.length > MAX_ETIQUETA)) {
    return rechazar([`Cada etiqueta puede tener hasta ${MAX_ETIQUETA} caracteres`]);
  }

  // licencia por imagen: tiene que haber una licencia (y un texto de marca) por cada archivo recibido
  const licencias = comoLista(req.body.licencias);
  const marcas = comoLista(req.body.marcas);

  if (licencias.length !== archivos.length || marcas.length !== archivos.length) {
    return rechazar(['Cada imagen debe tener su licencia']);
  }

  const imagenes = [];

  for (let i = 0; i < archivos.length; i++) {
    const licencia = esquemaLicencia.safeParse(licencias[i]);

    if (!licencia.success) {
      return rechazar([`La licencia de la imagen ${i + 1} no es valida`]);
    }

    const marca = String(marcas[i] || '').trim();

    // si la imagen tiene copyright la marca de agua es obligatoria
    if (licencia.data === 'con_copyright' && !marca) {
      return rechazar([`La imagen ${i + 1} tiene copyright: falta el texto de la marca de agua`]);
    }

    if (marca.length > MAX_MARCA) {
      return rechazar([`La marca de agua de la imagen ${i + 1} puede tener hasta ${MAX_MARCA} caracteres`]);
    }

    imagenes.push({
      licencia: licencia.data,
      textoMarcaAgua: licencia.data === 'con_copyright' ? marca : null,
    });
  }

  req.bodyValidado = { ...resultado.data, etiquetas, imagenes };
  next();
}