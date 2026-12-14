const { randomBytes } = require('node:crypto');

function regenerate(req) {
  return new Promise((resolve, reject) => req.session.regenerate(error => error ? reject(error) : resolve()));
}

function save(req) {
  return new Promise((resolve, reject) => req.session.save(error => error ? reject(error) : resolve()));
}

async function connect(req, user) {
  await regenerate(req);
  req.session.userId = user.id;
  req.session.authVersion = user.auth_version;
  req.session.csrfToken = randomBytes(32).toString('hex');
  await save(req);
}

module.exports = { regenerate, connect };
