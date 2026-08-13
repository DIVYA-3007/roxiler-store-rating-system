const express = require('express');
const router = express.Router();
const storeController = require('../controllers/storeController');
const authMiddleware = require('../middleware/authMiddleware');

// Store listings accessible by authenticated users
router.get('/', authMiddleware, storeController.getStoresForUser);
router.get('/:id', authMiddleware, storeController.getStoreById);

module.exports = router;
