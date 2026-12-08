import fs from 'fs';
import path from 'path';
import { Imagen, Publicacion } from '../models/index.js';
import { puedeVerPublicacion } from '../helpers/visibilidad.js';
import { CARPETA_SUBIDAS } from '../middleware/upload.js';
import { CARPETA_MARCADAS, generarMarcaAgua } from '../helpers/marcaAgua.js';

// entrega el archivo de una imagen subida, aplicando las reglas de privacidad
// un anonimo solo puede ver imagenes sin copyright
// las imagenes con copyright se entregan con marca de agua a todos menos a su autor
export async function servirImagen(req, res, next) {
  try {
    // path.basename descarta cualquier ruta (../) y deja solo el nombre del archivo
    const archivo = path.basename(req.params.archivo);

    // el archivo tiene que existir como imagen en la base; si no, no se entrega nada
    const imagen = await Imagen.findOne({
      where: { url: `/uploads/${archivo}` },
      attributes: ['id', 'licencia', 'textoMarcaAgua'],
      include: [{ model: Publicacion, as: 'publicacion', attributes: ['usuarioId', 'estado'] }],
    });

    // la imagen de una publicacion bajada o en revision solo la ven su autor y los moderadores
    if (!imagen || !imagen.publicacion || !puedeVerPublicacion(imagen.publicacion, res.locals.usuario)) {
      return res.sendStatus(404);
    }

    const esAnonimo = !req.session.usuarioId;

    // se responde 404 (y no 403) para no confirmar que ese archivo existe
    if (esAnonimo && imagen.licencia !== 'sin_copyright') {
      return res.sendStatus(404);
    }

    // imagen sin copyright: se entrega el original a cualquiera que pueda verla
    if (imagen.licencia === 'sin_copyright') {
      return res.sendFile(archivo, { root: path.resolve(CARPETA_SUBIDAS) });
    }

    // imagen con copyright: el autor ve su original; el resto ve la copia con marca de agua
    // la misma URL devuelve contenido distinto segun quien pregunta, por eso no se permite cache compartido
    res.vary('Cookie');
    res.set('Cache-Control', 'private, no-cache');

    const esAutor = res.locals.usuario && res.locals.usuario.id === imagen.publicacion.usuarioId;
    if (esAutor) {
      return res.sendFile(archivo, { root: path.resolve(CARPETA_SUBIDAS), cacheControl: false });
    }

    // la copia marcada se genera la primera vez que alguien la pide y queda guardada en disco
    // asi tambien funcionan las imagenes subidas antes de existir la marca de agua
    const rutaMarcada = path.resolve(CARPETA_MARCADAS, archivo);
    if (!fs.existsSync(rutaMarcada)) {
      await generarMarcaAgua(path.resolve(CARPETA_SUBIDAS, archivo), rutaMarcada, imagen.textoMarcaAgua || 'Fotaza');
    }

    return res.sendFile(archivo, { root: path.resolve(CARPETA_MARCADAS), cacheControl: false });
  } catch (error) {
    next(error);
  }
}