const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/ratingController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');
const { validateSubmitRating } = require('../middleware/validationMiddleware');

// Rating routes (Only USER role can submit or modify ratings)
router.post(
  '/:storeId/ratings',
  authMiddleware,
  roleMiddleware('USER'),
  validateSubmitRating,
  ratingController.submitRating
);

router.put(
  '/:storeId/ratings',
  authMiddleware,
  roleMiddleware('USER'),
  validateSubmitRating,
  ratingController.modifyRating
);

module.exports = router;
