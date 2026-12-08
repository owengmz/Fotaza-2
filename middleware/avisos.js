import { Op } from 'sequelize';
import { Notificacion, Mensaje } from '../models/index.js';

// calcula cuantas notificaciones y mensajes sin leer tiene el usuario logueado
// el resultado queda en res.locals para que el nav lo muestre en todas las vistas
export async function cargarAvisos(req, res, next) {
  res.locals.cantNotificaciones = 0;
  res.locals.cantMensajes = 0;

  // las imagenes se piden como archivos: no tiene sentido contar avisos para cada una
  if (req.path.startsWith('/uploads/')) {
    return next();
  }

  const usuario = res.locals.usuario;
  if (!usuario) {
    return next();
  }

  try {
    // dos conteos en paralelo; ambos usan indices de la tabla (usuario_id/leida y destinatario_id)
    const [cantNotificaciones, cantMensajes] = await Promise.all([
      Notificacion.count({ where: { usuarioId: usuario.id, leida: false } }),
      Mensaje.count({ where: { destinatarioId: usuario.id, leido: false } }),
    ]);
    res.locals.cantNotificaciones = cantNotificaciones;
    res.locals.cantMensajes = cantMensajes;
  } catch (err) {
    // si falla el conteo la pagina se muestra igual, solo sin el aviso
    console.error('No se pudieron contar los avisos', err.message);
  }

  next();
}