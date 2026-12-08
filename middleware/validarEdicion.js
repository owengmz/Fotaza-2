// middleware para validar el formulario de edicion de una publicacion
// reutiliza el esquema y la normalizacion de etiquetas del alta, para que las reglas sean identicas
import { esquemaPublicacion, normalizarEtiquetas, MAX_ETIQUETA } from './validarPublicacion.js';

export function validarEdicion(req, res, next) {
  const volver = (mensajes) => {
    req.session.flash = { tipo: 'error', mensajes };
    return res.redirect(`/publicaciones/${req.params.id}/editar`);
  };

  const cuerpo = req.body ?? {};

  const resultado = esquemaPublicacion.safeParse(cuerpo);
  if (!resultado.success) {
    return volver(resultado.error.issues.map((e) => e.message));
  }

  const etiquetas = normalizarEtiquetas(cuerpo.etiquetas);

  if (etiquetas.length === 0) {
    return volver(['Debes ingresar al menos una etiqueta']);
  }

  if (etiquetas.some((e) => e.length > MAX_ETIQUETA)) {
    return volver([`Cada etiqueta puede tener hasta ${MAX_ETIQUETA} caracteres`]);
  }

  req.bodyValidado = { ...resultado.data, etiquetas };
  next();
}