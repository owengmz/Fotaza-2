/* controlador del home: arma la galeria de imagenes con un criterio de ranking y balance */
import { Op, literal, where } from 'sequelize';
import { Publicacion, Imagen, Usuario } from '../models/index.js';

// ---- criterio del ranking (se definen aca para poder explicarlos y ajustarlos en un solo lugar)
// una imagen es "destacada" si tiene una cantidad considerable de votos Y un promedio alto
const MIN_VOTOS = 3;
const MIN_PROMEDIO = 4;
// cada pagina de la home muestra TOTAL imagenes; CUPO_OTRAS de ellas son reservadas para imagenes que no son
// destacadas (nuevas o con pocos votos), asi la home no queda siempre con las mismas
const TOTAL = 6;
const CUPO_OTRAS = 4;

// subconsultas con el promedio y la cantidad de votos de cada imagen
// COALESCE evita NULL en imagenes sin votos, para que las comparaciones funcionen
const promedioSQL = literal('(SELECT COALESCE(AVG(v.valor), 0) FROM valoraciones v WHERE v.imagen_id = "Imagen"."id")');
const votosSQL = literal('(SELECT COUNT(*) FROM valoraciones v WHERE v.imagen_id = "Imagen"."id")');

// condicion de "destacada": suficientes votos y buen promedio
const esDestacada = {
  [Op.and]: [where(votosSQL, Op.gte, MIN_VOTOS), where(promedioSQL, Op.gte, MIN_PROMEDIO)],
};

// filtro de visibilidad compartido por el conteo y la busqueda, para que ambos hablen del mismo conjunto de imagenes
// un anonimo solo ve imagenes sin copyright
function filtroVisible(condicion, esAnonimo) {
  return {
    ...(esAnonimo ? { licencia: 'sin_copyright' } : {}),
    ...condicion,
  };
}

// solo publicaciones activas: las bajadas o en revision no aparecen
const soloActivas = { model: Publicacion, as: 'publicacion', required: true, where: { estado: 'activa' } };

// cuenta cuantas imagenes cumplen la condicion; sirve para saber cuantas paginas hay
function contarImagenes({ condicion, esAnonimo }) {
  return Imagen.count({
    where: filtroVisible(condicion, esAnonimo),
    include: [{ ...soloActivas, attributes: [] }],
  });
}

// busca imagenes visibles para el usuario, ya con su promedio y cantidad de votos
// desplazamiento: cuantas imagenes del orden se saltan antes de empezar (las de las paginas anteriores)
function buscarImagenes({ condicion, orden, limite, desplazamiento, esAnonimo }) {
  return Imagen.findAll({
    where: filtroVisible(condicion, esAnonimo),
    attributes: { include: [[promedioSQL, 'promedio'], [votosSQL, 'votos']] },
    include: [
      {
        ...soloActivas,
        attributes: ['id', 'titulo'],
        include: [{ model: Usuario, as: 'autor', attributes: ['nombreUsuario'] }],
      },
    ],
    order: orden,
    limit: limite,
    offset: desplazamiento,
  });
}

// reparto de lugares de UNA pagina, dado cuantas imagenes de cada grupo quedan por mostrar
// TOTAL - CUPO_OTRAS lugares para destacadas y CUPO_OTRAS para otras
// si a un grupo le sobran lugares porque le quedan pocas imagenes, se los queda el otro grupo
function repartirPagina(restantesDestacadas, restantesOtras) {
  const cupoDestacadas = TOTAL - CUPO_OTRAS;
  const destacadas = Math.min(restantesDestacadas, cupoDestacadas + Math.max(0, CUPO_OTRAS - restantesOtras));
  const otras = Math.min(restantesOtras, TOTAL - destacadas);
  return { destacadas, otras };
}

// recorre las paginas con aritmetica (sin consultar la base) para saber cuantas imagenes de cada grupo
// ocupan las paginas anteriores a la pedida y cuantas paginas hay en total
// asi cada pagina continua exactamente donde termino la anterior y ninguna imagen se repite ni se pierde
function planificarPaginas(totalDestacadas, totalOtras, paginaPedida) {
  let usadasDestacadas = 0;
  let usadasOtras = 0;
  let pagina = 0;
  let plan = { destacadas: 0, otras: 0, saltarDestacadas: 0, saltarOtras: 0 };

  while (usadasDestacadas < totalDestacadas || usadasOtras < totalOtras) {
    pagina += 1;
    const { destacadas, otras } = repartirPagina(totalDestacadas - usadasDestacadas, totalOtras - usadasOtras);
    if (pagina <= paginaPedida) {
      plan = { destacadas, otras, saltarDestacadas: usadasDestacadas, saltarOtras: usadasOtras };
    }
    usadasDestacadas += destacadas;
    usadasOtras += otras;
  }

  // sin imagenes igual existe la pagina 1 (vacia)
  return { plan, totalPaginas: Math.max(pagina, 1) };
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

    // 1) cuantas imagenes hay de cada grupo, para saber cuantas paginas existen
    const [totalDestacadas, totalOtras] = await Promise.all([
      contarImagenes({ condicion: esDestacada, esAnonimo }),
      contarImagenes({ condicion: { [Op.not]: esDestacada }, esAnonimo }),
    ]);

    // 2) pagina pedida: si falta, no es un numero entero o es menor a 1 se muestra la primera
    // si es mayor al total se muestra la ultima, asi nunca se llega a una pagina vacia
    const { totalPaginas } = planificarPaginas(totalDestacadas, totalOtras, 1);
    const pedida = typeof req.query.pagina === 'string' ? Number.parseInt(req.query.pagina, 10) : 1;
    const pagina = Number.isInteger(pedida) && pedida >= 1 ? Math.min(pedida, totalPaginas) : 1;
    const { plan } = planificarPaginas(totalDestacadas, totalOtras, pagina);

    // 3) destacadas de esta pagina: mejor promedio primero y, a igual promedio, la que tiene mas votos
    const destacadas = plan.destacadas === 0 ? [] : await buscarImagenes({
      condicion: esDestacada,
      orden: [[promedioSQL, 'DESC'], [votosSQL, 'DESC'], ['id', 'ASC']],
      limite: plan.destacadas,
      desplazamiento: plan.saltarDestacadas,
      esAnonimo,
    });

    // 4) otras (las que no cumplen la condicion de destacada) de esta pagina: las mas nuevas primero
    const otras = plan.otras === 0 ? [] : await buscarImagenes({
      condicion: { [Op.not]: esDestacada },
      orden: [['createdAt', 'DESC'], ['id', 'DESC']],
      limite: plan.otras,
      desplazamiento: plan.saltarOtras,
      esAnonimo,
    });

    const imagenes = intercalar(
      destacadas.map((i) => aTarjeta(i, true)),
      otras.map((i) => aTarjeta(i, false)),
    );

    res.render('home', { imagenes, pagina, totalPaginas });
  } catch (err) {
    next(err);
  }
}