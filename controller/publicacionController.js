import { Publicacion, Imagen, Etiqueta, Usuario, Valoracion, Comentario, Coleccion, ColeccionPublicacion, MeInteresa } from '../models/index.js';
import { puedeVerPublicacion } from '../helpers/visibilidad.js';
import { NOMBRE_FAVORITOS } from '../helpers/favoritos.js';
import { evaluarEdicion } from '../helpers/edicion.js';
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
    // solo el autor necesita saber si puede editar (y si no, por que)
    const edicion = esAutor ? await evaluarEdicion(publicacion) : null;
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
      edicion,
    });

  } catch (error) {
    next(error);
  }
}

// busca la publicacion del autor para editarla; devuelve null si no existe o no es suya (se responde 404 en ambos casos)
async function buscarPublicacionPropia(id, usuarioId, opciones = {}) {
  const publicacion = await Publicacion.findOne({
    where: { id, usuarioId },
    include: [{ model: Etiqueta, as: 'etiquetas', attributes: ['id', 'nombre'], through: { attributes: [] } }],
    ...opciones,
  });
  return publicacion;
}

// muestra el formulario de edicion con los datos actuales; solo el autor y solo si la regla de bloqueo lo permite
export async function mostrarEdicion(req, res, next) {
  try {
    const publicacion = await buscarPublicacionPropia(parseInt(req.params.id), req.session.usuarioId);

    if (!publicacion) {
      return res.status(404).render('error', { mensaje: 'Publicacion no encontrada' });
    }

    const { editable, motivo } = await evaluarEdicion(publicacion);
    if (!editable) {
      req.session.flash = { tipo: 'error', mensajes: [motivo] };
      return res.redirect(`/publicaciones/${publicacion.id}`);
    }

    res.render('publicaciones/editar', {
      publicacion: publicacion.toJSON(),
      // se ordenan alfabeticamente: la base no garantiza un orden y el campo debe verse siempre igual
      etiquetasTexto: publicacion.etiquetas.map((e) => e.nombre).sort().join(', '),
    });
  } catch (error) {
    next(error);
  }
}

// guarda los cambios de titulo, descripcion y etiquetas
// la regla de bloqueo se vuelve a comprobar aca: el formulario pudo abrirse antes de que llegara una denuncia
// (una denuncia que se confirme en el mismo instante exacto del guardado podria no verse; la ventana es minima)
export async function guardarEdicion(req, res, next) {
  try {
    const { titulo, descripcion, etiquetas } = req.bodyValidado;
    const publicacionId = parseInt(req.params.id);

    const resultado = await sequelize.transaction(async (t) => {
      const publicacion = await Publicacion.findOne({
        where: { id: publicacionId, usuarioId: req.session.usuarioId },
        transaction: t,
      });

      if (!publicacion) return { noExiste: true };

      const { editable, motivo } = await evaluarEdicion(publicacion, { transaction: t });
      if (!editable) return { motivo };

      await publicacion.update({ titulo, descripcion: descripcion || null }, { transaction: t });

      // setEtiquetas reemplaza el conjunto: agrega las nuevas y quita las que ya no estan
      const lista = [];
      for (const nombre of etiquetas) {
        const [etiqueta] = await Etiqueta.findOrCreate({ where: { nombre }, transaction: t });
        lista.push(etiqueta);
      }
      await publicacion.setEtiquetas(lista, { transaction: t });

      return { ok: true };
    });

    if (resultado.noExiste) {
      return res.status(404).render('error', { mensaje: 'Publicacion no encontrada' });
    }

    if (!resultado.ok) {
      req.session.flash = { tipo: 'error', mensajes: [resultado.motivo] };
      return res.redirect(`/publicaciones/${publicacionId}`);
    }

    req.session.flash = { tipo: 'exito', mensajes: ['Publicacion actualizada'] };
    res.redirect(`/publicaciones/${publicacionId}`);
  } catch (error) {
    next(error);
  }
}