const knex = require('knex');
const { Model } = require('objection');

// Database configuration
const path = require('path');

const config = {
  client: 'mysql2',
  connection: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || 'yourpassword',
    database: process.env.DB_NAME || 'carparts',
    charset: 'utf8mb4',
  },
  pool: {
    min: 2,
    max: 10,
  },
  migrations: {
    tableName: 'knex_migrations',
    directory: path.join(__dirname, 'migrations'),
  },
};

// Initialize Knex
const knexInstance = knex(config);

// Initialize Objection
Model.knex(knexInstance);

// Export initialized knex instance
module.exports = {
  knex: knexInstance,
  initDb: async () => {
    try {
      // Test the connection
      await knexInstance.raw('select 1+1 as result');
      console.log('Knex connection established successfully');
    } catch (error) {
      console.error('Knex connection failed:', error);
      throw error;
    }
  },
  teardown: async () => {
    try {
      await knexInstance.destroy();
      console.log('Knex connection closed');
    } catch (error) {
      console.error('Error closing Knex connection:', error);
    }
  },
};