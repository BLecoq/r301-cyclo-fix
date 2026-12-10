const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESET_CODE_REGEX = /^\d{6}$/;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidEmail(email) {
  return isNonEmptyString(email) && EMAIL_REGEX.test(email.trim());
}

function isValidPassword(password) {
  if (typeof password !== 'string') return false;
  if (password.length < 10) return false;
  return /\d/.test(password);
}

function isValidResetCode(code) {
  return isNonEmptyString(code) && RESET_CODE_REGEX.test(code.trim());
}

function validateRegistration({ firstName, lastName, email, password }) {
  const errors = [];

  if (!isNonEmptyString(firstName)) errors.push('Le prénom est obligatoire.');
  if (!isNonEmptyString(lastName)) errors.push('Le nom est obligatoire.');
  if (!isValidEmail(email)) errors.push('L’adresse email est invalide.');
  if (!isValidPassword(password)) {
    errors.push('Le mot de passe doit contenir au moins 10 caractères et au moins un chiffre.');
  }

  return errors;
}

function validateLogin({ email, password }) {
  if (!isValidEmail(email) || !isNonEmptyString(password)) {
    return ['Identifiants invalides.'];
  }

  return [];
}

function validatePasswordChange({ currentPassword, newPassword }) {
  const errors = [];

  if (!isNonEmptyString(currentPassword)) errors.push('Le mot de passe actuel est obligatoire.');
  if (!isValidPassword(newPassword)) {
    errors.push('Le nouveau mot de passe doit contenir au moins 10 caractères et au moins un chiffre.');
  }

  return errors;
}

function validatePasswordReset({ email, code, newPassword }) {
  const errors = [];

  if (!isValidEmail(email)) errors.push('L’adresse email est invalide.');
  if (!isValidResetCode(code)) errors.push('Le code de vérification doit contenir 6 chiffres.');
  if (!isValidPassword(newPassword)) {
    errors.push('Le nouveau mot de passe doit contenir au moins 10 caractères et au moins un chiffre.');
  }

  return errors;
}

module.exports = {
  isNonEmptyString,
  isValidEmail,
  isValidPassword,
  isValidResetCode,
  validateRegistration,
  validateLogin,
  validatePasswordChange,
  validatePasswordReset
};