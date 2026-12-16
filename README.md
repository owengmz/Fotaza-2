# FOTAZA 2 - Red social de fotografias

Trabajo Practico Integrador (TPI) de Programacion Web II.
Tecnicatura en Desarrollo de Software - Universidad de La Punta (ULP).

Aplicacion web para almacenar, buscar, compartir y ofrecer fotografias en linea. Los usuarios publican fotos con etiquetas y licencia, las comentan y valoran, se siguen entre si, denuncian contenido inadecuado y se contactan por mensajeria privada cuando una imagen les interesa.

- Repositorio: https://github.com/owengmz/Fotaza-2 (rama de entrega: `master`)
- Aplicacion en produccion: https://fotaza-2-jpeo.onrender.com

## Tecnologias

| Tecnologia                          | Uso                                                           |
| ----------------------------------- | ------------------------------------------------------------- |
| Node.js 20.9 o superior + Express 5 | Servidor y rutas                                              |
| PostgreSQL + Sequelize 6            | Base de datos y acceso a datos (consultas parametrizadas)     |
| PUG                                 | Vistas renderizadas totalmente en el servidor                 |
| express-session                     | Sesiones de usuario                                           |
| bcryptjs                            | Hash de contrasenas (12 rondas)                               |
| Zod                                 | Validacion de formularios                                     |
| Multer                              | Subida de archivos                                            |
| sharp                               | Marca de agua y verificacion del formato real de las imagenes |

No se usan frameworks de frontend (React, Vue, Angular) ni de backend (Next.js, Nuxt, Gatsby).

## Instalacion en un entorno local

Requisitos: Node.js 20.9 o superior y PostgreSQL en ejecucion.

1. Clonar el repositorio e instalar dependencias:

   ```
   git clone https://github.com/owengmz/Fotaza-2.git
   cd Fotaza-2
   npm install
   ```

2. Crear una base de datos vacia en PostgreSQL (el script de inicializacion crea las tablas, no la base):

   ```
   createdb -U postgres fotaza
   ```

   o desde psql: `CREATE DATABASE fotaza;`

3. Configurar las variables de entorno. Copiar `.env.example` a `.env` y completar los valores:

   ```
   PORT=3000
   DB_HOST=localhost
   DB_PORT=5432
   DB_USER=postgres
   DB_PASSWORD=tu_contrasena
   DB_NAME=fotaza
   SESSION_SECRET=una_clave_larga_y_secreta
   ```

   Para SESSION_SECRET se puede usar cualquier texto largo y aleatorio. Una forma de generarlo:

   ```
   node -p "require('crypto').randomBytes(32).toString('hex')"
   ```

   El archivo .env no se sube al repositorio.

   En un servidor de despliegue se puede usar la variable DATABASE*URL en lugar de las cinco DB*\*; si esta definida, tiene prioridad

4. Crear las tablas (el `.env` debe estar configurado antes de este paso):

   ```
   npm run db:init
   ```

5. Cargar los datos de ejemplo (usuarios de prueba, publicaciones e imagenes):

   ```
   npm run db:seed
   ```

6. Iniciar la aplicacion:

   ```
   npm start
   ```

La aplicacion queda disponible en http://localhost:3000

El seeder es seguro de ejecutar mas de una vez: si los datos de ejemplo ya estan cargados, no los repite. Copia las fotos de `seeders/imagenes/` a la carpeta `uploads/`.

### Copia de seguridad de la base de datos

Ademas del seeder, el repositorio incluye una copia de seguridad en SQL con las tablas y los datos de prueba ya cargados: `diagramas/fotaza_copiaDeSeguridad.sql`.

Para restaurarla en una base vacia:

```
createdb -U postgres fotaza
psql -U postgres -d fotaza -f diagramas/fotaza_copiaDeSeguridad.sql
```

La copia contiene los datos, pero no los archivos de las fotos: si se usa este camino, hay que copiar el contenido de `seeders/imagenes/` a la carpeta `uploads/` para que las imagenes se vean. Con `npm run db:seed` esto se hace solo.

## Usuarios de prueba

Todos los usuarios cargados por el seeder usan la contrasena `1234`.

| Email                | Rol       | Para que sirve                                          |
| -------------------- | --------- | ------------------------------------------------------- |
| admin@fotaza.com     | admin     | Mismos permisos que el validador                        |
| validador@fotaza.com | validador | Panel de moderacion (`/validador`)                      |
| usuario@fotaza.com   | usuario   | Usuario comun con publicaciones, colecciones y seguidos |
| ana@fotaza.com       | usuario   | Autora con imagenes con y sin copyright                 |
| bruno@fotaza.com     | usuario   | Autor y seguidor de ana                                 |
| carla@fotaza.com     | usuario   | Autora con una publicacion denunciada                   |
| diego@fotaza.com     | usuario   | Autor de la publicacion en revision y de la bajada      |

Datos de ejemplo cargados: 12 publicaciones y 15 imagenes, valoraciones, comentarios, "me interesa", seguidores, notificaciones, colecciones con favoritos, mensajes y denuncias. Una publicacion ("Foto polemica") esta pendiente de revision y aparece en el panel del validador; otra esta bajada.

## Funcionalidades

- **Autenticacion:** registro e inicio de sesion. Solo los usuarios registrados pueden publicar, comentar, valorar, denunciar, seguir y enviar mensajes. Un usuario anonimo solo ve imagenes sin copyright.
- **Publicaciones:** titulo, descripcion opcional, entre 1 y 5 imagenes (hasta 5 MB cada una) y al menos una etiqueta. Cada imagen define su propia licencia. El autor puede editar titulo, descripcion y etiquetas.
- **Licencias y marca de agua:** las imagenes con copyright exigen un texto de marca de agua elegido por el autor. El autor ve su original; el resto de los usuarios ve una copia con la marca aplicada con sharp. El original no se modifica.
- **Comentarios:** cada imagen tiene sus comentarios. El autor puede cerrarlos y volver a abrirlos; los comentarios existentes siguen visibles. Los comentarios ajenos pueden denunciarse y el autor los revisa y borra en `/publicaciones/:id/denuncias-comentarios`.
- **Valoracion:** de 1 a 5, una sola vez por usuario y por imagen, y el autor no puede valorar la propia. Se muestra siempre el promedio y la cantidad de valoraciones.
- **Denuncias y moderacion:** ver reglas abajo.
- **Me interesa:** el usuario avisa al autor su interes por una imagen. El autor ve la lista de interesados con enlace a su perfil y puede escribirles por mensajeria privada, que queda asociada a la imagen.
- **Buscador:** filtros combinables por titulo, autor, etiqueta, licencia (solo con sesion) y valoracion minima.
- **Seguimiento:** seguir y dejar de seguir; cada perfil muestra seguidores y seguidos; la seccion "Siguiendo" muestra las publicaciones de los usuarios seguidos. No se puede seguir a uno mismo ni dos veces al mismo usuario.
- **Notificaciones:** comentario, valoracion, "me interesa" y nuevo seguidor. Indican tipo, usuario que genero la accion y fecha, y se pueden marcar como leidas. La barra de navegacion avisa cuando hay notificaciones o mensajes sin leer.
- **Colecciones y favoritos:** colecciones personales y privadas con varias publicaciones; no se guarda la misma publicacion dos veces en una coleccion. Los favoritos son una coleccion personal llamada "Favoritos".
- **Mensajeria privada** entre usuarios.

## Reglas de negocio

**Moderacion**

- Una imagen puede ser denunciada una vez por usuario, con motivo y descripcion.
- Con una sola denuncia sobre cualquiera de sus imagenes, la publicacion deja de poder ser editada por su autor.
- Con mas de 3 denuncias de usuarios distintos sobre una imagen, la publicacion pasa a "pendiente de revision" y entra en la lista del validador.
- El validador puede bajar la publicacion o desestimar las denuncias. Al desestimar, las denuncias se eliminan y la publicacion vuelve a estar activa y editable.
- Cuando un usuario acumula 3 publicaciones bajadas, su cuenta pasa a inactiva y su sesion se cierra.
- Una publicacion bajada o pendiente solo la ven su autor y los usuarios con rol validador o admin.

**Ranking de la pagina de inicio**

Una imagen es "destacada" si tiene al menos 3 valoraciones y un promedio de 4 o mas. La home muestra 12 imagenes: hasta 8 destacadas (ordenadas por promedio y, a igual promedio, por cantidad de votos) y al menos 4 que no son destacadas (las mas recientes), para que imagenes nuevas o con pocos votos tambien tengan lugar. Las dos listas se intercalan, dos destacadas por cada otra. Si a un grupo le sobran lugares, los toma el otro. Los valores estan definidos como constantes al principio de `controller/home.js`.

## Rutas principales

Las rutas marcadas con (sesion) requieren iniciar sesion.

| Metodo    | Ruta                                                         | Descripcion                                                                       |
| --------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| GET       | `/`                                                          | Home con las imagenes destacadas y recientes                                      |
| GET       | `/buscar`                                                    | Buscador (parametros: `titulo`, `autor`, `etiqueta`, `licencia`, `valoracionMin`) |
| GET       | `/uploads/:archivo`                                          | Entrega de imagenes aplicando licencia, estado y marca de agua                    |
| GET, POST | `/auth/registro`                                             | Registro de usuarios                                                              |
| GET, POST | `/auth/login`                                                | Inicio de sesion                                                                  |
| POST      | `/auth/logout`                                               | Cierre de sesion                                                                  |
| GET, POST | `/publicaciones/nueva`                                       | Crear publicacion (sesion)                                                        |
| GET       | `/publicaciones/:id`                                         | Detalle de una publicacion                                                        |
| GET, POST | `/publicaciones/:id/editar`                                  | Editar publicacion, solo el autor y si no tiene denuncias (sesion)                |
| POST      | `/publicaciones/:id/imagenes/:imagenId/comentarios`          | Comentar una imagen (sesion)                                                      |
| POST      | `/publicaciones/:id/imagenes/:imagenId/comentarios/alternar` | Cerrar o abrir comentarios, solo el autor (sesion)                                |
| POST      | `/publicaciones/:id/imagenes/:imagenId/valorar`              | Valorar una imagen (sesion)                                                       |
| POST      | `/publicaciones/:id/imagenes/:imagenId/me-interesa`          | Marcar o quitar "me interesa" (sesion)                                            |
| POST      | `/publicaciones/:id/imagenes/:imagenId/denunciar`            | Denunciar una imagen (sesion)                                                     |
| POST      | `/publicaciones/:id/comentarios/:comentarioId/denunciar`     | Denunciar un comentario (sesion)                                                  |
| POST      | `/publicaciones/:id/comentarios/:comentarioId/borrar`        | Borrar un comentario, solo el autor de la publicacion (sesion)                    |
| GET       | `/publicaciones/:id/denuncias-comentarios`                   | Denuncias de comentarios, solo el autor (sesion)                                  |
| GET       | `/perfil` y `/perfil/:nombreUsuario`                         | Perfil propio y de otros usuarios                                                 |
| POST      | `/usuarios/:usuarioId/seguir`                                | Seguir o dejar de seguir (sesion)                                                 |
| GET       | `/siguiendo`                                                 | Publicaciones de usuarios seguidos (sesion)                                       |
| GET       | `/notificaciones`                                            | Lista de notificaciones (sesion)                                                  |
| POST      | `/notificaciones/:id/leida`                                  | Marcar una notificacion como leida (sesion)                                       |
| POST      | `/notificaciones/leer-todas`                                 | Marcar todas como leidas (sesion)                                                 |
| GET, POST | `/colecciones`                                               | Listar y crear colecciones (sesion)                                               |
| GET       | `/colecciones/:id`                                           | Ver una coleccion propia (sesion)                                                 |
| POST      | `/colecciones/favoritos/:publicacionId`                      | Guardar o quitar de favoritos (sesion)                                            |
| POST      | `/colecciones/:coleccionId/publicaciones/:publicacionId`     | Agregar una publicacion a una coleccion (sesion)                                  |
| GET       | `/mensajes`                                                  | Conversaciones (sesion)                                                           |
| GET, POST | `/mensajes/:usuarioId`                                       | Chat con un usuario y envio de mensajes (sesion)                                  |
| GET       | `/validador`                                                 | Publicaciones pendientes de revision (rol validador o admin)                      |
| POST      | `/validador/:id/bajar`                                       | Bajar una publicacion (rol validador o admin)                                     |
| POST      | `/validador/:id/desestimar`                                  | Desestimar las denuncias (rol validador o admin)                                  |

## Estructura del proyecto

```
app.js              Punto de entrada: middlewares, sesion, manejo de errores
routes/             Definicion de rutas por modulo
controller/         Logica de cada ruta
models/             Modelos Sequelize, asociaciones y restricciones CHECK
middleware/         Autenticacion, roles, subida de archivos, validaciones, avisos
helpers/            Marca de agua, notificaciones, visibilidad, favoritos, edicion
views/              Plantillas PUG
public/             Archivos estaticos (CSS)
seeders/            Datos de ejemplo e imagenes de ejemplo
scripts/dbInit.js   Inicializacion de la base (npm run db:init)
diagramas/          Diagrama de la base, esquema SQL de diseno y copia de seguridad
```

## Base de datos

La base se crea con Sequelize (`npm run db:init`) a partir de los modelos de `models/`. Tiene 15 tablas, con claves primarias, claves foraneas con `ON DELETE` definido, indices en las claves foraneas y en los campos de busqueda, y restricciones: `NOT NULL`, `UNIQUE`, valores por defecto, tipos `ENUM` y reglas `CHECK` (valoracion entre 1 y 5, no seguirse a si mismo, no enviarse mensajes a si mismo y marca de agua obligatoria en imagenes con copyright). Las tablas de cruce (etiquetas, valoraciones, denuncias, seguidores, "me interesa" y colecciones) usan clave primaria compuesta, lo que impide los duplicados.

## Problemas encontrados y soluciones

- **bcrypt fallaba al desplegar:** el modulo nativo debia compilarse en el servidor y no lo lograba. Se cambio a `bcryptjs`, escrito en JavaScript puro y con el mismo formato de hash.
- **Identificadores BIGINT llegaban como texto:** JavaScript los recibia como cadenas y las comparaciones estrictas de id fallaban. Se usaron claves `INTEGER`.
- **Cambio de comentarios por publicacion a comentarios por imagen:** la version 2 del enunciado lo exige. `sync()` no modifica tablas ya creadas, por lo que una base anterior hace fallar `db:init` con `column "imagen_id" does not exist`. Solucion: recrear la base vacia.
- **Foto de ejemplo con formato falso:** `seed-03.jpg` era un archivo AVIF con extension `.jpg`. El seeder verifica el formato real con `sharp` y lo rechazo. Se reemplazo por una imagen JPEG y el seeder revisa todas las fotos antes de cargar datos.

### Diferencias con el diagrama de diseno

Los archivos `diagramas/fotaza.dbml` y `diagramas/schema.sql` son el diseno de la etapa inicial. La base real la generan los modelos y difiere en lo siguiente:

- **Comentarios por imagen:** la version 2 del enunciado exige comentarios y cierre de comentarios por imagen. Por eso `comentarios` referencia a `imagenes` (`imagen_id`) y el campo `comentarios_abiertos` esta en `imagenes`, no en `publicaciones`.
- **Tipos:** claves como `INTEGER` en lugar de `BIGINT` (BIGINT llega como texto a JavaScript y rompe las comparaciones de identificadores) y `VARCHAR(n)` en lugar de `TEXT`.
- **Estados y motivos:** `ENUM` en lugar de `TEXT` con `CHECK`.
- **Borrado logico:** usuarios, publicaciones, imagenes, comentarios y colecciones tienen una columna `deletedAt` adicional.
- **Colecciones:** tienen columnas de fecha adicionales.
- **Favoritos:** se guardan como una coleccion llamada "Favoritos", sin tabla propia.
- **Fechas:** el valor por defecto lo asigna Sequelize y no la base; un `INSERT` manual debe indicar la fecha.

## Limitaciones conocidas

- La marca de agua de un GIF animado usa solo el primer cuadro.
- Una denuncia que llegue en el mismo instante exacto en que el autor guarda una edicion podria no verse; la ventana es minima.
