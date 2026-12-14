import { puedeVerPublicacion } from '../helpers/visibilidad.js';
import { DenunciaImagen, DenunciaComentario, Imagen, Comentario, Publicacion, Usuario } from '../models/index.js';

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
      include: [{ model: Publicacion, as: 'publicacion', attributes: ['usuarioId', 'estado'] }],
    });

    // no se denuncia una imagen que el usuario no puede ver (por ejemplo, de una publicacion ya bajada)
    if (!imagen || !puedeVerPublicacion(imagen.publicacion, res.locals.usuario)) {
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

    // con mas de 3 denuncias de usuarios distintos pasa a la lista del validador
    // la condicion estado: 'activa' evita volver a revision algo que ya fue bajado
    if (cantDenuncias > 3) {
      await Publicacion.update(
        { estado: 'pendiente_revision' },
        { where: { id: publicacionId, estado: 'activa' } },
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

    const publicacion = await Publicacion.findByPk(publicacionId, { attributes: ['usuarioId'] });

    // el enunciado solo permite denunciar comentarios que no son del autor de la publicacion
    if (comentario.usuarioId === publicacion.usuarioId) {
      req.session.flash = { tipo: 'error', mensajes: ['Los comentarios del autor no se pueden denunciar'] };
      return res.redirect(volver);
    }

    // el autor revisa las denuncias, por eso no denuncia: borra el comentario directamente
    if (publicacion.usuarioId === req.session.usuarioId) {
      req.session.flash = { tipo: 'error', mensajes: ['Como autor podes borrar el comentario directamente'] };
      return res.redirect(volver);
    }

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

    const publicacion = await Publicacion.findByPk(publicacionId, {
      attributes: ['usuarioId'],
    });

    if (!publicacion) {
      return res.status(404).render('error', { mensaje: 'Publicacion no encontrada' });
    }

    // pueden borrar un comentario su autor (el que lo escribio) y el autor de la publicacion (moderacion)
    // cualquier otro usuario recibe 403: el permiso se valida en el servidor, no alcanza con ocultar el boton
    const esAutorDelComentario = comentario.usuarioId === req.session.usuarioId;
    const esAutorDeLaPublicacion = publicacion.usuarioId === req.session.usuarioId;

    if (!esAutorDelComentario && !esAutorDeLaPublicacion) {
      return res.status(403).render('error', { mensaje: 'No tenes permiso para hacer esto' });
    }

    const imagenId = comentario.imagen.id;
    await comentario.destroy();

    req.session.flash = { tipo: 'exito', mensajes: ['Comentario eliminado'] };
    // si se borro desde el listado de denuncias se vuelve a ese listado
    if (req.body?.desde === 'denuncias') {
      return res.redirect(`/publicaciones/${publicacionId}/denuncias-comentarios`);
    }
    res.redirect(`/publicaciones/${publicacionId}#imagen-${imagenId}`);
  } catch (error) {
    next(error);
  }
}

// el autor ve de forma organizada las denuncias recibidas en los comentarios de sus imagenes
export async function verDenunciasComentarios(req, res, next) {
  try {
    const publicacionId = parseInt(req.params.id);

    const publicacion = await Publicacion.findByPk(publicacionId, {
      attributes: ['id', 'titulo', 'usuarioId'],
    });

    if (!publicacion) {
      return res.status(404).render('error', { mensaje: 'Publicacion no encontrada' });
    }

    if (publicacion.usuarioId !== req.session.usuarioId) {
      return res.status(403).render('error', { mensaje: 'No tenes permiso para hacer esto' });
    }

    // solo las imagenes que tienen comentarios denunciados (required: true filtra el resto)
    const imagenes = await Imagen.findAll({
      where: { publicacionId },
      include: [
        {
          model: Comentario,
          as: 'comentarios',
          required: true,
          include: [
            { model: Usuario, as: 'autor', attributes: ['id', 'nombreUsuario'] },
            {
              model: Usuario,
              as: 'usuariosDenunciantes',
              attributes: ['id', 'nombreUsuario'],
              through: { attributes: ['motivo', 'descripcion', 'fecha'] },
              required: true,
            },
          ],
        },
      ],
      order: [['id', 'ASC']],
    });

    res.render('publicaciones/denuncias', {
      publicacion: publicacion.toJSON(),
      imagenes: imagenes.map((imagen) => imagen.toJSON()),
    });
  } catch (error) {
    next(error);
  }
}