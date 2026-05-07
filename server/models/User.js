const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const User = sequelize.define('User', {
  id: {
    type:         DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey:   true
  },
  name: {
    type:      DataTypes.STRING(100),
    allowNull: false
  },
  email: {
    type:      DataTypes.STRING(255),
    allowNull: false,
    unique:    true,
    validate:  { isEmail: true }
  },
  password: {
    type:      DataTypes.STRING(255),
    allowNull: false
  },
  role: {
    type:         DataTypes.ENUM('citizen', 'department_admin', 'super_admin'),
    defaultValue: 'citizen',
    allowNull:    false
  },
  department: {
    type:         DataTypes.ENUM('Infrastructure', 'Healthcare', 'Education', 'Transport', 'Utilities', 'General', 'All'),
    allowNull:    true,
    defaultValue: null
  }
}, {
  tableName:  'users',
  timestamps: true,
  indexes: [
    { unique: true, fields: ['email'] },
    { fields: ['role'] }
  ]
});

module.exports = User;
