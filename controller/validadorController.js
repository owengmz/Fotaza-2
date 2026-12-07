import path from 'path';
import { Imagen, Publicacion } from '../models/index.js';
import { puedeVerPublicacion } from '../helpers/visibilidad.js';
import { CARPETA_SUBIDAS } from '../middleware/upload.js';

// entrega el archivo de una imagen subida, aplicando las reglas de privacidad
// un anonimo solo puede ver imagenes sin copyright
export async function servirImagen(req, res, next) {
  try {
    // path.basename descarta cualquier ruta (../) y deja solo el nombre del archivo
    const archivo = path.basename(req.params.archivo);

    // el archivo tiene que existir como imagen en la base; si no, no se entrega nada
    const imagen = await Imagen.findOne({
      where: { url: `/uploads/${archivo}` },
      attributes: ['id', 'licencia'],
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

    res.sendFile(archivo, { root: path.resolve(CARPETA_SUBIDAS) });
  } catch (error) {
    next(error);
  }
}