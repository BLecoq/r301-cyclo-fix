const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESET_CODE_REGEX = /^\d{6}$/;

function text(value) {
  return typeof value === 'string' ? value : '';
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidEmail(email) {
  return isNonEmptyString(email) && EMAIL_REGEX.test(email.trim());
}

function isValidPassword(password) {
  if (typeof password !== 'string') return false;
  if (password.length < 10 || password.length > 1024) return false;
  return /\d/.test(password);
}

function isValidResetCode(code) {
  return isNonEmptyString(code) && RESET_CODE_REGEX.test(code.trim());
}

function validateRegistration({ firstName, lastName, email, password, passwordConfirmation }) {
  const errors = {};

  if (!isNonEmptyString(firstName)) errors.firstName = 'Le prénom est obligatoire.';
  else if (firstName.trim().length > 100) errors.firstName = 'Le prénom doit contenir au plus 100 caractères.';
  if (!isNonEmptyString(lastName)) errors.lastName = 'Le nom est obligatoire.';
  else if (lastName.trim().length > 100) errors.lastName = 'Le nom doit contenir au plus 100 caractères.';
  if (!isValidEmail(email) || email.trim().length > 254) errors.email = 'L’adresse email est invalide.';
  if (!password) errors.password = 'Le mot de passe est obligatoire.';
  else if (!isValidPassword(password)) errors.password = 'Le mot de passe doit contenir de 10 à 1024 caractères, dont au moins un chiffre.';
  if (password !== passwordConfirmation) errors.passwordConfirmation = 'Les deux mots de passe doivent être identiques.';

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
  text,
  isNonEmptyString,
  isValidEmail,
  isValidPassword,
  isValidResetCode,
  validateRegistration,
  validateLogin,
  validatePasswordChange,
  validatePasswordReset
};
