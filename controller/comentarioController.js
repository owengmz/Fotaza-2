import { Comentario, Imagen, Publicacion } from '../models/index.js';
import { crearNotificacion } from '../helpers/notificaciones.js';

// busca una imagen dentro de su publicacion y trae el autor de la publicacion
// si la imagen no pertenece a esa publicacion devuelve null
async function buscarImagenDePublicacion(imagenId, publicacionId) {
  return Imagen.findOne({
    where: { id: imagenId, publicacionId },
    include: [{ model: Publicacion, as: 'publicacion', attributes: ['id', 'usuarioId'] }],
  });
}

// agrega un comentario a una imagen, solo si el autor tiene los comentarios abiertos
export async function agregarComentario(req, res, next) {
  try {
    const { contenido } = req.body;
    const publicacionId = parseInt(req.params.id);
    const imagenId = parseInt(req.params.imagenId);
    const volver = `/publicaciones/${publicacionId}#imagen-${imagenId}`;

    const imagen = await buscarImagenDePublicacion(imagenId, publicacionId);

    if (!imagen) {
      return res.status(404).render('error', { mensaje: 'Imagen no encontrada' });
    }

    // el cierre se valida en el servidor, no alcanza con ocultar el formulario
    if (!imagen.comentariosAbiertos) {
      req.session.flash = { tipo: 'error', mensajes: ['Los comentarios de esta imagen estan cerrados'] };
      return res.redirect(volver);
    }

    if (!contenido || !contenido.trim()) {
      req.session.flash = { tipo: 'error', mensajes: ['El comentario no puede estar vacio'] };
      return res.redirect(volver);
    }

    await Comentario.create({
      contenido: contenido.trim(),
      imagenId,
      usuarioId: req.session.usuarioId,
    });

    // notificamos al autor de la publicacion
    await crearNotificacion({
      usuarioId: imagen.publicacion.usuarioId,
      generadorId: req.session.usuarioId,
      tipo: 'nuevo_comentario',
      publicacionId,
      imagenId,
    });

    req.session.flash = { tipo: 'exito', mensajes: ['Comentario agregado'] };
    res.redirect(volver);
  } catch (error) {
    next(error);
  }
}

// el autor de la publicacion cierra o vuelve a abrir los comentarios de una imagen
export async function alternarComentarios(req, res, next) {
  try {
    const publicacionId = parseInt(req.params.id);
    const imagenId = parseInt(req.params.imagenId);

    const imagen = await buscarImagenDePublicacion(imagenId, publicacionId);

    if (!imagen) {
      return res.status(404).render('error', { mensaje: 'Imagen no encontrada' });
    }

    if (imagen.publicacion.usuarioId !== req.session.usuarioId) {
      return res.status(403).render('error', { mensaje: 'No tenes permiso para hacer esto' });
    }

    imagen.comentariosAbiertos = !imagen.comentariosAbiertos;
    await imagen.save();

    const mensaje = imagen.comentariosAbiertos ? 'Comentarios abiertos' : 'Comentarios cerrados';
    req.session.flash = { tipo: 'exito', mensajes: [mensaje] };
    res.redirect(`/publicaciones/${publicacionId}#imagen-${imagenId}`);
  } catch (error) {
    next(error);
  }
}