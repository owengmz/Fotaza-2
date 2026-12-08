// middleware para subir imagenes importamos multer y path para manejar rutas de archivos
import multer from 'multer';
import path from 'path';
import fs from 'fs';

// las imagenes se guardan FUERA de public, asi express.static no las sirve sin control
// se entregan por la ruta /uploads/:archivo, que revisa la licencia y la sesion
export const CARPETA_SUBIDAS = 'uploads';
fs.mkdirSync(CARPETA_SUBIDAS, { recursive: true });

// limites de subida: se definen aca para que la regla viva en un solo lugar
export const MAX_TAMANIO_MB = 5;
export const MAX_ARCHIVOS = 5;

// configuramos multer para guardar las imagenes en la carpeta uploads y generar nombre para cada imagen que subamos
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, CARPETA_SUBIDAS);
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);
    const nombre = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
    cb(null, nombre);
  },
});

// configuramos multer para aceptar solo imagenes con ciertos formatos
const fileFilter = (req, file, cb) => {
  const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  if (tiposPermitidos.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten imagenes jpg, png, webp o gif'), false);
  }
};

// limits corta la subida si un archivo pesa demasiado o llegan demasiados archivos
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_TAMANIO_MB * 1024 * 1024, files: MAX_ARCHIVOS },
});

// envuelve upload.array para convertir los errores de multer en un aviso claro para el usuario
export function subirImagenes(req, res, next) {
  upload.array('imagenes', MAX_ARCHIVOS)(req, res, (err) => {
    if (!err) return next();

    let mensaje = err.message;
    if (err.code === 'LIMIT_FILE_SIZE') {
      mensaje = `Cada imagen puede pesar hasta ${MAX_TAMANIO_MB} MB`;
    } else if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
      mensaje = `Podes subir hasta ${MAX_ARCHIVOS} imagenes por publicacion`;
    }

    req.session.flash = { tipo: 'error', mensajes: [mensaje] };
    return res.redirect('/publicaciones/nueva');
  });
}

// borra del disco los archivos recien subidos; se usa cuando la publicacion no llega a crearse
// (validacion fallida o error al guardar) para no dejar imagenes huerfanas en uploads/
export async function descartarArchivos(archivos = []) {
  await Promise.all(
    archivos.map((archivo) => fs.promises.unlink(archivo.path).catch(() => { })),
  );
}