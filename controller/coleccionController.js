import { Coleccion, ColeccionPublicacion, Publicacion, Imagen } from '../models/index.js';
import { puedeVerPublicacion } from '../helpers/visibilidad.js';
import { obtenerColeccionFavoritos } from '../helpers/favoritos.js';

// busca la publicacion y comprueba que el usuario logueado puede verla (misma regla que el detalle)
// devuelve null si no existe o no tiene permiso, para responder 404 sin revelar si existe
async function buscarPublicacionVisible(publicacionId, usuario) {
  const publicacion = await Publicacion.findByPk(publicacionId, {
    attributes: ['id', 'estado', 'usuarioId'],
  });
  if (!publicacion || !puedeVerPublicacion(publicacion, usuario)) return null;
  return publicacion;
}

export async function mostrarColecciones(req, res, next) {
  try {
    const colecciones = await Coleccion.findAll({
      where: { usuarioId: req.session.usuarioId },
      order: [['createdAt', 'DESC']],
    });

    res.render('colecciones/index', {
      colecciones: colecciones.map((c) => c.toJSON()),
    });
  } catch (error) {
    next(error);
  }
}

export async function crearColeccion(req, res, next) {
  try {
    const { nombre } = req.body;

    if (!nombre || !nombre.trim()) {
      req.session.flash = { tipo: 'error', mensajes: ['El nombre es obligatorio'] };
      return res.redirect('/colecciones');
    }

    await Coleccion.create({
      nombre: nombre.trim(),
      usuarioId: req.session.usuarioId,
    });

    req.session.flash = { tipo: 'exito', mensajes: ['Coleccion creada'] };
    res.redirect('/colecciones');
  } catch (error) {
    next(error);
  }
}

export async function agregarPublicacion(req, res, next) {
  try {
    const coleccionId = parseInt(req.params.coleccionId);
    const publicacionId = parseInt(req.params.publicacionId);

    // verificamos que la coleccion pertenece al usuario logueado
    const coleccion = await Coleccion.findOne({
      where: { id: coleccionId, usuarioId: req.session.usuarioId },
    });

    if (!coleccion) {
      return res.status(404).render('error', { mensaje: 'Coleccion no encontrada' });
    }

    // la publicacion tiene que existir y ser visible para este usuario; si no, la clave foranea fallaria con un 500
    const publicacion = await buscarPublicacionVisible(publicacionId, res.locals.usuario);
    if (!publicacion) {
      return res.status(404).render('error', { mensaje: 'Publicacion no encontrada' });
    }

    // la clave primaria (coleccion, publicacion) impide duplicados; findOrCreate nos dice si ya estaba
    const [, creada] = await ColeccionPublicacion.findOrCreate({
      where: { coleccionId, publicacionId },
    });

    req.session.flash = creada
      ? { tipo: 'exito', mensajes: ['Publicacion agregada a la coleccion'] }
      : { tipo: 'info', mensajes: ['La publicacion ya estaba en esa coleccion'] };
    res.redirect(`/publicaciones/${publicacionId}`);
  } catch (error) {
    next(error);
  }
}

export async function mostrarColeccion(req, res, next) {
  try {
    const coleccion = await Coleccion.findOne({
      where: { id: req.params.id, usuarioId: req.session.usuarioId },
      include: [
        {
          model: Publicacion,
          as: 'publicaciones',
          through: { attributes: [] },
          // una publicacion bajada o en revision no se muestra en las colecciones
          where: { estado: 'activa' },
          required: false,
          include: [{ model: Imagen, as: 'imagenes' }],
        },
      ],
    });

    if (!coleccion) {
      return res.status(404).render('error', { mensaje: 'Coleccion no encontrada' });
    }

    res.render('colecciones/detalle', {
      coleccion: coleccion.toJSON(),
    });
  } catch (error) {
    next(error);
  }
}

// guarda o quita una publicacion de los favoritos del usuario (boton unico que alterna)
export async function alternarFavorito(req, res, next) {
  try {
    const publicacionId = parseInt(req.params.publicacionId);

    const publicacion = await buscarPublicacionVisible(publicacionId, res.locals.usuario);
    if (!publicacion) {
      return res.status(404).render('error', { mensaje: 'Publicacion no encontrada' });
    }

    const favoritos = await obtenerColeccionFavoritos(req.session.usuarioId);

    const [relacion, creada] = await ColeccionPublicacion.findOrCreate({
      where: { coleccionId: favoritos.id, publicacionId },
    });

    // si ya estaba, la accion del boton era quitarla
    if (!creada) {
      await relacion.destroy();
    }

    req.session.flash = {
      tipo: 'exito',
      mensajes: [creada ? 'Publicacion guardada en favoritos' : 'Publicacion quitada de favoritos'],
    };
    res.redirect(`/publicaciones/${publicacionId}`);
  } catch (error) {
    next(error);
  }
}