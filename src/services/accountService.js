const userModel = require('../models/userModel');
const passwordService = require('./passwordService');
const { text, validateRegistration } = require('./validationService');

async function register(body) {
  const values = {
    firstName: text(body.firstName),
    lastName: text(body.lastName),
    email: text(body.email)
  };
  const password = text(body.password);
  const errors = validateRegistration({ ...values, password, passwordConfirmation: text(body.passwordConfirmation) });
  if (Object.keys(errors).length) return { values, errors, created: false };

  const passwordHash = await passwordService.hash(password);
  try {
    await userModel.create({ ...values, passwordHash });
  } catch (error) {
    if (error.code !== '23505' || error.constraint !== 'users_email_key') throw error;
    return { values, errors: { email: 'Un compte existe déjà avec cet email.' }, created: false };
  }
  return { values: {}, errors: {}, created: true };
}

module.exports = { register };
