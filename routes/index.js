import { Router } from 'express';
import { mostrarHome } from '../controller/home.js';
import authRoutes from './auth.js';
import publicacionRoutes from './publicaciones.js';
import usuarioRoutes from './usuarios.js';
import perfilRoutes from './perfil.js';
import coleccionRoutes from './colecciones.js';
import notificacionRoutes from './notificaciones.js';
import validadorRoutes from './validador.js';
import mensajeRoutes from './mensajes.js';
import buscadorRoutes from './buscador.js';
import { servirImagen } from '../controller/imagenController.js';
import { mostrarSiguiendo } from '../controller/socialController.js';
import { requireAuth } from '../middleware/auth.js';
// Este archivo se encarga de definir las rutas principales de la aplicacion. La ruta raioz (/) muestra la página de inicio, y las rutas relacionadas con la autenticación se delegan al router definido en auth.js.
const router = Router();
// ruta raiz que muestra la pagina de inicio. esta ruta es accesible para todos los usuarios, independientemente de su estado de autenticacion.
router.get('/', mostrarHome);
// las imagenes subidas se entregan por esta ruta y no por express.static, para poder controlar quien las ve
router.get('/uploads/:archivo', servirImagen);
// publicaciones de los usuarios que sigo (requiere sesion)
router.get('/siguiendo', requireAuth, mostrarSiguiendo);

router.use('/auth', authRoutes);
router.use('/publicaciones', publicacionRoutes);
router.use('/usuarios', usuarioRoutes);
router.use('/perfil', perfilRoutes);
router.use('/colecciones', coleccionRoutes);
router.use('/notificaciones', notificacionRoutes);
router.use('/validador', validadorRoutes);
router.use('/mensajes', mensajeRoutes);
router.use('/buscar', buscadorRoutes);
// exportamos el router para que pueda ser utilizado en el archivo principal de la aplicación (app.js). Esto permite mantener una estructura modular y organizada para las rutas de la aplicacion
export default router;