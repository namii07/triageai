'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // ── ENUMS ──────────────────────────────────────────────────────────────
    await queryInterface.sequelize.query(`
      DO $$ BEGIN
        CREATE TYPE "enum_users_role"       AS ENUM ('citizen','department_admin','super_admin');
        CREATE TYPE "enum_users_department" AS ENUM ('Infrastructure','Healthcare','Education','Transport','Utilities','General','All');
        CREATE TYPE "enum_complaints_sentiment" AS ENUM ('positive','negative','neutral');
        CREATE TYPE "enum_complaints_priority"  AS ENUM ('High','Medium','Low');
        CREATE TYPE "enum_complaints_status"    AS ENUM ('Pending','In Progress','Resolved','Rejected','Escalated');
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$;
    `);

    // ── USERS ──────────────────────────────────────────────────────────────
    await queryInterface.createTable('users', {
      id: {
        type:         Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey:   true
      },
      name:       { type: Sequelize.STRING(100),  allowNull: false },
      email:      { type: Sequelize.STRING(255),  allowNull: false, unique: true },
      password:   { type: Sequelize.STRING(255),  allowNull: false },
      role: {
        type:         Sequelize.ENUM('citizen','department_admin','super_admin'),
        defaultValue: 'citizen',
        allowNull:    false
      },
      department: {
        type:    Sequelize.ENUM('Infrastructure','Healthcare','Education','Transport','Utilities','General','All'),
        allowNull: true
      },
      createdAt:  { type: Sequelize.DATE, allowNull: false },
      updatedAt:  { type: Sequelize.DATE, allowNull: false }
    });

    await queryInterface.addIndex('users', ['email'], { unique: true, name: 'users_email_unique' });
    await queryInterface.addIndex('users', ['role'],  { name: 'users_role_idx' });

    // ── COMPLAINTS ─────────────────────────────────────────────────────────
    await queryInterface.createTable('complaints', {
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
      name:        { type: Sequelize.STRING(100), allowNull: false },
      email:       { type: Sequelize.STRING(255), allowNull: false },
      department:  { type: Sequelize.STRING(100), allowNull: false },
      title:       { type: Sequelize.STRING(255), allowNull: false },
      description: { type: Sequelize.TEXT,        allowNull: false },
      location:    { type: Sequelize.STRING(255), allowNull: false },
      category:    { type: Sequelize.STRING(100), defaultValue: 'General' },
      sentiment: {
        type:         Sequelize.ENUM('positive','negative','neutral'),
        defaultValue: 'neutral'
      },
      priority: {
        type:         Sequelize.ENUM('High','Medium','Low'),
        defaultValue: 'Medium'
      },
      status: {
        type:         Sequelize.ENUM('Pending','In Progress','Resolved','Rejected','Escalated'),
        defaultValue: 'Pending'
      },
      slaDeadline:     { type: Sequelize.DATE,    allowNull: false },
      slaBreached:     { type: Sequelize.BOOLEAN, defaultValue: false },
      escalationLevel: { type: Sequelize.INTEGER, defaultValue: 0 },
      attachments:     { type: Sequelize.JSONB,   defaultValue: [] },
      adminNotes:      { type: Sequelize.TEXT,    defaultValue: '' },
      timeline:        { type: Sequelize.JSONB,   defaultValue: [] },
      createdAt:       { type: Sequelize.DATE,    allowNull: false },
      updatedAt:       { type: Sequelize.DATE,    allowNull: false }
    });

    await queryInterface.addIndex('complaints', ['userId'],     { name: 'complaints_userId_idx' });
    await queryInterface.addIndex('complaints', ['department'], { name: 'complaints_department_idx' });
    await queryInterface.addIndex('complaints', ['status'],     { name: 'complaints_status_idx' });
    await queryInterface.addIndex('complaints', ['priority'],   { name: 'complaints_priority_idx' });
    await queryInterface.addIndex('complaints', ['slaBreached'],{ name: 'complaints_slaBreached_idx' });
    await queryInterface.addIndex('complaints', ['createdAt'],  { name: 'complaints_createdAt_idx' });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('complaints');
    await queryInterface.dropTable('users');
    await queryInterface.sequelize.query(`
      DROP TYPE IF EXISTS "enum_users_role";
      DROP TYPE IF EXISTS "enum_users_department";
      DROP TYPE IF EXISTS "enum_complaints_sentiment";
      DROP TYPE IF EXISTS "enum_complaints_priority";
      DROP TYPE IF EXISTS "enum_complaints_status";
    `);
  }
};
