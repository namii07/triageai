'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('audit_logs', {
      id: {
        type:         Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey:   true
      },
      userId: {
        type:       Sequelize.UUID,
        allowNull:  true,
        references: { model: 'users', key: 'id' },
        onDelete:   'SET NULL'
      },
      action:    { type: Sequelize.STRING(100), allowNull: false },
      entity:    { type: Sequelize.STRING(50),  allowNull: true },
      entityId:  { type: Sequelize.UUID,        allowNull: true },
      oldValue:  { type: Sequelize.JSONB,       allowNull: true },
      newValue:  { type: Sequelize.JSONB,       allowNull: true },
      ipAddress: { type: Sequelize.STRING(45),  allowNull: true },
      userAgent: { type: Sequelize.TEXT,        allowNull: true },
      meta:      { type: Sequelize.JSONB,       defaultValue: {} },
      createdAt: { type: Sequelize.DATE,        allowNull: false }
    });

    await queryInterface.addIndex('audit_logs', ['userId'],             { name: 'audit_userId_idx' });
    await queryInterface.addIndex('audit_logs', ['action'],             { name: 'audit_action_idx' });
    await queryInterface.addIndex('audit_logs', ['entity', 'entityId'], { name: 'audit_entity_idx' });
    await queryInterface.addIndex('audit_logs', ['createdAt'],          { name: 'audit_createdAt_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('audit_logs');
  }
};
