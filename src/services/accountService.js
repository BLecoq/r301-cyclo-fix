const { randomBytes } = require('node:crypto');
const userModel = require('../models/userModel');
const passwordService = require('./passwordService');
const { text, validateRegistration } = require('./validationService');

const dummyHash = passwordService.hash(randomBytes(32).toString('hex'));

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

async function authenticate(email, password) {
  const user = await userModel.findByEmail(text(email));
  const value = text(password);
  const valid = await passwordService.verify(value.length <= 1024 ? value : '', user?.password_hash || await dummyHash);
  return valid && user ? user : null;
}

module.exports = { register, authenticate };
