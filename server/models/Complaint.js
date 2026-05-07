const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');

const Complaint = sequelize.define('Complaint', {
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
  name: {
    type:      DataTypes.STRING(100),
    allowNull: false
  },
  email: {
    type:      DataTypes.STRING(255),
    allowNull: false
  },
  department: {
    type:      DataTypes.STRING(100),
    allowNull: false
  },
  title: {
    type:      DataTypes.STRING(255),
    allowNull: false
  },
  description: {
    type:      DataTypes.TEXT,
    allowNull: false
  },
  location: {
    type:      DataTypes.STRING(255),
    allowNull: false
  },
  category: {
    type:         DataTypes.STRING(100),
    defaultValue: 'General'
  },
  sentiment: {
    type:         DataTypes.ENUM('positive', 'negative', 'neutral'),
    defaultValue: 'neutral'
  },
  priority: {
    type:         DataTypes.ENUM('High', 'Medium', 'Low'),
    defaultValue: 'Medium'
  },
  status: {
    type:         DataTypes.ENUM('Pending', 'In Progress', 'Resolved', 'Rejected', 'Escalated'),
    defaultValue: 'Pending'
  },
  slaDeadline: {
    type:      DataTypes.DATE,
    allowNull: false
  },
  slaBreached: {
    type:         DataTypes.BOOLEAN,
    defaultValue: false
  },
  escalationLevel: {
    type:         DataTypes.INTEGER,
    defaultValue: 0
  },
  attachments: {
    type:         DataTypes.JSONB,
    defaultValue: []
  },
  adminNotes: {
    type:         DataTypes.TEXT,
    defaultValue: ''
  },
  timeline: {
    type:         DataTypes.JSONB,
    defaultValue: []
  }
}, {
  tableName:  'complaints',
  timestamps: true,
  indexes: [
    { fields: ['userId'] },
    { fields: ['department'] },
    { fields: ['status'] },
    { fields: ['priority'] },
    { fields: ['slaBreached'] },
    { fields: ['createdAt'] }
  ]
});

Complaint.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasMany(Complaint,   { foreignKey: 'userId', as: 'complaints' });

module.exports = Complaint;
