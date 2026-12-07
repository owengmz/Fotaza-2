import { Model, DataTypes } from 'sequelize';
import sequelize from './config.js';

export class Comentario extends Model { }

Comentario.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    contenido: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    // el comentario pertenece a una imagen (version 2 del enunciado)
    imagenId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'imagen_id',
    },
    usuarioId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'usuario_id',
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'fecha_creacion',
    },
  },
  {
    sequelize,
    modelName: 'Comentario',
    tableName: 'comentarios',
    timestamps: true,
    updatedAt: false,
    paranoid: true,
    indexes: [
      { fields: ['imagen_id'] },
      { fields: ['usuario_id'] },
    ],
  },
);