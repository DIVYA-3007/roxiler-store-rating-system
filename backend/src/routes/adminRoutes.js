const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const {
  validateCreateUserByAdmin,
  validateCreateStore
} = require('../middleware/validationMiddleware');

// All admin routes require ADMIN role
router.use(authMiddleware, roleMiddleware('ADMIN'));

router.get('/dashboard', adminController.getDashboardStats);
router.get('/users', adminController.getUsers);
router.post('/users', validateCreateUserByAdmin, adminController.createUser);
router.get('/users/:id', adminController.getUserById);
router.get('/stores', adminController.getStores);
router.post('/stores', validateCreateStore, adminController.createStore);

module.exports = router;
