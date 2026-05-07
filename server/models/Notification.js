const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User          = require('./User');

const Notification = sequelize.define('Notification', {
  id: {
    type:         DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey:   true
  },
  userId: {
    type:       DataTypes.UUID,
    allowNull:  false,
    references: { model: User, key: 'id' },
    onDelete:   'CASCADE'
  },
  title: {
    type:      DataTypes.STRING(255),
    allowNull: false
  },
  message: {
    type:      DataTypes.TEXT,
    allowNull: true
  },
  type: {
    type:         DataTypes.ENUM(
      'complaint_created',
      'status_update',
      'escalation',
      'assignment',
      'sla_warning',
      'system'
    ),
    defaultValue: 'system'
  },
  isRead: {
    type:         DataTypes.BOOLEAN,
    defaultValue: false
  },
  meta: {
    type:         DataTypes.JSONB,
    defaultValue: {}
  }
}, {
  tableName:  'notifications',
  timestamps: true,
  indexes: [
    { fields: ['userId'] },
    { fields: ['isRead'] },
    { fields: ['createdAt'] }
  ]
});

Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(Notification,   { foreignKey: 'userId', as: 'notifications' });

module.exports = Notification;
