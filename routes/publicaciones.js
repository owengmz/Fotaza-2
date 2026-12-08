// rutas para publicaciones
// importamos router de express para definir las rutas relacionadas con la publicacion, los controladores para manejar la logica de cada ruta, el middleware de autenticacion para proteger las rutas que requieren usuario loguedo y el middleware de validacion para validar los datos del formulario de nueva publicacion
import { Router } from 'express';
import { mostrarFormulario, procesarPublicacion, mostrarDetalle, mostrarEdicion, guardarEdicion } from '../controller/publicacionController.js';
import { requireAuth } from '../middleware/auth.js';
import { subirImagenes } from '../middleware/upload.js';
import { validarPublicacion } from '../middleware/validarPublicacion.js';
import { validarEdicion } from '../middleware/validarEdicion.js';
import { agregarComentario, alternarComentarios } from '../controller/comentarioController.js';
import { valorar } from '../controller/valoracionController.js';
import { toggleMeInteresa } from '../controller/socialController.js';
import { denunciarImagen, denunciarComentario, borrarComentario, verDenunciasComentarios } from '../controller/denunciaController.js';
// creamos el router para definir las rutas relacionadas con las publicaciones
const router = Router();
// definimos las rutas para crear una nueva publicacion y mostrar el detalle de una publicacion 
// router.get hace que la ruta sea accesible solo para usuarios logueados
// router.post hace que la ruta sea accesible solo para usuarios logueados como router.get pero ademas de procesa el formulario de nueva publicacion y otras validaciones necesarias para crear la publicacion en la base de datos
router.get('/nueva', requireAuth, mostrarFormulario);
router.post('/nueva', requireAuth, subirImagenes, validarPublicacion, procesarPublicacion);
// los comentarios y su cierre son por imagen
router.post('/:id/imagenes/:imagenId/comentarios', requireAuth, agregarComentario);
router.post('/:id/imagenes/:imagenId/comentarios/alternar', requireAuth, alternarComentarios);
router.get('/:id/denuncias-comentarios', requireAuth, verDenunciasComentarios);
// edicion: solo el autor, y solo mientras ninguna imagen haya recibido denuncias
router.get('/:id/editar', requireAuth, mostrarEdicion);
router.post('/:id/editar', requireAuth, validarEdicion, guardarEdicion);
router.get('/:id', mostrarDetalle);
router.post('/:id/imagenes/:imagenId/valorar', requireAuth, valorar);
router.post('/:id/imagenes/:imagenId/me-interesa', requireAuth, toggleMeInteresa);
router.post('/:id/imagenes/:imagenId/denunciar', requireAuth, denunciarImagen);
router.post('/:id/comentarios/:comentarioId/denunciar', requireAuth, denunciarComentario);
router.post('/:id/comentarios/:comentarioId/borrar', requireAuth, borrarComentario);

export default router;