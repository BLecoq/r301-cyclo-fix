const accountService = require('../services/accountService');
const sessionService = require('../services/sessionService');
const { text } = require('../services/validationService');

function registrationForm(req, res) {
  res.render('register', { title: 'Créer un compte', values: {}, errors: {}, created: false });
}

async function register(req, res) {
  const { values, errors, created } = await accountService.register(req.body || {});
  res.status(created ? 201 : 422).render('register', { title: 'Créer un compte', values, errors, created });
}

function loginForm(req, res) {
  res.render('login', { title: 'Se connecter', values: {}, errors: {}, message: '' });
}

async function login(req, res) {
  const { email, password } = req.body || {};
  const user = await accountService.authenticate(email, password);
  if (!user) {
    return res.status(422).render('login', {
      title: 'Se connecter',
      values: { email: text(email) },
      errors: { login: 'Email ou mot de passe incorrect.' },
      message: ''
    });
  }
  await sessionService.connect(req, user);
  res.redirect(303, '/compte');
}

function profile(req, res) {
  res.render('account', { title: 'Mon compte' });
}

module.exports = { registrationForm, register, loginForm, login, profile };
