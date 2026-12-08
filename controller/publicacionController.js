import { Publicacion, Imagen, Etiqueta, Usuario, Valoracion, Comentario, Coleccion, ColeccionPublicacion, MeInteresa } from '../models/index.js';
import { puedeVerPublicacion } from '../helpers/visibilidad.js';
import { NOMBRE_FAVORITOS } from '../helpers/favoritos.js';
import { fn, col } from 'sequelize';
import sequelize from '../models/config.js';
import { MAX_ARCHIVOS, MAX_TAMANIO_MB, descartarArchivos } from '../middleware/upload.js';

// controlador para vistas home y publicaciones, obtiene datos desde la base de datos y los pasa a la vista home.pug para renderizar
export function mostrarFormulario(req, res) {
  // los limites se toman de upload.js para que el formulario y el servidor muestren siempre los mismos valores
  res.render('publicaciones/nueva', { maxArchivos: MAX_ARCHIVOS, maxTamanioMb: MAX_TAMANIO_MB });
}
// controlador para procesar el formulario de nueva publicacion, recibe datos del formulario y demas datos necesarios para crear la publicacion en la bd
export async function procesarPublicacion(req, res, next) {
  try {
    const { titulo, descripcion, etiquetas, imagenes } = req.bodyValidado;

    // todo en una transaccion: si algo falla no queda una publicacion a medias (sin imagenes o sin etiquetas)
    await sequelize.transaction(async (t) => {
      const publicacion = await Publicacion.create(
        {
          titulo,
          descripcion: descripcion || null,
          usuarioId: req.session.usuarioId,
          estado: 'activa',
        },
        { transaction: t },
      );

      // una fila en imagenes por cada archivo, con la licencia y la marca que el autor eligio para esa imagen
      for (const [i, file] of req.files.entries()) {
        await Imagen.create(
          {
            url: `/uploads/${file.filename}`,
            licencia: imagenes[i].licencia,
            textoMarcaAgua: imagenes[i].textoMarcaAgua,
            publicacionId: publicacion.id,
          },
          { transaction: t },
        );
      }

      for (const nombre of etiquetas) {
        // findOrCreate: si la etiqueta existe la reutiliza, si no la crea
        const [etiqueta] = await Etiqueta.findOrCreate({ where: { nombre }, transaction: t });
        await publicacion.addEtiqueta(etiqueta, { transaction: t });
      }
    });

    req.session.flash = { tipo: 'exito', mensajes: ['Publicacion creada correctamente'] };
    res.redirect('/');
  } catch (error) {
    // la publicacion no se creo: se borran los archivos para que no queden huerfanos
    await descartarArchivos(req.files);
    next(error);
  }
}
// controlador para mostrar el detalle de una publicacion, obtiene los datos de la publicacion desde la Bd y los pasa a la vista detalle.pug esta ultima renderiza
export async function mostrarDetalle(req, res, next) {
  try {
    // un anonimo solo puede ver las imagenes sin copyright
    const esAnonimo = !req.session.usuarioId;

    const publicacion = await Publicacion.findOne({
      where: { id: req.params.id },
      include: [
        {
          model: Imagen,
          as: 'imagenes',
          // para un anonimo se filtran las imagenes con copyright; si no queda ninguna, la publicacion no se muestra
          where: esAnonimo ? { licencia: 'sin_copyright' } : undefined,
          required: esAnonimo,
          // los comentarios cuelgan de cada imagen (los borrados no se incluyen por paranoid)
          include: [
            {
              model: Comentario,
              as: 'comentarios',
              required: false,
              include: [
                {
                  model: Usuario,
                  as: 'autor',
                  attributes: ['id', 'nombreUsuario', 'avatar'],
                },
              ],
            },
          ],
        },
        {
          model: Usuario,
          as: 'autor',
          attributes: ['id', 'nombreUsuario', 'avatar'],
        },
        {
          model: Etiqueta,
          as: 'etiquetas',
          attributes: ['id', 'nombre'],
          through: { attributes: [] },
        },
      ],
      // comentarios de cada imagen del mas viejo al mas nuevo
      order: [
        [{ model: Imagen, as: 'imagenes' }, 'id', 'ASC'],
        [{ model: Imagen, as: 'imagenes' }, { model: Comentario, as: 'comentarios' }, 'createdAt', 'ASC'],
      ],
    });

    // si no existe o el usuario no tiene permiso para verla (bajada o en revision), se responde igual: 404
    if (!publicacion || !puedeVerPublicacion(publicacion, res.locals.usuario)) {
      return res.status(404).render('error', { mensaje: 'Publicacion no encontrada' });
    }

    const esAutor = req.session.usuarioId === publicacion.usuarioId;
    const idsImagenes = publicacion.imagenes.map((i) => i.id);

    // imagenes en las que el usuario logueado marco "me interesa" (una sola consulta para todas)
    let imagenesInteresadas = new Set();
    if (req.session.usuarioId && idsImagenes.length > 0) {
      const propias = await MeInteresa.findAll({
        where: { usuarioId: req.session.usuarioId, imagenId: idsImagenes },
        attributes: ['imagenId'],
      });
      imagenesInteresadas = new Set(propias.map((m) => m.imagenId));
    }

    // solo el autor ve quienes estan interesados en cada una de sus imagenes: asi se comparte el perfil del interesado
    const interesadosPorImagen = new Map();
    if (esAutor && idsImagenes.length > 0) {
      const conInteresados = await Imagen.findAll({
        where: { id: idsImagenes },
        attributes: ['id'],
        include: [
          {
            model: Usuario,
            as: 'usuariosInteresados',
            attributes: ['id', 'nombreUsuario'],
            through: { attributes: [] },
          },
        ],
      });
      for (const img of conInteresados) {
        interesadosPorImagen.set(img.id, img.usuariosInteresados.map((u) => ({ id: u.id, nombreUsuario: u.nombreUsuario })));
      }
    }

    const imagenesConValoracion = await Promise.all(
      publicacion.imagenes.map(async (imagen) => {
        const resultado = await Valoracion.findOne({
          where: { imagenId: imagen.id },
          attributes: [
            [fn('AVG', col('valor')), 'promedio'],
            [fn('COUNT', col('usuario_id')), 'cantidad'],
          ],
          raw: true,
        });
        // la valoracion del usuario logueado, para mostrarla y no ofrecer votar de nuevo
        const propia = req.session.usuarioId
          ? await Valoracion.findOne({
            where: { imagenId: imagen.id, usuarioId: req.session.usuarioId },
            attributes: ['valor'],
          })
          : null;

        return {
          ...imagen.toJSON(),
          miValoracion: propia ? propia.valor : null,
          meInteresa: imagenesInteresadas.has(imagen.id),
          interesados: interesadosPorImagen.get(imagen.id) || [],
          promedio: resultado?.promedio ? parseFloat(resultado.promedio).toFixed(1) : null,
          cantidad: parseInt(resultado?.cantidad) || 0,
        };
      })
    );

    let colecciones = [];
    let esFavorita = false;
    if (req.session.usuarioId) {
      const cols = await Coleccion.findAll({
        where: { usuarioId: req.session.usuarioId },
        attributes: ['id', 'nombre'],
      });

      // la coleccion de favoritos tiene su propio boton, asi que no se repite en el selector de colecciones
      const favoritos = cols.find((c) => c.nombre === NOMBRE_FAVORITOS);
      colecciones = cols.filter((c) => c.nombre !== NOMBRE_FAVORITOS).map((c) => c.toJSON());

      if (favoritos) {
        const relacion = await ColeccionPublicacion.findOne({
          where: { coleccionId: favoritos.id, publicacionId: publicacion.id },
        });
        esFavorita = !!relacion;
      }
    }

    res.render('publicaciones/detalle', {
      publicacion: publicacion.toJSON(),
      imagenes: imagenesConValoracion,
      usuarioId: req.session.usuarioId || null,
      colecciones,
      esFavorita,
      esAutor,
    });

  } catch (error) {
    next(error);
  }
}