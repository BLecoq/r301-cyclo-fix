const session = require('express-session');
const sessionModel = require('../models/sessionModel');

const duration = 2 * 60 * 60 * 1000;
const cookieName = 'cyclofix.sid';

class PostgresStore extends session.Store {
  get(id, callback) {
    sessionModel.findById(id).then(data => callback(null, data)).catch(callback);
  }

  set(id, data, callback) {
    sessionModel.save(id, data).then(() => callback()).catch(callback);
  }

  destroy(id, callback) {
    sessionModel.remove(id).then(() => callback()).catch(callback);
  }

  touch(id, data, callback) {
    callback();
  }
}

function middleware() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error('SESSION_SECRET doit contenir au moins 32 caractères.');

  return session({
    name: cookieName,
    secret,
    store: new PostgresStore(),
    resave: false,
    saveUninitialized: false,
    rolling: false,
    cookie: {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: duration
    }
  });
}

module.exports = { middleware, duration, cookieName };
