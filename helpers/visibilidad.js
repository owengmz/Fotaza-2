// reglas de visibilidad de una publicacion segun su estado
// una publicacion activa la ve cualquiera; si esta pendiente de revision o bajada, solo su autor y los moderadores
export function puedeVerPublicacion(publicacion, usuario) {
  if (publicacion.estado === 'activa') return true;
  if (!usuario) return false;

  const esAutor = usuario.id === publicacion.usuarioId;
  const esModerador = usuario.rol === 'validador' || usuario.rol === 'admin';
  return esAutor || esModerador;
}