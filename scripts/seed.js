const pool = require('../src/config/database');
const { hash } = require('../src/services/passwordService');

async function seed() {
  const alice = await hash('VeloAlice2026');
  const sam = await hash('VeloSam2026');

  await pool.query(
    `INSERT INTO users (first_name, last_name, email, password_hash)
     VALUES ('Alice', 'Martin', 'alice@example.com', $1),
            ('Sam', 'Petit', 'sam@example.com', $2)
     ON CONFLICT (email) DO NOTHING`,
    [alice, sam]
  );
}

seed().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
}).finally(() => pool.end());
