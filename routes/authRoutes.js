const express = require('express');
const AuthController = require('../controllers/authController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { requireFields } = require('../middlewares/validateMiddleware');

const router = express.Router();

router.post('/register', requireFields(['full_name', 'email', 'password']), AuthController.register);
router.post('/login', requireFields(['email', 'password']), AuthController.login);
router.get('/me', requireAuth, AuthController.me);

module.exports = router;
