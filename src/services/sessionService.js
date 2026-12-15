const { randomBytes } = require('node:crypto');

function regenerate(req) {
  return new Promise((resolve, reject) => req.session.regenerate(error => error ? reject(error) : resolve()));
}

function save(req) {
  return new Promise((resolve, reject) => req.session.save(error => error ? reject(error) : resolve()));
}

function destroy(req) {
  return new Promise((resolve, reject) => {
    if (!req.session) return resolve();
    req.session.destroy(error => error ? reject(error) : resolve());
  });
}

async function connect(req, user) {
  await regenerate(req);
  req.session.userId = user.id;
  req.session.authVersion = user.auth_version;
  req.session.csrfToken = randomBytes(32).toString('hex');
  await save(req);
}

async function disconnect(req, res, cookieName = 'cyclofix.sid') {
  await destroy(req);
  res.clearCookie(cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/'
  });
}

module.exports = { regenerate, connect, disconnect };