const path = require('path');
process.chdir(path.join(__dirname, '.')); // Ensure we're in the project root
const { knex } = require('./backend/src/db');

// Run migrations
knex.migrate.latest()
  .then(() => {
    console.log('Migrations completed successfully');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Error running migrations:', error);
    process.exit(1);
  });