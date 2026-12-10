const pool = require('../config/database');
const { duration } = require('../config/session');

function resolveUserId(data) {
  return data?.userId ? Number(data.userId) : null;
}

function resolveExpiresAt(data) {
  const maxAge = data?.cookie?.maxAge ? Number(data.cookie.maxAge) : duration;
  return new Date(Date.now() + maxAge);
}

async function findById(id) {
  const { rows } = await pool.query(
    `SELECT data
     FROM sessions
     WHERE id = $1 AND expires_at > NOW()`,
    [id]
  );

  return rows[0]?.data ?? null;
}

async function save(id, data) {
  const userId = resolveUserId(data);
  const expiresAt = resolveExpiresAt(data);

  await pool.query(
    `INSERT INTO sessions (id, user_id, data, expires_at)
     VALUES ($1, $2, $3::jsonb, $4)
     ON CONFLICT (id) DO UPDATE
     SET user_id = EXCLUDED.user_id,
         data = EXCLUDED.data,
         expires_at = EXCLUDED.expires_at`,
    [id, userId, JSON.stringify(data), expiresAt]
  );
}

async function remove(id) {
  await pool.query(`DELETE FROM sessions WHERE id = $1`, [id]);
}

async function deleteByUserId(userId) {
  await pool.query(`DELETE FROM sessions WHERE user_id = $1`, [userId]);
}

module.exports = {
  findById,
  save,
  remove,
  deleteByUserId
};