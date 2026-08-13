const express = require('express');
const router = express.Router();
const ownerController = require('../controllers/ownerController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Store Owner routes (STORE_OWNER role only)
router.use(authMiddleware, roleMiddleware('STORE_OWNER'));

router.get('/dashboard', ownerController.getOwnerDashboard);
router.get('/ratings', ownerController.getOwnerRatings);

module.exports = router;
