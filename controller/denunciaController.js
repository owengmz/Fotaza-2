import { DenunciaImagen, DenunciaComentario, Imagen, Comentario, Publicacion } from '../models/index.js';

export async function denunciarImagen(req, res, next) {
  try {
    const imagenId = parseInt(req.params.imagenId);
    const publicacionId = parseInt(req.params.id);
    const { motivo, descripcion } = req.body;

    if (!motivo || !descripcion || !descripcion.trim()) {
      req.session.flash = { tipo: 'error', mensajes: ['Motivo y descripcion son obligatorios'] };
      return res.redirect(`/publicaciones/${publicacionId}`);
    }

    const imagen = await Imagen.findOne({
      where: { id: imagenId, publicacionId },
    });

    if (!imagen) {
      return res.status(404).render('error', { mensaje: 'Imagen no encontrada' });
    }

    // upsert: un usuario no puede denunciar la misma imagen dos veces
    await DenunciaImagen.upsert({
      usuarioId: req.session.usuarioId,
      imagenId,
      motivo,
      descripcion: descripcion.trim(),
    });

    // contamos denuncias distintas para esta imagen
    const cantDenuncias = await DenunciaImagen.count({
      where: { imagenId },
    });

    // si hay mas de 3 denuncias la publicacion pasa a pendiente_revision
    if (cantDenuncias >= 3) {
      await Publicacion.update(
        { estado: 'pendiente_revision' },
        { where: { id: publicacionId } },
      );
    }

    req.session.flash = { tipo: 'exito', mensajes: ['Denuncia enviada'] };
    res.redirect(`/publicaciones/${publicacionId}`);
  } catch (error) {
    next(error);
  }
}

// busca un comentario y comprueba que la imagen a la que pertenece sea de la publicacion de la ruta
async function buscarComentarioDePublicacion(comentarioId, publicacionId) {
  return Comentario.findOne({
    where: { id: comentarioId },
    include: [{ model: Imagen, as: 'imagen', where: { publicacionId }, attributes: ['id'] }],
  });
}

export async function denunciarComentario(req, res, next) {
  try {
    const comentarioId = parseInt(req.params.comentarioId);
    const publicacionId = parseInt(req.params.id);
    const { motivo, descripcion } = req.body;

    if (!motivo || !descripcion || !descripcion.trim()) {
      req.session.flash = { tipo: 'error', mensajes: ['Motivo y descripcion son obligatorios'] };
      return res.redirect(`/publicaciones/${publicacionId}`);
    }

    const comentario = await buscarComentarioDePublicacion(comentarioId, publicacionId);

    if (!comentario) {
      return res.status(404).render('error', { mensaje: 'Comentario no encontrado' });
    }

    const volver = `/publicaciones/${publicacionId}#imagen-${comentario.imagen.id}`;

    // nadie denuncia su propio comentario
    if (comentario.usuarioId === req.session.usuarioId) {
      req.session.flash = { tipo: 'error', mensajes: ['No podes denunciar tu propio comentario'] };
      return res.redirect(volver);
    }

    // upsert: un usuario no puede denunciar el mismo comentario dos veces
    await DenunciaComentario.upsert({
      usuarioId: req.session.usuarioId,
      comentarioId,
      motivo,
      descripcion: descripcion.trim(),
    });

    req.session.flash = { tipo: 'exito', mensajes: ['Denuncia enviada'] };
    res.redirect(volver);
  } catch (error) {
    next(error);
  }
}

export async function borrarComentario(req, res, next) {
  try {
    const comentarioId = parseInt(req.params.comentarioId);
    const publicacionId = parseInt(req.params.id);

    // el comentario tiene que pertenecer a una imagen de esta publicacion
    const comentario = await buscarComentarioDePublicacion(comentarioId, publicacionId);

    if (!comentario) {
      return res.status(404).render('error', { mensaje: 'Comentario no encontrado' });
    }

    // solo el autor de la publicacion puede borrar comentarios
    const publicacion = await Publicacion.findByPk(publicacionId, {
      attributes: ['usuarioId'],
    });

    if (!publicacion || publicacion.usuarioId !== req.session.usuarioId) {
      return res.status(403).render('error', { mensaje: 'No tenes permiso para hacer esto' });
    }

    const imagenId = comentario.imagen.id;
    await comentario.destroy();

    req.session.flash = { tipo: 'exito', mensajes: ['Comentario eliminado'] };
    res.redirect(`/publicaciones/${publicacionId}#imagen-${imagenId}`);
  } catch (error) {
    next(error);
  }
}