const { Pool } = require('pg');

const pool = new Pool({
  connectionTimeoutMillis: 5000
});

pool.on('error', () => {
  console.error('Connexion PostgreSQL interrompue.');
});

module.exports = pool;
