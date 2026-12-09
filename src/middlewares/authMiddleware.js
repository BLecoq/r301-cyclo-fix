const userModel = require('../models/userModel');
const sessionService = require('../services/sessionService');

async function loadUser(req, res, next) {
  if (req.session.userId) {
    const user = await userModel.findById(req.session.userId);
    if (user && user.auth_version === req.session.authVersion) {
      const { password_hash, ...profile } = user;
      req.user = profile;
      res.locals.currentUser = profile;
    } else {
      await sessionService.regenerate(req);
    }
  }
  next();
}

function requireUser(req, res, next) {
  res.set('Cache-Control', 'no-store');
  if (req.user) return next();
  if (req.method === 'GET') req.session.returnTo = req.path;
  res.redirect(303, '/sessions/nouvelle');
}

module.exports = { loadUser, requireUser };
