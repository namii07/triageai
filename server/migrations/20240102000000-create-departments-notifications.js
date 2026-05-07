'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // ── DEPARTMENTS ───────────────────────────────────────────────────────────
    await queryInterface.createTable('departments', {
      id: {
        type:         Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey:   true
      },
      name:        { type: Sequelize.STRING(100), allowNull: false, unique: true },
      code:        { type: Sequelize.STRING(20),  allowNull: false, unique: true },
      description: { type: Sequelize.TEXT,        allowNull: true },
      headEmail:   { type: Sequelize.STRING(255), allowNull: true },
      isActive:    { type: Sequelize.BOOLEAN,     defaultValue: true },
      createdAt:   { type: Sequelize.DATE,        allowNull: false },
      updatedAt:   { type: Sequelize.DATE,        allowNull: false }
    });

    await queryInterface.addIndex('departments', ['name'],     { unique: true, name: 'departments_name_unique' });
    await queryInterface.addIndex('departments', ['code'],     { unique: true, name: 'departments_code_unique' });
    await queryInterface.addIndex('departments', ['isActive'], { name: 'departments_isActive_idx' });

    // ── NOTIFICATIONS ─────────────────────────────────────────────────────────
    await queryInterface.sequelize.query(`
      DO $$ BEGIN
        CREATE TYPE "enum_notifications_type" AS ENUM (
          'complaint_created','status_update','escalation',
          'assignment','sla_warning','system'
        );
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$;
    `);

    await queryInterface.createTable('notifications', {
      id: {
        type:         Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey:   true
      },
      userId: {
        type:       Sequelize.UUID,
        allowNull:  false,
        references: { model: 'users', key: 'id' },
        onDelete:   'CASCADE'
      },
      title:   { type: Sequelize.STRING(255), allowNull: false },
      message: { type: Sequelize.TEXT,        allowNull: true },
      type: {
        type:         Sequelize.ENUM(
          'complaint_created','status_update','escalation',
          'assignment','sla_warning','system'
        ),
        defaultValue: 'system'
      },
      isRead:    { type: Sequelize.BOOLEAN, defaultValue: false },
      meta:      { type: Sequelize.JSONB,   defaultValue: {} },
      createdAt: { type: Sequelize.DATE,    allowNull: false },
      updatedAt: { type: Sequelize.DATE,    allowNull: false }
    });

    await queryInterface.addIndex('notifications', ['userId'],    { name: 'notifications_userId_idx' });
    await queryInterface.addIndex('notifications', ['isRead'],    { name: 'notifications_isRead_idx' });
    await queryInterface.addIndex('notifications', ['createdAt'], { name: 'notifications_createdAt_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('notifications');
    await queryInterface.dropTable('departments');
    await queryInterface.sequelize.query(`DROP TYPE IF EXISTS "enum_notifications_type";`);
  }
};
