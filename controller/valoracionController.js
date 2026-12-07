import { Valoracion, Imagen, Publicacion } from '../models/index.js';
import { crearNotificacion } from '../helpers/notificaciones.js';
import { puedeVerPublicacion } from '../helpers/visibilidad.js';

export async function valorar(req, res, next) {
  try {
    const imagenId = parseInt(req.params.imagenId);
    const publicacionId = parseInt(req.params.id);
    const valor = parseInt(req.body.valor);

    if (!valor || valor < 1 || valor > 5) {
      req.session.flash = { tipo: 'error', mensajes: ['La valoracion debe ser entre 1 y 5'] };
      return res.redirect(`/publicaciones/${publicacionId}`);
    }

    const imagen = await Imagen.findOne({
      where: { id: imagenId, publicacionId },
    });

    if (!imagen) {
      return res.status(404).render('error', { mensaje: 'Imagen no encontrada' });
    }

    const publicacion = await Publicacion.findByPk(publicacionId, {
      attributes: ['usuarioId', 'estado'],
    });

    // no se vota una publicacion que el usuario no puede ver (bajada o en revision)
    if (!puedeVerPublicacion(publicacion, res.locals.usuario)) {
      return res.status(404).render('error', { mensaje: 'Imagen no encontrada' });
    }

    if (publicacion.usuarioId === req.session.usuarioId) {
      req.session.flash = { tipo: 'error', mensajes: ['No podes valorar tu propia publicacion'] };
      return res.redirect(`/publicaciones/${publicacionId}`);
    }

    // cada usuario valora una imagen una sola vez: findOrCreate no pisa un voto anterior
    const [, creada] = await Valoracion.findOrCreate({
      where: { usuarioId: req.session.usuarioId, imagenId },
      defaults: { valor },
    });

    if (!creada) {
      req.session.flash = { tipo: 'error', mensajes: ['Ya valoraste esta imagen, no se puede cambiar el voto'] };
      return res.redirect(`/publicaciones/${publicacionId}#imagen-${imagenId}`);
    }

    // notificamos al autor de la publicacion
    await crearNotificacion({
      usuarioId: publicacion.usuarioId,
      generadorId: req.session.usuarioId,
      tipo: 'nueva_valoracion',
      publicacionId,
      imagenId,
    });

    req.session.flash = { tipo: 'exito', mensajes: ['Valoracion guardada'] };
    res.redirect(`/publicaciones/${publicacionId}`);
  } catch (error) {
    next(error);
  }
}