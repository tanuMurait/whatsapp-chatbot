const express = require('express');
const AuthController = require('../controllers/authController');
const { requireAuth, requireRole } = require('../middlewares/authMiddleware');
const { requireFields } = require('../middlewares/validateMiddleware');

const router = express.Router();

router.post('/register', requireFields(['full_name', 'email', 'password']), AuthController.register);
router.post('/login', requireFields(['email', 'password']), AuthController.login);
router.post('/forgot-password', requireFields(['email']), AuthController.forgotPassword);
router.post(
  '/reset-password',
  requireFields(['email', 'reset_code', 'new_password']),
  AuthController.resetPassword
);

router.get('/me', requireAuth, AuthController.me);
router.put('/profile', requireAuth, requireFields(['full_name']), AuthController.updateProfile);
router.put(
  '/password',
  requireAuth,
  requireFields(['current_password', 'new_password']),
  AuthController.changePassword
);

router.get('/users', requireAuth, requireRole('Admin'), AuthController.listUsers);
router.patch('/users/:id', requireAuth, requireRole('Admin'), AuthController.updateUserRoleAndStatus);
router.get('/logs', requireAuth, AuthController.listAuthLogs);

module.exports = router;
