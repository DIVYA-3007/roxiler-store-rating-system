const prisma = require('../config/prisma');

const getOwnerDashboard = async (req, res, next) => {
  try {
    const ownerId = req.user.userId;

    const store = await prisma.store.findUnique({
      where: { ownerId },
      include: {
        ratings: {
          select: { rating: true }
        }
      }
    });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'No store found registered under this Store Owner.'
      });
    }

    let averageRating = 0;
    if (store.ratings.length > 0) {
      const sum = store.ratings.reduce((acc, curr) => acc + curr.rating, 0);
      averageRating = Number((sum / store.ratings.length).toFixed(1));
    }

    res.status(200).json({
      success: true,
      message: 'Store owner dashboard retrieved',
      data: {
        store: {
          id: store.id,
          name: store.name,
          email: store.email,
          address: store.address,
          averageRating,
          totalRatings: store.ratings.length
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

const getOwnerRatings = async (req, res, next) => {
  try {
    const ownerId = req.user.userId;

    const store = await prisma.store.findUnique({
      where: { ownerId },
      select: { id: true, name: true }
    });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'No store found registered under this Store Owner.'
      });
    }

    const ratings = await prisma.rating.findMany({
      where: { storeId: store.id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            address: true
          }
        }
      },
      orderBy: {
        updatedAt: 'desc'
      }
    });

    const formattedRatings = ratings.map(r => ({
      ratingId: r.id,
      rating: r.rating,
      submittedAt: r.updatedAt,
      user: {
        id: r.user.id,
        name: r.user.name,
        email: r.user.email,
        address: r.user.address
      }
    }));

    res.status(200).json({
      success: true,
      message: 'Store ratings list retrieved',
      data: {
        storeName: store.name,
        ratings: formattedRatings
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOwnerDashboard,
  getOwnerRatings
};
