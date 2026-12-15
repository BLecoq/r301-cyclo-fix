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
    const user = await userModel.create({ ...values, passwordHash });
    return { values: {}, errors: {}, created: true, user };
  } catch (error) {
    if (error.code !== '23505' || error.constraint !== 'users_email_key') throw error;
    return { values, errors: { email: 'Un compte existe déjà avec cet email.' }, created: false, user: null };
  }
}

async function authenticate(email, password) {
  const user = await userModel.findByEmail(text(email));
  const value = text(password);
  const valid = await passwordService.verify(value.length <= 1024 ? value : '', user?.password_hash || await dummyHash);
  return valid && user ? user : null;
}

function destroy(req) {
  return new Promise((resolve, reject) => {
    if (!req.session) return resolve();
    req.session.destroy(error => error ? reject(error) : resolve());
  });
}

async function disconnect(req, res, cookieName = 'cyclofix.sid') {
  await destroy(req);
  res.clearCookie(cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/'
  });
}

async function changePassword(userId, body) {
  const currentPassword = text(body.currentPassword);
  const newPassword = text(body.newPassword);
  const passwordConfirmation = text(body.passwordConfirmation ?? body.newPasswordConfirmation);
  const errors = {};
  if (!currentPassword) {
    errors.currentPassword = 'Le mot de passe actuel est obligatoire.';
  }
  if (newPassword.length < 10 || !/\d/.test(newPassword)) {
    errors.newPassword = 'Le mot de passe doit contenir au moins 10 caractères et au moins un chiffre.';
  }
  if (newPassword !== passwordConfirmation) {
    errors.passwordConfirmation = 'La confirmation ne correspond pas au nouveau mot de passe.';
  }
  if (Object.keys(errors).length) {
    return { errors, updated: false, authVersion: null };
  }
  const user = await userModel.findById(userId);
  const validCurrent = await passwordService.verify(
    currentPassword.length <= 1024 ? currentPassword : '',
    user?.password_hash || await dummyHash
  );
  if (!user || !validCurrent) {
    return {
      errors: { currentPassword: 'Le mot de passe actuel est incorrect.' },
      updated: false,
      authVersion: null
    };
  }

  const passwordHash = await passwordService.hash(newPassword);
  const updatedUser = await userModel.updatePassword(userId, passwordHash);
  return {
    errors: {},
    updated: true,
    authVersion: updatedUser?.auth_version ?? null
  };
}

module.exports = { register, authenticate, changePassword };
