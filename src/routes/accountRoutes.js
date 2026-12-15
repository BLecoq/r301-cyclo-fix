const express = require('express');
const accountController = require('../controllers/accountController');
const { requireUser } = require('../middlewares/authMiddleware');
const { limiter } = require('../middlewares/securityMiddleware');

const router = express.Router();
const registrationLimit = limiter(30, 60 * 60 * 1000);
const loginLimit = limiter(20, 15 * 60 * 1000);

router.get('/comptes/nouveau', accountController.registrationForm);
router.post('/comptes', registrationLimit, accountController.register);

router.get('/sessions/nouvelle', accountController.loginForm);
router.post('/sessions', loginLimit, accountController.login);
router.post('/sessions/courante', accountController.logout);
router.get('/compte', requireUser, accountController.profile);

router.get('/compte/mot-de-passe', requireUser, accountController.passwordForm);
router.post('/compte/mot-de-passe', requireUser, accountController.updatePassword);

router.get('/codes-reinitialisation/nouveau', accountController.passwordResetRequestForm);
router.post('/codes-reinitialisation', accountController.requestPasswordReset);
router.get('/reinitialisations/nouvelle', accountController.passwordResetForm);
router.post('/reinitialisations', accountController.resetPassword);

router.get('/comptoir/codes-reinitialisation', accountController.comptoirResetCode);

module.exports = router;