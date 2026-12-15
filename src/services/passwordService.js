const { randomBytes, scrypt, timingSafeEqual, createCipheriv, createDecipheriv, createHash } = require('node:crypto');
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

function encryptionKey() {
  const secret = process.env.COMPTOIR_KEY || process.env.SESSION_SECRET || 'cyclofix-dev-secret';
  return createHash('sha256').update(secret).digest();
}

function encryptCode(code) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(code, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('hex')}:${tag.toString('hex')}:${encrypted.toString('hex')}`;
}

function decryptCode(payload) {
  const [ivHex, tagHex, dataHex] = String(payload || '').split(':');
  if (!ivHex || !tagHex || !dataHex) return null;
  const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(ivHex, 'hex'));
  decipher.setAuthTag(Buffer.from(tagHex, 'hex'));
  return Buffer.concat([decipher.update(Buffer.from(dataHex, 'hex')), decipher.final()]).toString('utf8');
}

module.exports = { hash, verify, encryptCode, decryptCode };
