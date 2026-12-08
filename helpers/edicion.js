import { Imagen, DenunciaImagen } from '../models/index.js';

// regla de la catedra: una vez que una imagen recibio una denuncia, la publicacion que la contiene
// no puede ser modificada por su autor. Tampoco si ya fue bajada o esta en revision.
// devuelve { editable, motivo } para usar la misma regla en el detalle, el formulario y el guardado
export async function evaluarEdicion(publicacion, opciones = {}) {
  if (publicacion.estado === 'pendiente_revision') {
    return { editable: false, motivo: 'La publicacion esta pendiente de revision por un validador' };
  }
  if (publicacion.estado === 'bajada') {
    return { editable: false, motivo: 'La publicacion fue dada de baja' };
  }

  const imagenes = await Imagen.findAll({
    where: { publicacionId: publicacion.id },
    attributes: ['id'],
    transaction: opciones.transaction,
  });

  // basta una sola denuncia sobre cualquiera de sus imagenes para bloquear la edicion
  const cantDenuncias = await DenunciaImagen.count({
    where: { imagenId: imagenes.map((i) => i.id) },
    transaction: opciones.transaction,
  });

  if (cantDenuncias > 0) {
    return { editable: false, motivo: 'La publicacion no se puede modificar porque una de sus imagenes recibio denuncias' };
  }

  return { editable: true, motivo: null };
}