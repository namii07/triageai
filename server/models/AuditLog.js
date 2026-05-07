const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User          = require('./User');

const AuditLog = sequelize.define('AuditLog', {
  id: {
    type:         DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey:   true
  },
  userId: {
    type:       DataTypes.UUID,
    allowNull:  true,   // null for system actions
    references: { model: User, key: 'id' },
    onDelete:   'SET NULL'
  },
  action: {
    type:      DataTypes.STRING(100),
    allowNull: false
    // e.g. LOGIN, REGISTER, COMPLAINT_CREATE, STATUS_UPDATE, ESCALATION
  },
  entity: {
    type:      DataTypes.STRING(50),
    allowNull: true
    // e.g. complaint, user
  },
  entityId: {
    type:      DataTypes.UUID,
    allowNull: true
  },
  oldValue: {
    type:         DataTypes.JSONB,
    allowNull:    true
  },
  newValue: {
    type:         DataTypes.JSONB,
    allowNull:    true
  },
  ipAddress: {
    type:      DataTypes.STRING(45),
    allowNull: true
  },
  userAgent: {
    type:      DataTypes.TEXT,
    allowNull: true
  },
  meta: {
    type:         DataTypes.JSONB,
    defaultValue: {}
  }
}, {
  tableName:  'audit_logs',
  timestamps: true,
  updatedAt:  false,   // audit logs are immutable
  indexes: [
    { fields: ['userId'] },
    { fields: ['action'] },
    { fields: ['entity', 'entityId'] },
    { fields: ['createdAt'] }
  ]
});

AuditLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = AuditLog;
