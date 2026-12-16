const fs = require('node:fs');
const path = require('node:path');
const pool = require('../src/config/database');

async function main() {
  try {
    const sql = fs.readFileSync(path.join(__dirname, '..', 'database/schema.sql'), 'utf8');
    await pool.query(sql);
    console.log('Tables PostgreSQL prêtes. Les données existantes sont conservées.');
  } catch {
    console.error('Installation impossible. Vérifiez la connexion PostgreSQL et les droits de création des tables.');
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();
