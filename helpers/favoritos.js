import { Coleccion } from '../models/index.js';

// los favoritos de un usuario son una coleccion personal con este nombre
// asi no hace falta una tabla nueva: el .dbml solo define colecciones y colecciones_publicaciones
export const NOMBRE_FAVORITOS = 'Favoritos';

// devuelve la coleccion de favoritos del usuario y la crea la primera vez que la necesita
export async function obtenerColeccionFavoritos(usuarioId) {
  const [coleccion] = await Coleccion.findOrCreate({
    where: { usuarioId, nombre: NOMBRE_FAVORITOS },
    defaults: { usuarioId, nombre: NOMBRE_FAVORITOS },
  });
  return coleccion;
}