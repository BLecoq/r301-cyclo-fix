const accountService = require('../services/accountService');

function registrationForm(req, res) {
  res.render('register', { title: 'Créer un compte', values: {}, errors: {}, created: false });
}

async function register(req, res) {
  const { values, errors, created } = await accountService.register(req.body || {});
  res.status(created ? 201 : 422).render('register', { title: 'Créer un compte', values, errors, created });
}

module.exports = { registrationForm, register };
