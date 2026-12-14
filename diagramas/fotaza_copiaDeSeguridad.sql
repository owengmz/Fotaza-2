--
-- PostgreSQL database dump
-- copia de seguridad de fotaza con datos de prueba




SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

ALTER TABLE IF EXISTS ONLY public.valoraciones DROP CONSTRAINT IF EXISTS valoraciones_usuario_id_fkey;
ALTER TABLE IF EXISTS ONLY public.valoraciones DROP CONSTRAINT IF EXISTS valoraciones_imagen_id_fkey;
ALTER TABLE IF EXISTS ONLY public.publicaciones DROP CONSTRAINT IF EXISTS publicaciones_usuario_id_fkey;
ALTER TABLE IF EXISTS ONLY public.publicaciones_etiquetas DROP CONSTRAINT IF EXISTS publicaciones_etiquetas_publicacion_id_fkey;
ALTER TABLE IF EXISTS ONLY public.publicaciones_etiquetas DROP CONSTRAINT IF EXISTS publicaciones_etiquetas_etiqueta_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notificaciones DROP CONSTRAINT IF EXISTS notificaciones_usuario_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notificaciones DROP CONSTRAINT IF EXISTS notificaciones_publicacion_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notificaciones DROP CONSTRAINT IF EXISTS notificaciones_imagen_id_fkey;
ALTER TABLE IF EXISTS ONLY public.notificaciones DROP CONSTRAINT IF EXISTS notificaciones_generador_id_fkey;
ALTER TABLE IF EXISTS ONLY public.mensajes DROP CONSTRAINT IF EXISTS mensajes_remitente_id_fkey;
ALTER TABLE IF EXISTS ONLY public.mensajes DROP CONSTRAINT IF EXISTS mensajes_imagen_id_fkey;
ALTER TABLE IF EXISTS ONLY public.mensajes DROP CONSTRAINT IF EXISTS mensajes_destinatario_id_fkey;
ALTER TABLE IF EXISTS ONLY public.me_interesa DROP CONSTRAINT IF EXISTS me_interesa_usuario_id_fkey;
ALTER TABLE IF EXISTS ONLY public.me_interesa DROP CONSTRAINT IF EXISTS me_interesa_imagen_id_fkey;
ALTER TABLE IF EXISTS ONLY public.imagenes DROP CONSTRAINT IF EXISTS imagenes_publicacion_id_fkey;
ALTER TABLE IF EXISTS ONLY public.followers DROP CONSTRAINT IF EXISTS followers_usuario_seguidor_id_fkey;
ALTER TABLE IF EXISTS ONLY public.followers DROP CONSTRAINT IF EXISTS followers_usuario_seguido_id_fkey;
ALTER TABLE IF EXISTS ONLY public.denuncias_imagen DROP CONSTRAINT IF EXISTS denuncias_imagen_usuario_id_fkey;
ALTER TABLE IF EXISTS ONLY public.denuncias_imagen DROP CONSTRAINT IF EXISTS denuncias_imagen_imagen_id_fkey;
ALTER TABLE IF EXISTS ONLY public.denuncias_comentario DROP CONSTRAINT IF EXISTS denuncias_comentario_usuario_id_fkey;
ALTER TABLE IF EXISTS ONLY public.denuncias_comentario DROP CONSTRAINT IF EXISTS denuncias_comentario_comentario_id_fkey;
ALTER TABLE IF EXISTS ONLY public.comentarios DROP CONSTRAINT IF EXISTS comentarios_usuario_id_fkey;
ALTER TABLE IF EXISTS ONLY public.comentarios DROP CONSTRAINT IF EXISTS comentarios_imagen_id_fkey;
ALTER TABLE IF EXISTS ONLY public.colecciones DROP CONSTRAINT IF EXISTS colecciones_usuario_id_fkey;
ALTER TABLE IF EXISTS ONLY public.colecciones_publicaciones DROP CONSTRAINT IF EXISTS colecciones_publicaciones_publicacion_id_fkey;
ALTER TABLE IF EXISTS ONLY public.colecciones_publicaciones DROP CONSTRAINT IF EXISTS colecciones_publicaciones_coleccion_id_fkey;
DROP INDEX IF EXISTS public.valoraciones_imagen_id;
DROP INDEX IF EXISTS public.publicaciones_usuario_id;
DROP INDEX IF EXISTS public.publicaciones_etiquetas_etiqueta_id;
DROP INDEX IF EXISTS public.publicaciones_estado;
DROP INDEX IF EXISTS public.notificaciones_usuario_id_leida;
DROP INDEX IF EXISTS public.notificaciones_usuario_id;
DROP INDEX IF EXISTS public.mensajes_remitente_id;
DROP INDEX IF EXISTS public.mensajes_destinatario_id;
DROP INDEX IF EXISTS public.me_interesa_imagen_id;
DROP INDEX IF EXISTS public.imagenes_publicacion_id;
DROP INDEX IF EXISTS public.followers_usuario_seguido_id;
DROP INDEX IF EXISTS public.denuncias_imagen_imagen_id;
DROP INDEX IF EXISTS public.denuncias_comentario_comentario_id;
DROP INDEX IF EXISTS public.comentarios_usuario_id;
DROP INDEX IF EXISTS public.comentarios_imagen_id;
DROP INDEX IF EXISTS public.colecciones_usuario_id;
DROP INDEX IF EXISTS public.colecciones_publicaciones_publicacion_id;
ALTER TABLE IF EXISTS ONLY public.valoraciones DROP CONSTRAINT IF EXISTS valoraciones_pkey;
ALTER TABLE IF EXISTS ONLY public.usuarios DROP CONSTRAINT IF EXISTS usuarios_pkey;
ALTER TABLE IF EXISTS ONLY public.usuarios DROP CONSTRAINT IF EXISTS usuarios_nombre_usuario_key;
ALTER TABLE IF EXISTS ONLY public.usuarios DROP CONSTRAINT IF EXISTS usuarios_email_key;
ALTER TABLE IF EXISTS ONLY public.publicaciones DROP CONSTRAINT IF EXISTS publicaciones_pkey;
ALTER TABLE IF EXISTS ONLY public.publicaciones_etiquetas DROP CONSTRAINT IF EXISTS publicaciones_etiquetas_pkey;
ALTER TABLE IF EXISTS ONLY public.notificaciones DROP CONSTRAINT IF EXISTS notificaciones_pkey;
ALTER TABLE IF EXISTS ONLY public.mensajes DROP CONSTRAINT IF EXISTS mensajes_pkey;
ALTER TABLE IF EXISTS ONLY public.me_interesa DROP CONSTRAINT IF EXISTS me_interesa_pkey;
ALTER TABLE IF EXISTS ONLY public.imagenes DROP CONSTRAINT IF EXISTS imagenes_pkey;
ALTER TABLE IF EXISTS ONLY public.followers DROP CONSTRAINT IF EXISTS followers_pkey;
ALTER TABLE IF EXISTS ONLY public.etiquetas DROP CONSTRAINT IF EXISTS etiquetas_pkey;
ALTER TABLE IF EXISTS ONLY public.etiquetas DROP CONSTRAINT IF EXISTS etiquetas_nombre_key;
ALTER TABLE IF EXISTS ONLY public.denuncias_imagen DROP CONSTRAINT IF EXISTS denuncias_imagen_pkey;
ALTER TABLE IF EXISTS ONLY public.denuncias_comentario DROP CONSTRAINT IF EXISTS denuncias_comentario_pkey;
ALTER TABLE IF EXISTS ONLY public.comentarios DROP CONSTRAINT IF EXISTS comentarios_pkey;
ALTER TABLE IF EXISTS ONLY public.colecciones_publicaciones DROP CONSTRAINT IF EXISTS colecciones_publicaciones_pkey;
ALTER TABLE IF EXISTS ONLY public.colecciones DROP CONSTRAINT IF EXISTS colecciones_pkey;
ALTER TABLE IF EXISTS public.usuarios ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.publicaciones ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.notificaciones ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.mensajes ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.imagenes ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.etiquetas ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.comentarios ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.colecciones ALTER COLUMN id DROP DEFAULT;
DROP TABLE IF EXISTS public.valoraciones;
DROP SEQUENCE IF EXISTS public.usuarios_id_seq;
DROP TABLE IF EXISTS public.usuarios;
DROP SEQUENCE IF EXISTS public.publicaciones_id_seq;
DROP TABLE IF EXISTS public.publicaciones_etiquetas;
DROP TABLE IF EXISTS public.publicaciones;
DROP SEQUENCE IF EXISTS public.notificaciones_id_seq;
DROP TABLE IF EXISTS public.notificaciones;
DROP SEQUENCE IF EXISTS public.mensajes_id_seq;
DROP TABLE IF EXISTS public.mensajes;
DROP TABLE IF EXISTS public.me_interesa;
DROP SEQUENCE IF EXISTS public.imagenes_id_seq;
DROP TABLE IF EXISTS public.imagenes;
DROP TABLE IF EXISTS public.followers;
DROP SEQUENCE IF EXISTS public.etiquetas_id_seq;
DROP TABLE IF EXISTS public.etiquetas;
DROP TABLE IF EXISTS public.denuncias_imagen;
DROP TABLE IF EXISTS public.denuncias_comentario;
DROP SEQUENCE IF EXISTS public.comentarios_id_seq;
DROP TABLE IF EXISTS public.comentarios;
DROP TABLE IF EXISTS public.colecciones_publicaciones;
DROP SEQUENCE IF EXISTS public.colecciones_id_seq;
DROP TABLE IF EXISTS public.colecciones;
DROP TYPE IF EXISTS public.enum_usuarios_rol;
DROP TYPE IF EXISTS public.enum_usuarios_estado;
DROP TYPE IF EXISTS public.enum_publicaciones_estado;
DROP TYPE IF EXISTS public.enum_notificaciones_tipo;
DROP TYPE IF EXISTS public.enum_imagenes_licencia;
DROP TYPE IF EXISTS public.enum_denuncias_imagen_motivo;
DROP TYPE IF EXISTS public.enum_denuncias_comentario_motivo;
--
-- Name: enum_denuncias_comentario_motivo; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_denuncias_comentario_motivo AS ENUM (
    'contenido_inapropiado',
    'copyright',
    'spam',
    'otro'
);


--
-- Name: enum_denuncias_imagen_motivo; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_denuncias_imagen_motivo AS ENUM (
    'contenido_inapropiado',
    'copyright',
    'spam',
    'otro'
);


--
-- Name: enum_imagenes_licencia; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_imagenes_licencia AS ENUM (
    'con_copyright',
    'sin_copyright'
);


--
-- Name: enum_notificaciones_tipo; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_notificaciones_tipo AS ENUM (
    'nuevo_comentario',
    'nueva_valoracion',
    'me_interesa',
    'nuevo_seguidor'
);


--
-- Name: enum_publicaciones_estado; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_publicaciones_estado AS ENUM (
    'activa',
    'bajada',
    'pendiente_revision'
);


--
-- Name: enum_usuarios_estado; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_usuarios_estado AS ENUM (
    'activo',
    'inactivo'
);


--
-- Name: enum_usuarios_rol; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_usuarios_rol AS ENUM (
    'usuario',
    'validador',
    'admin'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: colecciones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.colecciones (
    id integer NOT NULL,
    nombre character varying(100) NOT NULL,
    usuario_id integer NOT NULL,
    "createdAt" timestamp with time zone NOT NULL,
    "updatedAt" timestamp with time zone NOT NULL,
    "deletedAt" timestamp with time zone
);


--
-- Name: colecciones_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.colecciones_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: colecciones_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.colecciones_id_seq OWNED BY public.colecciones.id;


--
-- Name: colecciones_publicaciones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.colecciones_publicaciones (
    coleccion_id integer NOT NULL,
    publicacion_id integer NOT NULL
);


--
-- Name: comentarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.comentarios (
    id integer NOT NULL,
    contenido text NOT NULL,
    imagen_id integer NOT NULL,
    usuario_id integer NOT NULL,
    fecha_creacion timestamp with time zone NOT NULL,
    "deletedAt" timestamp with time zone
);


--
-- Name: comentarios_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.comentarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: comentarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.comentarios_id_seq OWNED BY public.comentarios.id;


--
-- Name: denuncias_comentario; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.denuncias_comentario (
    usuario_id integer NOT NULL,
    comentario_id integer NOT NULL,
    motivo public.enum_denuncias_comentario_motivo NOT NULL,
    descripcion text NOT NULL,
    fecha timestamp with time zone NOT NULL
);


--
-- Name: denuncias_imagen; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.denuncias_imagen (
    usuario_id integer NOT NULL,
    imagen_id integer NOT NULL,
    motivo public.enum_denuncias_imagen_motivo NOT NULL,
    descripcion text NOT NULL,
    fecha timestamp with time zone NOT NULL
);


--
-- Name: etiquetas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.etiquetas (
    id integer NOT NULL,
    nombre character varying(50) NOT NULL
);


--
-- Name: etiquetas_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.etiquetas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: etiquetas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.etiquetas_id_seq OWNED BY public.etiquetas.id;


--
-- Name: followers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.followers (
    usuario_seguidor_id integer NOT NULL,
    usuario_seguido_id integer NOT NULL,
    fecha timestamp with time zone NOT NULL,
    CONSTRAINT followers_no_se_sigue_a_si_mismo CHECK ((usuario_seguidor_id <> usuario_seguido_id))
);


--
-- Name: imagenes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.imagenes (
    id integer NOT NULL,
    url character varying(500) NOT NULL,
    licencia public.enum_imagenes_licencia NOT NULL,
    texto_marca_agua character varying(100),
    publicacion_id integer NOT NULL,
    comentarios_abiertos boolean DEFAULT true NOT NULL,
    fecha_creacion timestamp with time zone NOT NULL,
    "deletedAt" timestamp with time zone,
    CONSTRAINT imagenes_copyright_requiere_marca_de_agua CHECK (((licencia <> 'con_copyright'::public.enum_imagenes_licencia) OR ((texto_marca_agua IS NOT NULL) AND (length(TRIM(BOTH FROM texto_marca_agua)) > 0))))
);


--
-- Name: imagenes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.imagenes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: imagenes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.imagenes_id_seq OWNED BY public.imagenes.id;


--
-- Name: me_interesa; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.me_interesa (
    usuario_id integer NOT NULL,
    imagen_id integer NOT NULL,
    fecha timestamp with time zone NOT NULL
);


--
-- Name: mensajes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.mensajes (
    id integer NOT NULL,
    remitente_id integer NOT NULL,
    destinatario_id integer NOT NULL,
    contenido text NOT NULL,
    leido boolean DEFAULT false NOT NULL,
    imagen_id integer,
    fecha timestamp with time zone NOT NULL,
    CONSTRAINT mensajes_no_a_uno_mismo CHECK ((remitente_id <> destinatario_id))
);


--
-- Name: mensajes_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.mensajes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: mensajes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.mensajes_id_seq OWNED BY public.mensajes.id;


--
-- Name: notificaciones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notificaciones (
    id integer NOT NULL,
    tipo public.enum_notificaciones_tipo NOT NULL,
    usuario_id integer NOT NULL,
    generador_id integer NOT NULL,
    publicacion_id integer,
    imagen_id integer,
    leida boolean DEFAULT false NOT NULL,
    fecha timestamp with time zone NOT NULL
);


--
-- Name: notificaciones_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.notificaciones_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: notificaciones_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.notificaciones_id_seq OWNED BY public.notificaciones.id;


--
-- Name: publicaciones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.publicaciones (
    id integer NOT NULL,
    titulo character varying(150) NOT NULL,
    descripcion text,
    usuario_id integer NOT NULL,
    estado public.enum_publicaciones_estado DEFAULT 'activa'::public.enum_publicaciones_estado NOT NULL,
    fecha_creacion timestamp with time zone NOT NULL,
    "deletedAt" timestamp with time zone
);


--
-- Name: publicaciones_etiquetas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.publicaciones_etiquetas (
    publicacion_id integer NOT NULL,
    etiqueta_id integer NOT NULL
);


--
-- Name: publicaciones_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.publicaciones_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: publicaciones_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.publicaciones_id_seq OWNED BY public.publicaciones.id;


--
-- Name: usuarios; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.usuarios (
    id integer NOT NULL,
    nombre character varying(50) NOT NULL,
    apellido character varying(50) NOT NULL,
    email character varying(255) NOT NULL,
    password character varying(255) NOT NULL,
    nombre_usuario character varying(30) NOT NULL,
    avatar character varying(500),
    bio text,
    rol public.enum_usuarios_rol DEFAULT 'usuario'::public.enum_usuarios_rol NOT NULL,
    estado public.enum_usuarios_estado DEFAULT 'activo'::public.enum_usuarios_estado NOT NULL,
    fecha_creacion timestamp with time zone NOT NULL,
    "deletedAt" timestamp with time zone
);


--
-- Name: usuarios_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.usuarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: usuarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.usuarios_id_seq OWNED BY public.usuarios.id;


--
-- Name: valoraciones; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.valoraciones (
    usuario_id integer NOT NULL,
    imagen_id integer NOT NULL,
    valor integer NOT NULL,
    fecha timestamp with time zone NOT NULL,
    CONSTRAINT valoraciones_valor_entre_1_y_5 CHECK (((valor >= 1) AND (valor <= 5)))
);


--
-- Name: colecciones id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.colecciones ALTER COLUMN id SET DEFAULT nextval('public.colecciones_id_seq'::regclass);


--
-- Name: comentarios id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comentarios ALTER COLUMN id SET DEFAULT nextval('public.comentarios_id_seq'::regclass);


--
-- Name: etiquetas id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.etiquetas ALTER COLUMN id SET DEFAULT nextval('public.etiquetas_id_seq'::regclass);


--
-- Name: imagenes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.imagenes ALTER COLUMN id SET DEFAULT nextval('public.imagenes_id_seq'::regclass);


--
-- Name: mensajes id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mensajes ALTER COLUMN id SET DEFAULT nextval('public.mensajes_id_seq'::regclass);


--
-- Name: notificaciones id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notificaciones ALTER COLUMN id SET DEFAULT nextval('public.notificaciones_id_seq'::regclass);


--
-- Name: publicaciones id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.publicaciones ALTER COLUMN id SET DEFAULT nextval('public.publicaciones_id_seq'::regclass);


--
-- Name: usuarios id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios ALTER COLUMN id SET DEFAULT nextval('public.usuarios_id_seq'::regclass);


--
-- Data for Name: colecciones; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.colecciones (id, nombre, usuario_id, "createdAt", "updatedAt", "deletedAt") FROM stdin;
1	Inspiracion	3	2026-12-14 16:00:28.534-03	2026-12-14 16:00:28.534-03	\N
2	Favoritos	3	2026-12-14 16:00:28.544-03	2026-12-14 16:00:28.544-03	\N
\.


--
-- Data for Name: colecciones_publicaciones; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.colecciones_publicaciones (coleccion_id, publicacion_id) FROM stdin;
1	1
1	5
1	6
2	3
\.


--
-- Data for Name: comentarios; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.comentarios (id, contenido, imagen_id, usuario_id, fecha_creacion, "deletedAt") FROM stdin;
1	Los colores estan increibles.	1	5	2026-12-14 16:00:28.482-03	\N
2	Que lugar es? Quiero ir.	1	6	2026-12-14 16:00:28.486-03	\N
3	Esta version tiene mas contraste, me gusta.	2	3	2026-12-14 16:00:28.488-03	\N
4	Muy buena composicion.	4	4	2026-12-14 16:00:28.49-03	\N
5	La neblina queda perfecta.	7	7	2026-12-14 16:00:28.493-03	\N
6	Comentario de ejemplo que sera denunciado.	10	7	2026-12-14 16:00:28.497-03	\N
\.


--
-- Data for Name: denuncias_comentario; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.denuncias_comentario (usuario_id, comentario_id, motivo, descripcion, fecha) FROM stdin;
5	6	spam	Comentario fuera de lugar	2026-12-14 16:00:28.557-03
\.


--
-- Data for Name: denuncias_imagen; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.denuncias_imagen (usuario_id, imagen_id, motivo, descripcion, fecha) FROM stdin;
4	13	contenido_inapropiado	Denuncia de ejemplo	2026-12-14 16:00:28.548-03
5	13	contenido_inapropiado	Denuncia de ejemplo	2026-12-14 16:00:28.55-03
6	13	contenido_inapropiado	Denuncia de ejemplo	2026-12-14 16:00:28.551-03
3	13	contenido_inapropiado	Denuncia de ejemplo	2026-12-14 16:00:28.553-03
5	14	copyright	Creo que esta foto no es suya	2026-12-14 16:00:28.554-03
\.


--
-- Data for Name: etiquetas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.etiquetas (id, nombre) FROM stdin;
1	atardecer
2	mar
3	paisaje
4	noche
5	luna
6	montana
7	primavera
8	desierto
9	viajes
10	lago
11	amanecer
12	violeta
13	bosque
14	naturaleza
15	cielo
16	prueba
17	invierno
\.


--
-- Data for Name: followers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.followers (usuario_seguidor_id, usuario_seguido_id, fecha) FROM stdin;
3	4	2026-12-14 16:00:28.516-03
3	5	2026-12-14 16:00:28.519-03
4	5	2026-12-14 16:00:28.522-03
5	4	2026-12-14 16:00:28.526-03
6	4	2026-12-14 16:00:28.529-03
7	6	2026-12-14 16:00:28.532-03
\.


--
-- Data for Name: imagenes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.imagenes (id, url, licencia, texto_marca_agua, publicacion_id, comentarios_abiertos, fecha_creacion, "deletedAt") FROM stdin;
1	/uploads/seed-01.jpg	sin_copyright	\N	1	t	2026-12-02 16:00:28.223-03	\N
2	/uploads/seed-02.jpg	con_copyright	(c) Ana Lopez	1	t	2026-12-02 16:00:28.223-03	\N
3	/uploads/seed-03.jpg	con_copyright	(c) Ana Lopez	2	t	2026-12-03 16:00:28.251-03	\N
4	/uploads/seed-04.jpg	sin_copyright	\N	3	t	2026-12-04 16:00:28.27-03	\N
5	/uploads/seed-05.jpg	sin_copyright	\N	3	t	2026-12-04 16:00:28.27-03	\N
6	/uploads/seed-06.jpg	con_copyright	Bruno Diaz Fotografia	4	t	2026-12-05 16:00:28.29-03	\N
7	/uploads/seed-07.jpg	sin_copyright	\N	5	t	2026-12-06 16:00:28.306-03	\N
8	/uploads/seed-08.jpg	con_copyright	(c) Carla Ruiz	6	t	2026-12-07 16:00:28.32-03	\N
9	/uploads/seed-09.jpg	sin_copyright	\N	6	t	2026-12-07 16:00:28.32-03	\N
10	/uploads/seed-10.jpg	sin_copyright	\N	7	t	2026-12-08 16:00:28.334-03	\N
11	/uploads/seed-11.jpg	con_copyright	usuario_prueba	8	t	2026-12-09 16:00:28.345-03	\N
12	/uploads/seed-12.jpg	sin_copyright	\N	9	t	2026-12-10 16:00:28.357-03	\N
13	/uploads/seed-13.jpg	sin_copyright	\N	10	t	2026-12-11 16:00:28.367-03	\N
14	/uploads/seed-14.jpg	sin_copyright	\N	11	t	2026-12-12 16:00:28.375-03	\N
15	/uploads/seed-15.jpg	sin_copyright	\N	12	t	2026-12-13 16:00:28.386-03	\N
\.


--
-- Data for Name: me_interesa; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.me_interesa (usuario_id, imagen_id, fecha) FROM stdin;
5	2	2026-12-14 16:00:28.501-03
6	2	2026-12-14 16:00:28.506-03
3	3	2026-12-14 16:00:28.509-03
4	8	2026-12-14 16:00:28.512-03
\.


--
-- Data for Name: mensajes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.mensajes (id, remitente_id, destinatario_id, contenido, leido, imagen_id, fecha) FROM stdin;
1	5	4	Hola Ana, me interesa tu foto del atardecer. Como puedo contactarte?	f	2	2026-12-14 16:00:28.559-03
2	4	5	Hola Bruno! Escribime por aca nomas.	t	\N	2026-12-14 16:00:28.561-03
3	6	3	Hola! Vi tu foto del bosque, esta muy buena.	f	\N	2026-12-14 16:00:28.563-03
\.


--
-- Data for Name: notificaciones; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notificaciones (id, tipo, usuario_id, generador_id, publicacion_id, imagen_id, leida, fecha) FROM stdin;
1	nueva_valoracion	4	5	1	1	f	2026-12-14 16:00:28.424-03
2	nueva_valoracion	4	6	1	1	f	2026-12-14 16:00:28.427-03
3	nueva_valoracion	4	3	1	1	f	2026-12-14 16:00:28.43-03
4	nueva_valoracion	4	7	1	1	f	2026-12-14 16:00:28.433-03
5	nueva_valoracion	5	4	3	4	f	2026-12-14 16:00:28.436-03
6	nueva_valoracion	5	6	3	4	f	2026-12-14 16:00:28.438-03
7	nueva_valoracion	5	3	3	4	f	2026-12-14 16:00:28.441-03
8	nueva_valoracion	6	4	5	7	f	2026-12-14 16:00:28.445-03
9	nueva_valoracion	6	5	5	7	f	2026-12-14 16:00:28.447-03
10	nueva_valoracion	6	7	5	7	f	2026-12-14 16:00:28.451-03
11	nueva_valoracion	6	3	5	7	f	2026-12-14 16:00:28.455-03
12	nueva_valoracion	4	5	2	3	f	2026-12-14 16:00:28.458-03
13	nueva_valoracion	4	6	2	3	f	2026-12-14 16:00:28.462-03
14	nueva_valoracion	3	4	7	10	f	2026-12-14 16:00:28.465-03
15	nueva_valoracion	3	5	7	10	f	2026-12-14 16:00:28.467-03
16	nueva_valoracion	3	6	7	10	f	2026-12-14 16:00:28.47-03
17	nueva_valoracion	6	4	6	8	f	2026-12-14 16:00:28.473-03
18	nueva_valoracion	6	5	6	8	f	2026-12-14 16:00:28.476-03
19	nueva_valoracion	3	4	8	11	f	2026-12-14 16:00:28.48-03
20	nuevo_comentario	4	5	1	1	f	2026-12-14 16:00:28.484-03
21	nuevo_comentario	4	6	1	1	f	2026-12-14 16:00:28.487-03
22	nuevo_comentario	4	3	1	2	f	2026-12-14 16:00:28.489-03
23	nuevo_comentario	5	4	3	4	f	2026-12-14 16:00:28.491-03
24	nuevo_comentario	6	7	5	7	f	2026-12-14 16:00:28.496-03
25	nuevo_comentario	3	7	7	10	f	2026-12-14 16:00:28.5-03
26	me_interesa	4	5	1	2	f	2026-12-14 16:00:28.503-03
27	me_interesa	4	6	1	2	f	2026-12-14 16:00:28.507-03
28	me_interesa	4	3	2	3	f	2026-12-14 16:00:28.51-03
29	me_interesa	6	4	6	8	f	2026-12-14 16:00:28.514-03
30	nuevo_seguidor	4	3	\N	\N	f	2026-12-14 16:00:28.518-03
31	nuevo_seguidor	5	3	\N	\N	f	2026-12-14 16:00:28.521-03
32	nuevo_seguidor	5	4	\N	\N	f	2026-12-14 16:00:28.523-03
33	nuevo_seguidor	4	5	\N	\N	f	2026-12-14 16:00:28.527-03
34	nuevo_seguidor	4	6	\N	\N	f	2026-12-14 16:00:28.531-03
35	nuevo_seguidor	6	7	\N	\N	f	2026-12-14 16:00:28.533-03
\.


--
-- Data for Name: publicaciones; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.publicaciones (id, titulo, descripcion, usuario_id, estado, fecha_creacion, "deletedAt") FROM stdin;
1	Atardecer en la costa	Una tarde de verano frente al mar.	4	activa	2026-12-02 16:00:28.223-03	\N
2	Noche de luna	Cielo despejado en la sierra.	4	activa	2026-12-03 16:00:28.251-03	\N
3	Sierras en primavera	Primeras flores en el camino.	5	activa	2026-12-04 16:00:28.27-03	\N
4	Desierto al mediodia	Calor y silencio.	5	activa	2026-12-05 16:00:28.29-03	\N
5	Lago al amanecer	Neblina sobre el agua.	6	activa	2026-12-06 16:00:28.306-03	\N
6	Hora violeta	El cielo cambia de color en minutos.	6	activa	2026-12-07 16:00:28.32-03	\N
7	Bosque verde	Caminata de domingo.	3	activa	2026-12-08 16:00:28.334-03	\N
8	Cielo rosado	Despues de la tormenta.	3	activa	2026-12-09 16:00:28.345-03	\N
9	Costa al anochecer	Probando el modo nocturno de la camara.	7	activa	2026-12-10 16:00:28.357-03	\N
10	Foto polemica	Publicacion de ejemplo con denuncias.	7	pendiente_revision	2026-12-11 16:00:28.367-03	\N
11	Montanas nevadas	Invierno en la cordillera.	6	activa	2026-12-12 16:00:28.375-03	\N
12	Publicacion bajada	Ejemplo de publicacion dada de baja.	7	bajada	2026-12-13 16:00:28.386-03	\N
\.


--
-- Data for Name: publicaciones_etiquetas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.publicaciones_etiquetas (publicacion_id, etiqueta_id) FROM stdin;
1	1
1	2
1	3
2	4
2	5
2	3
3	6
3	7
3	3
4	8
4	9
5	10
5	11
5	3
6	1
6	10
6	12
7	13
7	14
8	1
8	15
9	2
9	4
10	16
11	6
11	17
12	16
\.


--
-- Data for Name: usuarios; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.usuarios (id, nombre, apellido, email, password, nombre_usuario, avatar, bio, rol, estado, fecha_creacion, "deletedAt") FROM stdin;
1	Admin	Fotaza	admin@fotaza.com	$2b$12$DlFHc5XgrtYnMmOEdodbve5dIMRB1/Ss3Jm7mIEFYaLCSI/.ahnZ6	admin_fotaza	\N	Administrador de la plataforma.	admin	activo	2026-12-14 16:00:28.189-03	\N
2	Validador	Fotaza	validador@fotaza.com	$2b$12$DlFHc5XgrtYnMmOEdodbve5dIMRB1/Ss3Jm7mIEFYaLCSI/.ahnZ6	validador_fotaza	\N	Reviso las publicaciones denunciadas.	validador	activo	2026-12-14 16:00:28.199-03	\N
3	Usuario	Prueba	usuario@fotaza.com	$2b$12$DlFHc5XgrtYnMmOEdodbve5dIMRB1/Ss3Jm7mIEFYaLCSI/.ahnZ6	usuario_prueba	\N	Cuenta de prueba para recorrer la aplicacion.	usuario	activo	2026-12-14 16:00:28.204-03	\N
4	Ana	Lopez	ana@fotaza.com	$2b$12$DlFHc5XgrtYnMmOEdodbve5dIMRB1/Ss3Jm7mIEFYaLCSI/.ahnZ6	ana_lopez	\N	Fotografia de paisajes y atardeceres.	usuario	activo	2026-12-14 16:00:28.208-03	\N
5	Bruno	Diaz	bruno@fotaza.com	$2b$12$DlFHc5XgrtYnMmOEdodbve5dIMRB1/Ss3Jm7mIEFYaLCSI/.ahnZ6	bruno_diaz	\N	Montana, naturaleza y viajes.	usuario	activo	2026-12-14 16:00:28.211-03	\N
6	Carla	Ruiz	carla@fotaza.com	$2b$12$DlFHc5XgrtYnMmOEdodbve5dIMRB1/Ss3Jm7mIEFYaLCSI/.ahnZ6	carla_ruiz	\N	Me gusta la fotografia urbana y nocturna.	usuario	activo	2026-12-14 16:00:28.216-03	\N
7	Diego	Paz	diego@fotaza.com	$2b$12$DlFHc5XgrtYnMmOEdodbve5dIMRB1/Ss3Jm7mIEFYaLCSI/.ahnZ6	diego_paz	\N	Aficionado. Subo lo que me sale.	usuario	activo	2026-12-14 16:00:28.219-03	\N
\.


--
-- Data for Name: valoraciones; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.valoraciones (usuario_id, imagen_id, valor, fecha) FROM stdin;
5	1	5	2026-12-14 16:00:28.392-03
6	1	5	2026-12-14 16:00:28.394-03
3	1	4	2026-12-14 16:00:28.395-03
7	1	5	2026-12-14 16:00:28.397-03
4	4	5	2026-12-14 16:00:28.398-03
6	4	4	2026-12-14 16:00:28.4-03
3	4	5	2026-12-14 16:00:28.402-03
4	7	4	2026-12-14 16:00:28.404-03
5	7	5	2026-12-14 16:00:28.405-03
7	7	4	2026-12-14 16:00:28.406-03
3	7	5	2026-12-14 16:00:28.407-03
5	3	3	2026-12-14 16:00:28.409-03
6	3	4	2026-12-14 16:00:28.41-03
4	10	2	2026-12-14 16:00:28.411-03
5	10	3	2026-12-14 16:00:28.412-03
6	10	3	2026-12-14 16:00:28.414-03
4	8	5	2026-12-14 16:00:28.415-03
5	8	4	2026-12-14 16:00:28.416-03
4	11	4	2026-12-14 16:00:28.417-03
\.


--
-- Name: colecciones_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.colecciones_id_seq', 2, true);


--
-- Name: comentarios_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.comentarios_id_seq', 6, true);


--
-- Name: etiquetas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.etiquetas_id_seq', 17, true);


--
-- Name: imagenes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.imagenes_id_seq', 15, true);


--
-- Name: mensajes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.mensajes_id_seq', 3, true);


--
-- Name: notificaciones_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.notificaciones_id_seq', 35, true);


--
-- Name: publicaciones_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.publicaciones_id_seq', 12, true);


--
-- Name: usuarios_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.usuarios_id_seq', 7, true);


--
-- Name: colecciones colecciones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.colecciones
    ADD CONSTRAINT colecciones_pkey PRIMARY KEY (id);


--
-- Name: colecciones_publicaciones colecciones_publicaciones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.colecciones_publicaciones
    ADD CONSTRAINT colecciones_publicaciones_pkey PRIMARY KEY (coleccion_id, publicacion_id);


--
-- Name: comentarios comentarios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comentarios
    ADD CONSTRAINT comentarios_pkey PRIMARY KEY (id);


--
-- Name: denuncias_comentario denuncias_comentario_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.denuncias_comentario
    ADD CONSTRAINT denuncias_comentario_pkey PRIMARY KEY (usuario_id, comentario_id);


--
-- Name: denuncias_imagen denuncias_imagen_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.denuncias_imagen
    ADD CONSTRAINT denuncias_imagen_pkey PRIMARY KEY (usuario_id, imagen_id);


--
-- Name: etiquetas etiquetas_nombre_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.etiquetas
    ADD CONSTRAINT etiquetas_nombre_key UNIQUE (nombre);


--
-- Name: etiquetas etiquetas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.etiquetas
    ADD CONSTRAINT etiquetas_pkey PRIMARY KEY (id);


--
-- Name: followers followers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.followers
    ADD CONSTRAINT followers_pkey PRIMARY KEY (usuario_seguidor_id, usuario_seguido_id);


--
-- Name: imagenes imagenes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.imagenes
    ADD CONSTRAINT imagenes_pkey PRIMARY KEY (id);


--
-- Name: me_interesa me_interesa_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.me_interesa
    ADD CONSTRAINT me_interesa_pkey PRIMARY KEY (usuario_id, imagen_id);


--
-- Name: mensajes mensajes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mensajes
    ADD CONSTRAINT mensajes_pkey PRIMARY KEY (id);


--
-- Name: notificaciones notificaciones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notificaciones
    ADD CONSTRAINT notificaciones_pkey PRIMARY KEY (id);


--
-- Name: publicaciones_etiquetas publicaciones_etiquetas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.publicaciones_etiquetas
    ADD CONSTRAINT publicaciones_etiquetas_pkey PRIMARY KEY (publicacion_id, etiqueta_id);


--
-- Name: publicaciones publicaciones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.publicaciones
    ADD CONSTRAINT publicaciones_pkey PRIMARY KEY (id);


--
-- Name: usuarios usuarios_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_email_key UNIQUE (email);


--
-- Name: usuarios usuarios_nombre_usuario_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_nombre_usuario_key UNIQUE (nombre_usuario);


--
-- Name: usuarios usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.usuarios
    ADD CONSTRAINT usuarios_pkey PRIMARY KEY (id);


--
-- Name: valoraciones valoraciones_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.valoraciones
    ADD CONSTRAINT valoraciones_pkey PRIMARY KEY (usuario_id, imagen_id);


--
-- Name: colecciones_publicaciones_publicacion_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX colecciones_publicaciones_publicacion_id ON public.colecciones_publicaciones USING btree (publicacion_id);


--
-- Name: colecciones_usuario_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX colecciones_usuario_id ON public.colecciones USING btree (usuario_id);


--
-- Name: comentarios_imagen_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX comentarios_imagen_id ON public.comentarios USING btree (imagen_id);


--
-- Name: comentarios_usuario_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX comentarios_usuario_id ON public.comentarios USING btree (usuario_id);


--
-- Name: denuncias_comentario_comentario_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX denuncias_comentario_comentario_id ON public.denuncias_comentario USING btree (comentario_id);


--
-- Name: denuncias_imagen_imagen_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX denuncias_imagen_imagen_id ON public.denuncias_imagen USING btree (imagen_id);


--
-- Name: followers_usuario_seguido_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX followers_usuario_seguido_id ON public.followers USING btree (usuario_seguido_id);


--
-- Name: imagenes_publicacion_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX imagenes_publicacion_id ON public.imagenes USING btree (publicacion_id);


--
-- Name: me_interesa_imagen_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX me_interesa_imagen_id ON public.me_interesa USING btree (imagen_id);


--
-- Name: mensajes_destinatario_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX mensajes_destinatario_id ON public.mensajes USING btree (destinatario_id);


--
-- Name: mensajes_remitente_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX mensajes_remitente_id ON public.mensajes USING btree (remitente_id);


--
-- Name: notificaciones_usuario_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX notificaciones_usuario_id ON public.notificaciones USING btree (usuario_id);


--
-- Name: notificaciones_usuario_id_leida; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX notificaciones_usuario_id_leida ON public.notificaciones USING btree (usuario_id, leida);


--
-- Name: publicaciones_estado; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX publicaciones_estado ON public.publicaciones USING btree (estado);


--
-- Name: publicaciones_etiquetas_etiqueta_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX publicaciones_etiquetas_etiqueta_id ON public.publicaciones_etiquetas USING btree (etiqueta_id);


--
-- Name: publicaciones_usuario_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX publicaciones_usuario_id ON public.publicaciones USING btree (usuario_id);


--
-- Name: valoraciones_imagen_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX valoraciones_imagen_id ON public.valoraciones USING btree (imagen_id);


--
-- Name: colecciones_publicaciones colecciones_publicaciones_coleccion_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.colecciones_publicaciones
    ADD CONSTRAINT colecciones_publicaciones_coleccion_id_fkey FOREIGN KEY (coleccion_id) REFERENCES public.colecciones(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: colecciones_publicaciones colecciones_publicaciones_publicacion_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.colecciones_publicaciones
    ADD CONSTRAINT colecciones_publicaciones_publicacion_id_fkey FOREIGN KEY (publicacion_id) REFERENCES public.publicaciones(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: colecciones colecciones_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.colecciones
    ADD CONSTRAINT colecciones_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: comentarios comentarios_imagen_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comentarios
    ADD CONSTRAINT comentarios_imagen_id_fkey FOREIGN KEY (imagen_id) REFERENCES public.imagenes(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: comentarios comentarios_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.comentarios
    ADD CONSTRAINT comentarios_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: denuncias_comentario denuncias_comentario_comentario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.denuncias_comentario
    ADD CONSTRAINT denuncias_comentario_comentario_id_fkey FOREIGN KEY (comentario_id) REFERENCES public.comentarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: denuncias_comentario denuncias_comentario_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.denuncias_comentario
    ADD CONSTRAINT denuncias_comentario_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: denuncias_imagen denuncias_imagen_imagen_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.denuncias_imagen
    ADD CONSTRAINT denuncias_imagen_imagen_id_fkey FOREIGN KEY (imagen_id) REFERENCES public.imagenes(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: denuncias_imagen denuncias_imagen_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.denuncias_imagen
    ADD CONSTRAINT denuncias_imagen_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: followers followers_usuario_seguido_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.followers
    ADD CONSTRAINT followers_usuario_seguido_id_fkey FOREIGN KEY (usuario_seguido_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: followers followers_usuario_seguidor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.followers
    ADD CONSTRAINT followers_usuario_seguidor_id_fkey FOREIGN KEY (usuario_seguidor_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: imagenes imagenes_publicacion_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.imagenes
    ADD CONSTRAINT imagenes_publicacion_id_fkey FOREIGN KEY (publicacion_id) REFERENCES public.publicaciones(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: me_interesa me_interesa_imagen_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.me_interesa
    ADD CONSTRAINT me_interesa_imagen_id_fkey FOREIGN KEY (imagen_id) REFERENCES public.imagenes(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: me_interesa me_interesa_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.me_interesa
    ADD CONSTRAINT me_interesa_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: mensajes mensajes_destinatario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mensajes
    ADD CONSTRAINT mensajes_destinatario_id_fkey FOREIGN KEY (destinatario_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: mensajes mensajes_imagen_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mensajes
    ADD CONSTRAINT mensajes_imagen_id_fkey FOREIGN KEY (imagen_id) REFERENCES public.imagenes(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: mensajes mensajes_remitente_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mensajes
    ADD CONSTRAINT mensajes_remitente_id_fkey FOREIGN KEY (remitente_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: notificaciones notificaciones_generador_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notificaciones
    ADD CONSTRAINT notificaciones_generador_id_fkey FOREIGN KEY (generador_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: notificaciones notificaciones_imagen_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notificaciones
    ADD CONSTRAINT notificaciones_imagen_id_fkey FOREIGN KEY (imagen_id) REFERENCES public.imagenes(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: notificaciones notificaciones_publicacion_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notificaciones
    ADD CONSTRAINT notificaciones_publicacion_id_fkey FOREIGN KEY (publicacion_id) REFERENCES public.publicaciones(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: notificaciones notificaciones_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notificaciones
    ADD CONSTRAINT notificaciones_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: publicaciones_etiquetas publicaciones_etiquetas_etiqueta_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.publicaciones_etiquetas
    ADD CONSTRAINT publicaciones_etiquetas_etiqueta_id_fkey FOREIGN KEY (etiqueta_id) REFERENCES public.etiquetas(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: publicaciones_etiquetas publicaciones_etiquetas_publicacion_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.publicaciones_etiquetas
    ADD CONSTRAINT publicaciones_etiquetas_publicacion_id_fkey FOREIGN KEY (publicacion_id) REFERENCES public.publicaciones(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: publicaciones publicaciones_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.publicaciones
    ADD CONSTRAINT publicaciones_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: valoraciones valoraciones_imagen_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.valoraciones
    ADD CONSTRAINT valoraciones_imagen_id_fkey FOREIGN KEY (imagen_id) REFERENCES public.imagenes(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: valoraciones valoraciones_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.valoraciones
    ADD CONSTRAINT valoraciones_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--


