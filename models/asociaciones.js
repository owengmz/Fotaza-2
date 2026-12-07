import { Usuario } from './Usuario.js';
import { Publicacion } from './Publicacion.js';
import { Imagen } from './Imagen.js';
import { Etiqueta } from './Etiqueta.js';
import { PublicacionEtiqueta } from './PublicacionEtiqueta.js';
import { Comentario } from './Comentario.js';
import { Valoracion } from './Valoracion.js';
import { MeInteresa } from './MeInteresa.js';
import { Follower } from './Follower.js';
import { Notificacion } from './Notificacion.js';
import { Coleccion } from './Coleccion.js';
import { ColeccionPublicacion } from './ColeccionPublicacion.js';
import { DenunciaImagen } from './DenunciaImagen.js';
import { DenunciaComentario } from './DenunciaComentario.js';
import { Mensaje } from './Mensaje.js';

export function definirAsociaciones() {
  // Publicaciones
  Usuario.hasMany(Publicacion, { foreignKey: 'usuarioId', as: 'publicaciones' });
  Publicacion.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'autor' });

  // Imagenes
  Publicacion.hasMany(Imagen, { foreignKey: 'publicacionId', as: 'imagenes' });
  Imagen.belongsTo(Publicacion, { foreignKey: 'publicacionId', as: 'publicacion' });

  // Etiquetas M:N
  Publicacion.belongsToMany(Etiqueta, {
    through: PublicacionEtiqueta,
    foreignKey: 'publicacionId',
    otherKey: 'etiquetaId',
    as: 'etiquetas',
  });
  Etiqueta.belongsToMany(Publicacion, {
    through: PublicacionEtiqueta,
    foreignKey: 'etiquetaId',
    otherKey: 'publicacionId',
    as: 'publicaciones',
  });

  // Comentarios
  Imagen.hasMany(Comentario, { foreignKey: 'imagenId', as: 'comentarios' });
  Comentario.belongsTo(Imagen, { foreignKey: 'imagenId', as: 'imagen' });
  Usuario.hasMany(Comentario, { foreignKey: 'usuarioId', as: 'comentarios' });
  Comentario.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'autor' });

  // Valoraciones M:N
  Usuario.belongsToMany(Imagen, {
    through: Valoracion,
    foreignKey: 'usuarioId',
    otherKey: 'imagenId',
    as: 'imagenesValoradas',
  });
  Imagen.belongsToMany(Usuario, {
    through: Valoracion,
    foreignKey: 'imagenId',
    otherKey: 'usuarioId',
    as: 'usuariosQueValoraron',
  });

  // Me Interesa M:N
  Usuario.belongsToMany(Imagen, {
    through: MeInteresa,
    foreignKey: 'usuarioId',
    otherKey: 'imagenId',
    as: 'imagenesInteresadas',
  });
  Imagen.belongsToMany(Usuario, {
    through: MeInteresa,
    foreignKey: 'imagenId',
    otherKey: 'usuarioId',
    as: 'usuariosInteresados',
  });

  // Followers (auto-relacion M:N)
  Usuario.belongsToMany(Usuario, {
    through: Follower,
    as: 'seguidos',
    foreignKey: 'usuarioSeguidorId',
    otherKey: 'usuarioSeguidoId',
  });
  Usuario.belongsToMany(Usuario, {
    through: Follower,
    as: 'seguidores',
    foreignKey: 'usuarioSeguidoId',
    otherKey: 'usuarioSeguidorId',
  });

  // Notificaciones
  Usuario.hasMany(Notificacion, { foreignKey: 'usuarioId', as: 'notificaciones' });
  Notificacion.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'destinatario' });
  Usuario.hasMany(Notificacion, { foreignKey: 'generadorId', as: 'notificacionesGeneradas' });
  Notificacion.belongsTo(Usuario, { foreignKey: 'generadorId', as: 'generador' });
  Publicacion.hasMany(Notificacion, { foreignKey: 'publicacionId', as: 'notificaciones', onDelete: 'CASCADE' });
  Notificacion.belongsTo(Publicacion, { foreignKey: 'publicacionId', as: 'publicacion', onDelete: 'CASCADE' });
  Imagen.hasMany(Notificacion, { foreignKey: 'imagenId', as: 'notificaciones', onDelete: 'CASCADE' });
  Notificacion.belongsTo(Imagen, { foreignKey: 'imagenId', as: 'imagen', onDelete: 'CASCADE' });

  // Colecciones: un usuario tiene muchas colecciones
  Usuario.hasMany(Coleccion, { foreignKey: 'usuarioId', as: 'colecciones' });
  Coleccion.belongsTo(Usuario, { foreignKey: 'usuarioId', as: 'propietario' });

  // Coleccion-Publicacion M:N
  Coleccion.belongsToMany(Publicacion, {
    through: ColeccionPublicacion,
    foreignKey: 'coleccionId',
    otherKey: 'publicacionId',
    as: 'publicaciones',
  });
  Publicacion.belongsToMany(Coleccion, {
    through: ColeccionPublicacion,
    foreignKey: 'publicacionId',
    otherKey: 'coleccionId',
    as: 'colecciones',
  });
  // Denuncias de imagen M:N
  Usuario.belongsToMany(Imagen, {
    through: DenunciaImagen,
    foreignKey: 'usuarioId',
    otherKey: 'imagenId',
    as: 'imagenesDenunciadas',
  });
  Imagen.belongsToMany(Usuario, {
    through: DenunciaImagen,
    foreignKey: 'imagenId',
    otherKey: 'usuarioId',
    as: 'usuariosDenunciantes',
  });

  // Denuncias de comentario M:N
  Usuario.belongsToMany(Comentario, {
    through: DenunciaComentario,
    foreignKey: 'usuarioId',
    otherKey: 'comentarioId',
    as: 'comentariosDenunciados',
  });
  Comentario.belongsToMany(Usuario, {
    through: DenunciaComentario,
    foreignKey: 'comentarioId',
    otherKey: 'usuarioId',
    as: 'usuariosDenunciantes',
  });

  // Mensajes
  Usuario.hasMany(Mensaje, { foreignKey: 'remitenteId', as: 'mensajesEnviados' });
  Mensaje.belongsTo(Usuario, { foreignKey: 'remitenteId', as: 'remitente' });
  Usuario.hasMany(Mensaje, { foreignKey: 'destinatarioId', as: 'mensajesRecibidos' });
  Mensaje.belongsTo(Usuario, { foreignKey: 'destinatarioId', as: 'destinatario' });
  Imagen.hasMany(Mensaje, { foreignKey: 'imagenId', as: 'mensajes', onDelete: 'SET NULL' });
  Mensaje.belongsTo(Imagen, { foreignKey: 'imagenId', as: 'imagen', onDelete: 'SET NULL' });
}