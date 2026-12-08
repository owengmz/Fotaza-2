import { Mensaje, Usuario, Imagen, Publicacion } from '../models/index.js';
import { Op } from 'sequelize';
import { puedeVerPublicacion } from '../helpers/visibilidad.js';

// valida que una imagen sirva de contexto para una conversacion entre dos usuarios:
// tiene que existir, poder verla quien consulta, y su autor tiene que ser uno de los dos
// asi nadie puede adjuntar a un mensaje una imagen que no tiene relacion con ambos
async function buscarImagenDeContexto(imagenId, usuarioId, otroUsuarioId, usuario) {
  if (!imagenId) return null;

  const imagen = await Imagen.findByPk(imagenId, {
    attributes: ['id', 'publicacionId'],
    include: [{ model: Publicacion, as: 'publicacion', attributes: ['id', 'titulo', 'estado', 'usuarioId'] }],
  });

  if (!imagen || !imagen.publicacion) return null;
  if (!puedeVerPublicacion(imagen.publicacion, usuario)) return null;

  const autorId = imagen.publicacion.usuarioId;
  if (autorId !== usuarioId && autorId !== otroUsuarioId) return null;

  return imagen.toJSON();
}

export async function mostrarConversaciones(req, res, next) {
  try {
    const usuarioId = req.session.usuarioId;

    // obtenemos todos los usuarios con los que hubo mensajes
    const mensajes = await Mensaje.findAll({
      where: {
        [Op.or]: [
          { remitenteId: usuarioId },
          { destinatarioId: usuarioId },
        ],
      },
      include: [
        { model: Usuario, as: 'remitente', attributes: ['id', 'nombreUsuario', 'avatar'] },
        { model: Usuario, as: 'destinatario', attributes: ['id', 'nombreUsuario', 'avatar'] },
      ],
      order: [['fecha', 'DESC']],
    });

    // agrupamos por interlocutor para mostrar una conversacion por usuario
    const conversaciones = new Map();
    for (const mensaje of mensajes) {
      const otro = mensaje.remitenteId === usuarioId ? mensaje.destinatario : mensaje.remitente;
      if (!conversaciones.has(otro.id)) {
        conversaciones.set(otro.id, {
          usuario: otro.toJSON(),
          ultimoMensaje: mensaje.toJSON(),
        });
      }
    }

    res.render('mensajes/conversaciones', {
      conversaciones: Array.from(conversaciones.values()),
    });
  } catch (error) {
    next(error);
  }
}

export async function mostrarChat(req, res, next) {
  try {
    const usuarioId = req.session.usuarioId;
    const otroUsuarioId = parseInt(req.params.usuarioId);

    const otroUsuario = await Usuario.findByPk(otroUsuarioId, {
      attributes: ['id', 'nombreUsuario', 'avatar'],
    });

    if (!otroUsuario) {
      return res.status(404).render('error', { mensaje: 'Usuario no encontrado' });
    }

    // no existe el chat con uno mismo (el modelo tampoco deja guardar ese mensaje)
    if (otroUsuarioId === usuarioId) {
      req.session.flash = { tipo: 'error', mensajes: ['No podes enviarte mensajes a vos mismo'] };
      return res.redirect('/mensajes');
    }

    // si se llego desde un "me interesa", la imagen aparece como contexto de la consulta
    const imagenContexto = await buscarImagenDeContexto(
      parseInt(req.query.imagen),
      usuarioId,
      otroUsuarioId,
      res.locals.usuario,
    );

    const mensajes = await Mensaje.findAll({
      where: {
        [Op.or]: [
          { remitenteId: usuarioId, destinatarioId: otroUsuarioId },
          { remitenteId: otroUsuarioId, destinatarioId: usuarioId },
        ],
      },
      // cada mensaje que nacio de una imagen muestra de cual se trata
      include: [
        {
          model: Imagen,
          as: 'imagen',
          attributes: ['id', 'publicacionId'],
          required: false,
          include: [{ model: Publicacion, as: 'publicacion', attributes: ['id', 'titulo', 'estado'] }],
        },
      ],
      order: [['fecha', 'ASC']],
    });

    // marcamos como leidos los mensajes recibidos
    // update devuelve un arreglo cuyo primer valor es la cantidad de filas modificadas
    const [cantMarcados] = await Mensaje.update(
      { leido: true },
      {
        where: {
          remitenteId: otroUsuarioId,
          destinatarioId: usuarioId,
          leido: false,
        },
      },
    );

    // el middleware de avisos conto antes de este update, asi que descontamos lo recien leido
    // para que el nav de esta misma pagina ya muestre el numero correcto
    res.locals.cantMensajes = Math.max(0, (res.locals.cantMensajes || 0) - cantMarcados);

    res.render('mensajes/chat', {
      otroUsuario: otroUsuario.toJSON(),
      mensajes: mensajes.map((m) => m.toJSON()),
      imagenContexto,
      usuarioId,
    });
  } catch (error) {
    next(error);
  }
}

export async function enviarMensaje(req, res, next) {
  try {
    const usuarioId = req.session.usuarioId;
    const destinatarioId = parseInt(req.params.usuarioId);
    const contenido = req.body?.contenido;

    // el destinatario tiene que existir y no puede ser uno mismo; sin esto la base o el modelo devolverian un error 500
    const destinatario = await Usuario.findByPk(destinatarioId, { attributes: ['id'] });
    if (!destinatario) {
      return res.status(404).render('error', { mensaje: 'Usuario no encontrado' });
    }
    if (destinatarioId === usuarioId) {
      req.session.flash = { tipo: 'error', mensajes: ['No podes enviarte mensajes a vos mismo'] };
      return res.redirect('/mensajes');
    }

    // la imagen de contexto es opcional; si no es valida se ignora y el mensaje se envia igual
    const imagenId = parseInt(req.body?.imagenId);
    const imagen = await buscarImagenDeContexto(imagenId, usuarioId, destinatarioId, res.locals.usuario);
    const destino = imagen ? `/mensajes/${destinatarioId}?imagen=${imagen.id}` : `/mensajes/${destinatarioId}`;

    if (!contenido || !contenido.trim()) {
      req.session.flash = { tipo: 'error', mensajes: ['El mensaje no puede estar vacio'] };
      return res.redirect(destino);
    }

    await Mensaje.create({
      remitenteId: usuarioId,
      destinatarioId,
      contenido: contenido.trim(),
      imagenId: imagen ? imagen.id : null,
    });

    res.redirect(destino);
  } catch (error) {
    next(error);
  }
}