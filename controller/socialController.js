import { MeInteresa, Follower, Imagen, Publicacion, Usuario } from '../models/index.js';
import { crearNotificacion } from '../helpers/notificaciones.js';
import { puedeVerPublicacion } from '../helpers/visibilidad.js';

export async function toggleMeInteresa(req, res, next) {
  try {
    const imagenId = parseInt(req.params.imagenId);
    const publicacionId = parseInt(req.params.id);

    const imagen = await Imagen.findOne({
      where: { id: imagenId, publicacionId },
    });

    // la publicacion tiene que existir y poder verla este usuario (misma regla que el detalle)
    const publicacion = imagen
      ? await Publicacion.findByPk(publicacionId, { attributes: ['id', 'usuarioId', 'estado'] })
      : null;

    if (!imagen || !publicacion || !puedeVerPublicacion(publicacion, res.locals.usuario)) {
      return res.status(404).render('error', { mensaje: 'Imagen no encontrada' });
    }

    // el interes es hacia el autor: no tiene sentido interesarse en una imagen propia
    if (publicacion.usuarioId === req.session.usuarioId) {
      req.session.flash = { tipo: 'error', mensajes: ['No podes marcar interes en una imagen tuya'] };
      return res.redirect(`/publicaciones/${publicacionId}#imagen-${imagenId}`);
    }

    // la clave primaria (usuario, imagen) evita duplicados; findOrCreate nos dice si el interes ya existia
    const [interes, creado] = await MeInteresa.findOrCreate({
      where: { usuarioId: req.session.usuarioId, imagenId },
    });

    if (creado) {
      // notificamos al autor solo cuando se agrega, no cuando se quita
      await crearNotificacion({
        usuarioId: publicacion.usuarioId,
        generadorId: req.session.usuarioId,
        tipo: 'me_interesa',
        publicacionId,
        imagenId,
      });
      req.session.flash = { tipo: 'exito', mensajes: ['Le avisamos al autor de tu interes. Podes escribirle desde el boton Enviar mensaje'] };
    } else {
      await interes.destroy();
      req.session.flash = { tipo: 'info', mensajes: ['Quitaste tu interes en la imagen'] };
    }

    res.redirect(`/publicaciones/${publicacionId}#imagen-${imagenId}`);
  } catch (error) {
    next(error);
  }
}

export async function toggleSeguir(req, res, next) {
  try {
    const usuarioSeguidoId = parseInt(req.params.usuarioId);
    const usuarioSeguidorId = req.session.usuarioId;

    if (usuarioSeguidorId === usuarioSeguidoId) {
      req.session.flash = { tipo: 'error', mensajes: ['No podes seguirte a vos mismo'] };
      return res.redirect('/perfil');
    }

    const usuarioSeguido = await Usuario.findByPk(usuarioSeguidoId, {
      attributes: ['id', 'nombreUsuario'],
    });

    if (!usuarioSeguido) {
      return res.status(404).render('error', { mensaje: 'Usuario no encontrado' });
    }

    const existente = await Follower.findOne({
      where: { usuarioSeguidorId, usuarioSeguidoId },
    });

    if (existente) {
      await existente.destroy();
    } else {
      await Follower.create({ usuarioSeguidorId, usuarioSeguidoId });

      await crearNotificacion({
        usuarioId: usuarioSeguidoId,
        generadorId: usuarioSeguidorId,
        tipo: 'nuevo_seguidor',
      });
    }

    res.redirect(`/perfil/${usuarioSeguido.nombreUsuario}`);
  } catch (error) {
    next(error);
  }
}

// muestra las publicaciones de los usuarios que sigo, las mas nuevas primero
export async function mostrarSiguiendo(req, res, next) {
  try {
    const usuarioId = req.session.usuarioId;

    // paso 1: a quien sigo. la clave primaria (seguidor, seguido) ya sirve de indice para esta busqueda
    const relaciones = await Follower.findAll({
      where: { usuarioSeguidorId: usuarioId },
      attributes: ['usuarioSeguidoId'],
    });
    const idsSeguidos = relaciones.map((r) => r.usuarioSeguidoId);

    // si no sigo a nadie no hace falta consultar publicaciones
    let publicaciones = [];
    if (idsSeguidos.length > 0) {
      // paso 2: publicaciones activas de esos usuarios. un usuario logueado ve imagenes con y sin copyright
      publicaciones = await Publicacion.findAll({
        where: { usuarioId: idsSeguidos, estado: 'activa' },
        include: [
          { model: Imagen, as: 'imagenes', required: true },
          { model: Usuario, as: 'autor', attributes: ['id', 'nombreUsuario'] },
        ],
        order: [
          ['createdAt', 'DESC'],
          [{ model: Imagen, as: 'imagenes' }, 'id', 'ASC'],
        ],
        limit: 30,
      });
    }

    res.render('siguiendo/index', {
      publicaciones: publicaciones.map((p) => p.toJSON()),
      cantSeguidos: idsSeguidos.length,
    });
  } catch (error) {
    next(error);
  }
}