const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');

const derive = promisify(scrypt);
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

async function hash(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await derive(password, salt, 64, options);
  return `scrypt:32768:8:3:${salt}:${key.toString('hex')}`;
}

async function verify(password, encoded) {
  const [algorithm, n, r, p, salt, value] = encoded.split(':');
  if (algorithm !== 'scrypt' || n !== '32768' || r !== '8' || p !== '3') return false;
  if (!/^[a-f0-9]{32}$/.test(salt) || !/^[a-f0-9]{128}$/.test(value)) return false;
  const key = await derive(password, salt, 64, options);
  return timingSafeEqual(key, Buffer.from(value, 'hex'));
}

module.exports = { hash, verify };
