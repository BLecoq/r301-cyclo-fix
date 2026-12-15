const accountService = require('../services/accountService');
const sessionService = require('../services/sessionService');
const { text } = require('../services/validationService');

function registrationForm(req, res) {
  res.render('register', { title: 'Créer un compte', values: {}, errors: {}, created: false });
}

async function register(req, res, next) {
  try {
    const { values, errors, created, user } = await accountService.register(req.body || {});
    if (!created) {
      return res.status(422).render('register', { title: 'Créer un compte', values, errors, created: false });
    }
    const returnTo = req.session?.returnTo;
    await sessionService.connect(req, user);
    const target = typeof returnTo === 'string' && returnTo.startsWith('/') && !returnTo.startsWith('//')
      ? returnTo
      : '/compte';
    res.redirect(303, target);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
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
    const returnTo = req.session?.returnTo;
    await sessionService.connect(req, user);
    const target = typeof returnTo === 'string' && returnTo.startsWith('/') && !returnTo.startsWith('//')
      ? returnTo
      : '/compte';
    res.redirect(303, target);
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    await sessionService.disconnect(req, res);
    res.redirect(303, '/sessions/nouvelle?disconnected=1');
  } catch (err) {
    next(err);
  }
}

function loginForm(req, res) {
  const message = req.query.disconnected === '1' ? 'Vous êtes déconnecté' : '';
  res.render('login', { title: 'Se connecter', values: {}, errors: {}, message });
}

function passwordForm(req, res) {
  res.render('password-change', { title: 'Changer mon mot de passe', errors: {} });
}

async function updatePassword(req, res, next) {
  try {
    const { errors, updated, authVersion } = await accountService.changePassword(req.user.id, req.body || {});
    if (!updated) {
      return res.status(422).render('password-change', {
        title: 'Changer mon mot de passe',
        errors
      });
    }
    if (authVersion !== null) {
      req.session.authVersion = authVersion;
      await new Promise((resolve, reject) => req.session.save(err => (err ? reject(err) : resolve())));
    }
    res.redirect(303, '/compte?passwordChanged=1');
  } catch (err) {
    next(err);
  }
}

function profile(req, res) {
  const message = req.query.passwordChanged === '1' ? 'Votre mot de passe a été mis à jour.' : '';
  res.render('account', { title: 'Mon compte', message });
}

function passwordResetRequestForm(req, res) {
  res.render('password-reset-request', { title: 'Mot de passe oublié', values: {}, errors: {}, message: '' });
}

function passwordResetForm(req, res) {
  res.render('password-reset', { title: 'Réinitialiser le mot de passe', values: {}, errors: {}, message: '' });
}

module.exports = {
  registrationForm,
  register,
  loginForm,
  login,
  profile,
  logout,
  passwordForm,
  updatePassword,
  passwordResetRequestForm,
  passwordResetForm
};