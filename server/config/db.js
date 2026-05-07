const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.PG_DATABASE || 'triageai_db',
  process.env.PG_USER     || 'postgres',
  process.env.PG_PASSWORD || 'root',
  {
    host:    process.env.PG_HOST || 'localhost',
    port:    parseInt(process.env.PG_PORT) || 5432,
    dialect: 'postgres',
    logging: false,
    pool: {
      max:     10,
      min:     2,
      acquire: 30000,
      idle:    10000
    },
    define: {
      underscored:   false,
      freezeTableName: false
    }
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('PostgreSQL Connected Successfully');
    // sync all models — alter:true is safe for dev; use migrations in prod
    await sequelize.sync({ alter: process.env.NODE_ENV === 'development' });
    console.log('Database schema synced');
  } catch (error) {
    console.error('PostgreSQL Connection Error:', error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
