// seeder: carga datos de ejemplo para probar y defender el proyecto
// se ejecuta con: npm run db:seed   (primero hay que haber corrido npm run db:init)
// es seguro correrlo varias veces: los usuarios se buscan antes de crearlos y las publicaciones de ejemplo se cargan una sola vez
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import {
  connectDatabase, Usuario, Publicacion, Imagen, Etiqueta, Comentario, Valoracion, MeInteresa,
  Follower, Coleccion, ColeccionPublicacion, DenunciaImagen, DenunciaComentario, Mensaje,
} from '../models/index.js';
import { CARPETA_SUBIDAS } from '../middleware/upload.js';
import { crearNotificacion } from '../helpers/notificaciones.js';
import { obtenerColeccionFavoritos } from '../helpers/favoritos.js';
import { formatoReal } from '../helpers/marcaAgua.js';

// ---- imagenes de ejemplo
// las fotos viven en seeders/imagenes/ (esa carpeta SI se sube al repositorio, a diferencia de uploads/)
// al sembrar, cada foto se copia a uploads/ y se registra en la base como si la hubiera subido un usuario
// asi se sirven por la ruta /uploads/:archivo con todas las reglas (marca de agua, privacidad, estados)
// para usar otras fotos alcanza con reemplazar los archivos de seeders/imagenes/ manteniendo sus nombres
const CARPETA_ORIGEN = path.join(path.dirname(fileURLToPath(import.meta.url)), 'imagenes');
const TOTAL_IMAGENES = 15; // las publicaciones de abajo usan seed-01.jpg hasta seed-15.jpg
const nombreImagen = (numero) => `seed-${String(numero).padStart(2, '0')}.jpg`;

// comprueba ANTES de tocar la base que estan todas las fotos y que son imagenes reales
// si falta una, se corta con un mensaje claro y no queda nada a medio cargar
async function verificarImagenes() {
  const problemas = [];
  for (let n = 1; n <= TOTAL_IMAGENES; n++) {
    const ruta = path.join(CARPETA_ORIGEN, nombreImagen(n));
    if (!fs.existsSync(ruta)) problemas.push(`falta ${nombreImagen(n)}`);
    else if (!(await formatoReal(ruta))) problemas.push(`${nombreImagen(n)} no es una imagen valida`);
  }
  if (problemas.length > 0) {
    throw new Error(`revisar la carpeta seeders/imagenes/: ${problemas.join(', ')}`);
  }
}

// copia la foto a uploads/ (si todavia no esta) y devuelve la url que se guarda en la base
function copiarImagen(numero) {
  const nombre = nombreImagen(numero);
  fs.mkdirSync(CARPETA_SUBIDAS, { recursive: true });
  const destino = path.join(CARPETA_SUBIDAS, nombre);
  if (!fs.existsSync(destino)) fs.copyFileSync(path.join(CARPETA_ORIGEN, nombre), destino);
  return `/uploads/${nombre}`;
}

// ---- usuarios
// todos usan la clave test1234; el hash se calcula una sola vez porque bcrypt es lento a proposito
const USUARIOS = [
  { nombreUsuario: 'admin_fotaza', nombre: 'Admin', apellido: 'Fotaza', email: 'admin@fotaza.com', rol: 'admin', bio: 'Administrador de la plataforma.' },
  { nombreUsuario: 'validador_fotaza', nombre: 'Validador', apellido: 'Fotaza', email: 'validador@fotaza.com', rol: 'validador', bio: 'Reviso las publicaciones denunciadas.' },
  { nombreUsuario: 'usuario_prueba', nombre: 'Usuario', apellido: 'Prueba', email: 'usuario@fotaza.com', rol: 'usuario', bio: 'Cuenta de prueba para recorrer la aplicacion.' },
  { nombreUsuario: 'ana_lopez', nombre: 'Ana', apellido: 'Lopez', email: 'ana@fotaza.com', rol: 'usuario', bio: 'Fotografia de paisajes y atardeceres.' },
  { nombreUsuario: 'bruno_diaz', nombre: 'Bruno', apellido: 'Diaz', email: 'bruno@fotaza.com', rol: 'usuario', bio: 'Montana, naturaleza y viajes.' },
  { nombreUsuario: 'carla_ruiz', nombre: 'Carla', apellido: 'Ruiz', email: 'carla@fotaza.com', rol: 'usuario', bio: 'Me gusta la fotografia urbana y nocturna.' },
  { nombreUsuario: 'diego_paz', nombre: 'Diego', apellido: 'Paz', email: 'diego@fotaza.com', rol: 'usuario', bio: 'Aficionado. Subo lo que me sale.' },
];

// ---- publicaciones de ejemplo
// cada imagen indica su licencia y (si tiene copyright) el texto de la marca de agua; las fotos se toman en orden: seed-01.jpg, seed-02.jpg, etc
const PUBLICACIONES = [
  {
    autor: 'ana_lopez', titulo: 'Atardecer en la costa', descripcion: 'Una tarde de verano frente al mar.', etiquetas: ['atardecer', 'mar', 'paisaje'],
    imagenes: [{ licencia: 'sin_copyright' }, { licencia: 'con_copyright', marca: '(c) Ana Lopez' }]
  },
  {
    autor: 'ana_lopez', titulo: 'Noche de luna', descripcion: 'Cielo despejado en la sierra.', etiquetas: ['noche', 'luna', 'paisaje'],
    imagenes: [{ licencia: 'con_copyright', marca: '(c) Ana Lopez' }]
  },
  {
    autor: 'bruno_diaz', titulo: 'Sierras en primavera', descripcion: 'Primeras flores en el camino.', etiquetas: ['montana', 'primavera', 'paisaje'],
    imagenes: [{ licencia: 'sin_copyright' }, { licencia: 'sin_copyright' }]
  },
  {
    autor: 'bruno_diaz', titulo: 'Desierto al mediodia', descripcion: 'Calor y silencio.', etiquetas: ['desierto', 'viajes'],
    imagenes: [{ licencia: 'con_copyright', marca: 'Bruno Diaz Fotografia' }]
  },
  {
    autor: 'carla_ruiz', titulo: 'Lago al amanecer', descripcion: 'Neblina sobre el agua.', etiquetas: ['lago', 'amanecer', 'paisaje'],
    imagenes: [{ licencia: 'sin_copyright' }]
  },
  {
    autor: 'carla_ruiz', titulo: 'Hora violeta', descripcion: 'El cielo cambia de color en minutos.', etiquetas: ['atardecer', 'lago', 'violeta'],
    imagenes: [{ licencia: 'con_copyright', marca: '(c) Carla Ruiz' }, { licencia: 'sin_copyright' }]
  },
  {
    autor: 'usuario_prueba', titulo: 'Bosque verde', descripcion: 'Caminata de domingo.', etiquetas: ['bosque', 'naturaleza'],
    imagenes: [{ licencia: 'sin_copyright' }]
  },
  {
    autor: 'usuario_prueba', titulo: 'Cielo rosado', descripcion: 'Despues de la tormenta.', etiquetas: ['atardecer', 'cielo'],
    imagenes: [{ licencia: 'con_copyright', marca: 'usuario_prueba' }]
  },
  {
    autor: 'diego_paz', titulo: 'Costa al anochecer', descripcion: 'Probando el modo nocturno de la camara.', etiquetas: ['mar', 'noche'],
    imagenes: [{ licencia: 'sin_copyright' }]
  },
  // publicacion que acumula 4 denuncias de usuarios distintos: queda pendiente de revision para el validador
  {
    autor: 'diego_paz', titulo: 'Foto polemica', descripcion: 'Publicacion de ejemplo con denuncias.', etiquetas: ['prueba'], estado: 'pendiente_revision',
    imagenes: [{ licencia: 'sin_copyright' }]
  },
  // publicacion con una sola denuncia: sigue visible pero su autor ya no puede editarla
  {
    autor: 'carla_ruiz', titulo: 'Montanas nevadas', descripcion: 'Invierno en la cordillera.', etiquetas: ['montana', 'invierno'],
    imagenes: [{ licencia: 'sin_copyright' }]
  },
  // publicacion ya bajada por el validador: solo la ven su autor y los moderadores
  {
    autor: 'diego_paz', titulo: 'Publicacion bajada', descripcion: 'Ejemplo de publicacion dada de baja.', etiquetas: ['prueba'], estado: 'bajada',
    imagenes: [{ licencia: 'sin_copyright' }]
  },
];

async function sembrar() {
  // primero las fotos: si algo falta, no se toca la base
  await verificarImagenes();
  await connectDatabase();

  // 1. usuarios
  const passwordHash = await bcrypt.hash('test1234', 12);
  const u = {};
  for (const datos of USUARIOS) {
    const [usuario] = await Usuario.findOrCreate({
      where: { email: datos.email },
      defaults: { ...datos, passwordHash, estado: 'activo' },
    });
    u[datos.nombreUsuario] = usuario;
  }

  // 2. publicaciones: si la primera ya existe, los datos de ejemplo ya estan cargados y no se repiten
  const yaCargado = await Publicacion.count({ where: { titulo: PUBLICACIONES[0].titulo, usuarioId: u[PUBLICACIONES[0].autor].id } });
  if (yaCargado > 0) {
    console.log('los datos de ejemplo ya estaban cargados, no se repiten');
    mostrarUsuarios();
    process.exit(0);
  }

  let numeroImagen = 1;
  const pub = {}; // titulo -> publicacion
  const imgs = {}; // titulo -> imagenes en orden
  // las fechas se escalonan hacia atras para que el orden por fecha de la home tenga sentido
  let dias = PUBLICACIONES.length;

  for (const datos of PUBLICACIONES) {
    const fecha = new Date(Date.now() - dias-- * 24 * 3600 * 1000);
    const publicacion = await Publicacion.create({
      titulo: datos.titulo,
      descripcion: datos.descripcion,
      usuarioId: u[datos.autor].id,
      estado: datos.estado || 'activa',
      createdAt: fecha,
    });
    pub[datos.titulo] = publicacion;
    imgs[datos.titulo] = [];

    for (const im of datos.imagenes) {
      const url = copiarImagen(numeroImagen++);
      imgs[datos.titulo].push(await Imagen.create({
        url,
        licencia: im.licencia,
        textoMarcaAgua: im.licencia === 'con_copyright' ? im.marca : null,
        publicacionId: publicacion.id,
        createdAt: fecha,
      }));
    }

    for (const nombre of datos.etiquetas) {
      const [etiqueta] = await Etiqueta.findOrCreate({ where: { nombre } });
      await publicacion.addEtiqueta(etiqueta);
    }
  }

  const img = (titulo, i = 0) => imgs[titulo][i];

  // 3. valoraciones: las tres primeras imagenes quedan "destacadas" (3 o mas votos con promedio de 4 o mas)
  // el autor nunca vota su propia imagen
  const votar = async (titulo, i, votos) => {
    for (const [usuario, valor] of Object.entries(votos)) {
      await Valoracion.create({ usuarioId: u[usuario].id, imagenId: img(titulo, i).id, valor });
    }
  };
  await votar('Atardecer en la costa', 0, { bruno_diaz: 5, carla_ruiz: 5, usuario_prueba: 4, diego_paz: 5 });
  await votar('Sierras en primavera', 0, { ana_lopez: 5, carla_ruiz: 4, usuario_prueba: 5 });
  await votar('Lago al amanecer', 0, { ana_lopez: 4, bruno_diaz: 5, diego_paz: 4, usuario_prueba: 5 });
  await votar('Noche de luna', 0, { bruno_diaz: 3, carla_ruiz: 4 });
  await votar('Bosque verde', 0, { ana_lopez: 2, bruno_diaz: 3, carla_ruiz: 3 });
  await votar('Hora violeta', 0, { ana_lopez: 5, bruno_diaz: 4 });
  await votar('Cielo rosado', 0, { ana_lopez: 4 });
  for (const v of await Valoracion.findAll()) {
    const imagen = await Imagen.findByPk(v.imagenId, { include: [{ model: Publicacion, as: 'publicacion' }] });
    await crearNotificacion({ usuarioId: imagen.publicacion.usuarioId, generadorId: v.usuarioId, tipo: 'nueva_valoracion', publicacionId: imagen.publicacionId, imagenId: imagen.id });
  }

  // 4. comentarios (cada uno genera su notificacion al autor de la imagen)
  const comentar = async (titulo, i, usuario, contenido) => {
    const imagen = img(titulo, i);
    const comentario = await Comentario.create({ contenido, imagenId: imagen.id, usuarioId: u[usuario].id });
    await crearNotificacion({ usuarioId: pub[titulo].usuarioId, generadorId: u[usuario].id, tipo: 'nuevo_comentario', publicacionId: pub[titulo].id, imagenId: imagen.id });
    return comentario;
  };
  await comentar('Atardecer en la costa', 0, 'bruno_diaz', 'Los colores estan increibles.');
  await comentar('Atardecer en la costa', 0, 'carla_ruiz', 'Que lugar es? Quiero ir.');
  await comentar('Atardecer en la costa', 1, 'usuario_prueba', 'Esta version tiene mas contraste, me gusta.');
  await comentar('Sierras en primavera', 0, 'ana_lopez', 'Muy buena composicion.');
  await comentar('Lago al amanecer', 0, 'diego_paz', 'La neblina queda perfecta.');
  const comentarioPolemico = await comentar('Bosque verde', 0, 'diego_paz', 'Comentario de ejemplo que sera denunciado.');

  // 5. me interesa (genera notificacion al autor)
  const meInteresa = async (titulo, i, usuario) => {
    const imagen = img(titulo, i);
    await MeInteresa.create({ usuarioId: u[usuario].id, imagenId: imagen.id });
    await crearNotificacion({ usuarioId: pub[titulo].usuarioId, generadorId: u[usuario].id, tipo: 'me_interesa', publicacionId: pub[titulo].id, imagenId: imagen.id });
  };
  await meInteresa('Atardecer en la costa', 1, 'bruno_diaz');
  await meInteresa('Atardecer en la costa', 1, 'carla_ruiz');
  await meInteresa('Noche de luna', 0, 'usuario_prueba');
  await meInteresa('Hora violeta', 0, 'ana_lopez');

  // 6. seguidores (cada uno genera su notificacion)
  const seguir = async (seguidor, seguido) => {
    await Follower.create({ usuarioSeguidorId: u[seguidor].id, usuarioSeguidoId: u[seguido].id });
    await crearNotificacion({ usuarioId: u[seguido].id, generadorId: u[seguidor].id, tipo: 'nuevo_seguidor' });
  };
  await seguir('usuario_prueba', 'ana_lopez');
  await seguir('usuario_prueba', 'bruno_diaz');
  await seguir('ana_lopez', 'bruno_diaz');
  await seguir('bruno_diaz', 'ana_lopez');
  await seguir('carla_ruiz', 'ana_lopez');
  await seguir('diego_paz', 'carla_ruiz');

  // 7. colecciones privadas y favoritos (los favoritos son una coleccion llamada "Favoritos")
  const inspiracion = await Coleccion.create({ nombre: 'Inspiracion', usuarioId: u.usuario_prueba.id });
  for (const t of ['Atardecer en la costa', 'Lago al amanecer', 'Hora violeta']) {
    await ColeccionPublicacion.create({ coleccionId: inspiracion.id, publicacionId: pub[t].id });
  }
  const favoritos = await obtenerColeccionFavoritos(u.usuario_prueba.id);
  await ColeccionPublicacion.create({ coleccionId: favoritos.id, publicacionId: pub['Sierras en primavera'].id });

  // 8. denuncias
  const denunciar = (titulo, usuario, motivo, descripcion) =>
    DenunciaImagen.create({ usuarioId: u[usuario].id, imagenId: img(titulo).id, motivo, descripcion });
  // mas de 3 usuarios distintos: la publicacion esta en pendiente_revision (se fijo arriba) y aparece en el panel del validador
  for (const usuario of ['ana_lopez', 'bruno_diaz', 'carla_ruiz', 'usuario_prueba']) {
    await denunciar('Foto polemica', usuario, 'contenido_inapropiado', 'Denuncia de ejemplo');
  }
  // publicacion con una sola denuncia: bloquea la edicion pero sigue activa
  await denunciar('Montanas nevadas', 'bruno_diaz', 'copyright', 'Creo que esta foto no es suya');
  // denuncia de un comentario: el autor de la imagen puede verla y borrar el comentario
  await DenunciaComentario.create({ usuarioId: u.bruno_diaz.id, comentarioId: comentarioPolemico.id, motivo: 'spam', descripcion: 'Comentario fuera de lugar' });

  // 9. mensajes (uno con imagen de contexto) y sin leer, para ver los avisos de la barra
  await Mensaje.create({ remitenteId: u.bruno_diaz.id, destinatarioId: u.ana_lopez.id, contenido: 'Hola Ana, me interesa tu foto del atardecer. Como puedo contactarte?', imagenId: img('Atardecer en la costa', 1).id });
  await Mensaje.create({ remitenteId: u.ana_lopez.id, destinatarioId: u.bruno_diaz.id, contenido: 'Hola Bruno! Escribime por aca nomas.', leido: true });
  await Mensaje.create({ remitenteId: u.carla_ruiz.id, destinatarioId: u.usuario_prueba.id, contenido: 'Hola! Vi tu foto del bosque, esta muy buena.' });

  console.log('datos de ejemplo cargados correctamente');
  mostrarUsuarios();
  process.exit(0);
}

function mostrarUsuarios() {
  console.log('usuarios de prueba (clave: test1234):');
  for (const usuario of USUARIOS) console.log(`  ${usuario.email} (rol: ${usuario.rol})`);
}

sembrar().catch((err) => {
  console.error('error en seeders:', err);
  process.exit(1);
});