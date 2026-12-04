import sequelize from './config.js';

// reglas CHECK: la base de datos rechaza estos valores aunque el error venga de otro lado.
// Sequelize no crea CHECK desde los modelos, por eso se agregan aca despues del sync.
const reglas = [
  {
    tabla: 'valoraciones',
    nombre: 'valoraciones_valor_entre_1_y_5',
    condicion: 'valor BETWEEN 1 AND 5',
  },
  {
    tabla: 'followers',
    nombre: 'followers_no_se_sigue_a_si_mismo',
    condicion: 'usuario_seguidor_id <> usuario_seguido_id',
  },
  {
    tabla: 'mensajes',
    nombre: 'mensajes_no_a_uno_mismo',
    condicion: 'remitente_id <> destinatario_id',
  },
  {
    tabla: 'imagenes',
    nombre: 'imagenes_copyright_requiere_marca_de_agua',
    condicion: "licencia <> 'con_copyright' OR (texto_marca_agua IS NOT NULL AND length(trim(texto_marca_agua)) > 0)",
  },
];

export async function aplicarRestricciones() {
  for (const regla of reglas) {
    // se agrega solo si no existe, asi se puede ejecutar varias veces sin error
    const [existe] = await sequelize.query(
      'SELECT 1 FROM pg_constraint WHERE conname = :nombre',
      { replacements: { nombre: regla.nombre } },
    );
    if (existe.length === 0) {
      await sequelize.query(
        `ALTER TABLE "${regla.tabla}" ADD CONSTRAINT "${regla.nombre}" CHECK (${regla.condicion})`,
      );
    }
  }
}
