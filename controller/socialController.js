import { MeInteresa, Follower, Imagen, Publicacion, Usuario } from '../models/index.js';
import { crearNotificacion } from '../helpers/notificaciones.js';

export async function toggleMeInteresa(req, res, next) {
  try {
    const imagenId = parseInt(req.params.imagenId);
    const publicacionId = parseInt(req.params.id);

    const imagen = await Imagen.findOne({
      where: { id: imagenId, publicacionId },
    });

    if (!imagen) {
      return res.status(404).render('error', { mensaje: 'Imagen no encontrada' });
    }

    const existente = await MeInteresa.findOne({
      where: { usuarioId: req.session.usuarioId, imagenId },
    });

    if (existente) {
      await existente.destroy();
    } else {
      await MeInteresa.create({
        usuarioId: req.session.usuarioId,
        imagenId,
      });

      // notificamos al autor solo cuando se agrega, no cuando se quita
      const publicacion = await Publicacion.findByPk(publicacionId, {
        attributes: ['usuarioId'],
      });

      await crearNotificacion({
        usuarioId: publicacion.usuarioId,
        generadorId: req.session.usuarioId,
        tipo: 'me_interesa',
        publicacionId,
        imagenId,
      });
    }

    res.redirect(`/publicaciones/${publicacionId}`);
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