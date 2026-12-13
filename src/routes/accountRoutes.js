const express = require('express');
const accountController = require('../controllers/accountController');
const { limiter } = require('../middlewares/securityMiddleware');

const router = express.Router();
const registrationLimit = limiter(30, 60 * 60 * 1000);

router.get('/comptes/nouveau', accountController.registrationForm);
router.post('/comptes', registrationLimit, accountController.register);

module.exports = router;
