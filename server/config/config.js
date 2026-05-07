require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

module.exports = {
  development: {
    username: process.env.PG_USER     || 'postgres',
    password: process.env.PG_PASSWORD || 'root',
    database: process.env.PG_DATABASE || 'triageai_db',
    host:     process.env.PG_HOST     || 'localhost',
    port:     parseInt(process.env.PG_PORT) || 5432,
    dialect:  'postgres',
    logging:  false
  },
  production: {
    username: process.env.PG_USER,
    password: process.env.PG_PASSWORD,
    database: process.env.PG_DATABASE,
    host:     process.env.PG_HOST,
    port:     parseInt(process.env.PG_PORT) || 5432,
    dialect:  'postgres',
    logging:  false,
    dialectOptions: {
      ssl: { require: true, rejectUnauthorized: false }
    }
  }
};
