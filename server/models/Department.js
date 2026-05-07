const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Department = sequelize.define('Department', {
  id: {
    type:         DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey:   true
  },
  name: {
    type:      DataTypes.STRING(100),
    allowNull: false,
    unique:    true
  },
  code: {
    type:      DataTypes.STRING(20),
    allowNull: false,
    unique:    true
  },
  description: {
    type:      DataTypes.TEXT,
    allowNull: true
  },
  headEmail: {
    type:      DataTypes.STRING(255),
    allowNull: true
  },
  isActive: {
    type:         DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName:  'departments',
  timestamps: true,
  indexes: [
    { unique: true, fields: ['name'] },
    { unique: true, fields: ['code'] },
    { fields: ['isActive'] }
  ]
});

module.exports = Department;
