const pool = require('../config/database');
const USER_FIELDS = 'id, first_name, last_name, email, password_hash, auth_version, created_at';
const RESET_CODE_FIELDS = 'id, user_id, code_hash, code_encrypted, expires_at, used_at';

function normalizeEmail(email) {
  return String(email ?? '').trim().toLowerCase();
}

async function create({ firstName, lastName, email, passwordHash }) {
  const { rows } = await pool.query(
    `INSERT INTO users (first_name, last_name, email, password_hash)
     VALUES ($1, $2, $3, $4)
     RETURNING ${USER_FIELDS}`,
    [firstName.trim(), lastName.trim(), normalizeEmail(email), passwordHash]
  );
  return rows[0] ?? null;
}

async function findByEmail(email) {
  const { rows } = await pool.query(
    `SELECT ${USER_FIELDS}
     FROM users
     WHERE email = $1`,
    [normalizeEmail(email)]
  );
  return rows[0] ?? null;
}

async function findById(id) {
  const { rows } = await pool.query(
    `SELECT ${USER_FIELDS}
     FROM users
     WHERE id = $1`,
    [id]
  );
  return rows[0] ?? null;
}

async function updatePassword(userId, passwordHash) {
  const { rows } = await pool.query(
    `UPDATE users
     SET password_hash = $1,
         auth_version = auth_version + 1
     WHERE id = $2
     RETURNING id, first_name, last_name, email, auth_version`,
    [passwordHash, userId]
  );
  return rows[0] ?? null;
}

async function saveResetCode({ userId, codeHash, codeEncrypted, expiresAt }) {
  await pool.query(
    `INSERT INTO password_reset_codes (user_id, code_hash, code_encrypted, expires_at, used_at)
     VALUES ($1, $2, $3, $4, NULL)
     ON CONFLICT (user_id) DO UPDATE
     SET code_hash = EXCLUDED.code_hash,
         code_encrypted = EXCLUDED.code_encrypted,
         expires_at = EXCLUDED.expires_at,
         used_at = NULL`,
    [userId, codeHash, codeEncrypted, expiresAt]
  );
}

async function findResetCodeByUserId(userId) {
  const { rows } = await pool.query(
    `SELECT ${RESET_CODE_FIELDS}
     FROM password_reset_codes
     WHERE user_id = $1`,
    [userId]
  );
  return rows[0] ?? null;
}

async function markResetCodeUsed(userId) {
  await pool.query(
    `UPDATE password_reset_codes
     SET used_at = NOW()
     WHERE user_id = $1`,
    [userId]
  );
}

module.exports = {
  create,
  findByEmail,
  findById,
  updatePassword,
  saveResetCode,
  findResetCodeByUserId,
  markResetCodeUsed
};