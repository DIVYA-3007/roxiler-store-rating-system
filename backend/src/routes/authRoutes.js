const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const {
  validateRegister,
  validateLogin,
  validateChangePassword
} = require('../middleware/validationMiddleware');

// Public routes
router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);

// Protected auth routes
router.post('/change-password', authMiddleware, validateChangePassword, authController.changePassword);
router.post('/logout', authMiddleware, authController.logout);

module.exports = router;
