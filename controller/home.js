/* controlador del home: arma la galeria de imagenes con un criterio de ranking y balance */
import { Op, literal, where } from 'sequelize';
import { Publicacion, Imagen, Usuario } from '../models/index.js';

// ---- criterio del ranking (se definen aca para poder explicarlos y ajustarlos en un solo lugar)
// una imagen es "destacada" si tiene una cantidad considerable de votos Y un promedio alto
const MIN_VOTOS = 3;
const MIN_PROMEDIO = 4;
// la home muestra TOTAL imagenes; CUPO_OTRAS de ellas son reservadas para imagenes que no son destacadas
// (nuevas o con pocos votos), asi la home no queda siempre con las mismas
const TOTAL = 12;
const CUPO_OTRAS = 4;

// subconsultas con el promedio y la cantidad de votos de cada imagen
// COALESCE evita NULL en imagenes sin votos, para que las comparaciones funcionen
const promedioSQL = literal('(SELECT COALESCE(AVG(v.valor), 0) FROM valoraciones v WHERE v.imagen_id = "Imagen"."id")');
const votosSQL = literal('(SELECT COUNT(*) FROM valoraciones v WHERE v.imagen_id = "Imagen"."id")');

// condicion de "destacada": suficientes votos y buen promedio
const esDestacada = {
  [Op.and]: [where(votosSQL, Op.gte, MIN_VOTOS), where(promedioSQL, Op.gte, MIN_PROMEDIO)],
};

// busca imagenes visibles para el usuario, ya con su promedio y cantidad de votos
function buscarImagenes({ condicion, orden, limite, esAnonimo }) {
  return Imagen.findAll({
    where: {
      ...(esAnonimo ? { licencia: 'sin_copyright' } : {}),
      ...condicion,
    },
    attributes: { include: [[promedioSQL, 'promedio'], [votosSQL, 'votos']] },
    include: [
      {
        model: Publicacion,
        as: 'publicacion',
        required: true,
        // solo publicaciones activas: las bajadas o en revision no aparecen
        where: { estado: 'activa' },
        attributes: ['id', 'titulo'],
        include: [{ model: Usuario, as: 'autor', attributes: ['nombreUsuario'] }],
      },
    ],
    order: orden,
    limit: limite,
  });
}

// intercala dos destacadas y una "otra" para que el balance se note en toda la galeria y no solo al final
function intercalar(destacadas, otras) {
  const resultado = [];
  let d = 0;
  let o = 0;

  while (d < destacadas.length || o < otras.length) {
    for (let k = 0; k < 2 && d < destacadas.length; k++) resultado.push(destacadas[d++]);
    if (o < otras.length) resultado.push(otras[o++]);
  }

  return resultado;
}

// convierte una imagen de Sequelize en un objeto simple para la vista
function aTarjeta(imagen, destacada) {
  const votos = Number(imagen.get('votos'));
  return {
    id: imagen.id,
    url: imagen.url,
    publicacionId: imagen.publicacion.id,
    titulo: imagen.publicacion.titulo,
    autor: imagen.publicacion.autor.nombreUsuario,
    votos,
    promedio: votos > 0 ? Number(imagen.get('promedio')).toFixed(1) : null,
    destacada,
  };
}

export async function mostrarHome(req, res, next) {
  try {
    // un anonimo solo ve imagenes sin copyright
    const esAnonimo = !req.session.usuarioId;

    // 1) destacadas: mejor promedio primero y, a igual promedio, la que tiene mas votos
    const destacadas = await buscarImagenes({
      condicion: esDestacada,
      orden: [[promedioSQL, 'DESC'], [votosSQL, 'DESC'], ['id', 'ASC']],
      limite: TOTAL,
      esAnonimo,
    });

    // 2) otras (las que no cumplen la condicion de destacada): las mas nuevas primero
    const otras = await buscarImagenes({
      condicion: { [Op.not]: esDestacada },
      orden: [['createdAt', 'DESC'], ['id', 'DESC']],
      limite: TOTAL,
      esAnonimo,
    });

    // reparto de lugares: TOTAL - CUPO_OTRAS para destacadas y CUPO_OTRAS para otras
    // si a un grupo le sobran lugares porque tiene pocas imagenes, se los queda el otro grupo
    const cupoDestacadas = TOTAL - CUPO_OTRAS;
    const usarDestacadas = Math.min(destacadas.length, cupoDestacadas + Math.max(0, CUPO_OTRAS - otras.length));
    const usarOtras = Math.min(otras.length, TOTAL - usarDestacadas);

    const imagenes = intercalar(
      destacadas.slice(0, usarDestacadas).map((i) => aTarjeta(i, true)),
      otras.slice(0, usarOtras).map((i) => aTarjeta(i, false)),
    );

    res.render('home', { imagenes });
  } catch (err) {
    next(err);
  }
}