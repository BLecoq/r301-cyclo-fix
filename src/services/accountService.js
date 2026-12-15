const { randomBytes, randomInt } = require('node:crypto');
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
  const newPassword = text(body.password ?? body.newPassword);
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

async function requestPasswordReset(email) {
  const user = await userModel.findByEmail(text(email));
  if (user) {
    const code = randomInt(0, 1000000).toString().padStart(6, '0');
    const codeHash = await passwordService.hash(code);
    const codeEncrypted = passwordService.encryptCode(code);
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await userModel.saveResetCode({ userId: user.id, codeHash, codeEncrypted, expiresAt });
  } else {
    await passwordService.hash('000000');
  }
  return 'Si un compte existe avec cet email, un code a été créé. Appelez-nous au 03 84 00 00 00.';
}

async function resetPassword(body) {
  const email = text(body.email);
  const code = text(body.code);
  const password = text(body.password);
  const passwordConfirmation = text(body.passwordConfirmation);
  const errors = {};

  if (password.length < 10 || !/\d/.test(password)) {
    errors.password = 'Le mot de passe doit contenir au moins 10 caractères et au moins un chiffre.';
  }
  if (password !== passwordConfirmation) {
    errors.passwordConfirmation = 'La confirmation ne correspond pas au mot de passe.';
  }
  if (Object.keys(errors).length) {
    return { errors, reset: false };
  }

  const user = await userModel.findByEmail(email);
  const record = user ? await userModel.findResetCodeByUserId(user.id) : null;
  const notExpired = record && !record.used_at && new Date(record.expires_at).getTime() > Date.now();
  const validCode = await passwordService.verify(code, notExpired ? record.code_hash : await dummyHash);

  if (!user || !notExpired || !validCode) {
    return { errors: { code: 'Code invalide ou expiré.' }, reset: false };
  }

  await userModel.markResetCodeUsed(user.id);
  const passwordHash = await passwordService.hash(password);
  await userModel.updatePassword(user.id, passwordHash);
  return { errors: {}, reset: true };
}

async function getActiveResetCode(email) {
  const user = await userModel.findByEmail(text(email));
  if (!user) return null;
  const record = await userModel.findResetCodeByUserId(user.id);
  if (!record || record.used_at || new Date(record.expires_at).getTime() <= Date.now()) {
    return null;
  }
  const code = passwordService.decryptCode(record.code_encrypted);
  if (!code) return null;
  return { code, expiresAt: record.expires_at };
}

module.exports = { register, authenticate, changePassword, requestPasswordReset, resetPassword, getActiveResetCode };
