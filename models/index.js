import sequelize from './config.js';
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
import { definirAsociaciones } from './asociaciones.js';
import { Coleccion } from './Coleccion.js';
import { ColeccionPublicacion } from './ColeccionPublicacion.js';
import { DenunciaImagen } from './DenunciaImagen.js';
import { DenunciaComentario } from './DenunciaComentario.js';
import { Mensaje } from './Mensaje.js';
import { aplicarRestricciones } from './restricciones.js';

// las asociaciones se definen una sola vez, al cargar los modelos
definirAsociaciones();

export async function connectDatabase() {
  try {
    // comprueba que las credenciales y la base sean correctas
    await sequelize.authenticate();
    console.log('conexion a base de datos exitosa');

    // crea las tablas que faltan y no modifica las columnas de las existentes
    await sequelize.sync();
    console.log('tablas sincronizadas');

    // agrega las reglas CHECK que Sequelize no genera 
    await aplicarRestricciones();
    console.log('restricciones aplicadas');
  } catch (error) {
    console.error('error al conectar o sincronizar la base de datos:', error);
    // se relanza para que quien llama decida que hacer con el error
    throw error;
  }
}

export { Usuario, Publicacion, Imagen, Etiqueta, PublicacionEtiqueta, Comentario, Valoracion, MeInteresa, Follower, Notificacion, Coleccion, ColeccionPublicacion, DenunciaImagen, DenunciaComentario, Mensaje };