const prisma = require('../config/prisma');

const submitRating = async (req, res, next) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.userId;

    // Verify store exists
    const store = await prisma.store.findUnique({
      where: { id: storeId }
    });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found.'
      });
    }

    // Check if user already submitted rating for this store
    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_storeId: {
          userId,
          storeId
        }
      }
    });

    if (existingRating) {
      return res.status(409).json({
        success: false,
        message: 'You have already rated this store. Please use modify rating to update it.'
      });
    }

    const newRating = await prisma.rating.create({
      data: {
        rating: Number(rating),
        userId,
        storeId
      }
    });

    res.status(201).json({
      success: true,
      message: 'Rating submitted successfully',
      data: newRating
    });
  } catch (error) {
    next(error);
  }
};

const modifyRating = async (req, res, next) => {
  try {
    const { storeId } = req.params;
    const { rating } = req.body;
    const userId = req.user.userId;

    // Check if rating exists
    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_storeId: {
          userId,
          storeId
        }
      }
    });

    if (!existingRating) {
      return res.status(404).json({
        success: false,
        message: 'No existing rating found to modify for this store.'
      });
    }

    const updatedRating = await prisma.rating.update({
      where: {
        id: existingRating.id
      },
      data: {
        rating: Number(rating)
      }
    });

    res.status(200).json({
      success: true,
      message: 'Rating modified successfully',
      data: updatedRating
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitRating,
  modifyRating
};
