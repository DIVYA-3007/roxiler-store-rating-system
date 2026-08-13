const prisma = require('../config/prisma');

const getStoresForUser = async (req, res, next) => {
  try {
    const { search, sortBy = 'name', sortOrder = 'asc' } = req.query;
    const userId = req.user ? req.user.userId : null;

    const whereClause = {};

    if (search && search.trim() !== '') {
      const query = search.trim();
      whereClause.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { address: { contains: query, mode: 'insensitive' } }
      ];
    }

    const stores = await prisma.store.findMany({
      where: whereClause,
      include: {
        ratings: {
          select: {
            id: true,
            rating: true,
            userId: true,
            updatedAt: true
          }
        }
      }
    });

    const formattedStores = stores.map(store => {
      let overallRating = 0;
      if (store.ratings.length > 0) {
        const sum = store.ratings.reduce((acc, curr) => acc + curr.rating, 0);
        overallRating = Number((sum / store.ratings.length).toFixed(1));
      }

      // Check if logged-in user submitted a rating
      let userSubmittedRating = null;
      let userRatingId = null;
      if (userId) {
        const existingRating = store.ratings.find(r => r.userId === userId);
        if (existingRating) {
          userSubmittedRating = existingRating.rating;
          userRatingId = existingRating.id;
        }
      }

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        overallRating,
        totalRatings: store.ratings.length,
        userSubmittedRating,
        userRatingId
      };
    });

    // Custom sorting
    if (sortBy === 'rating' || sortBy === 'overallRating') {
      formattedStores.sort((a, b) => {
        return sortOrder.toLowerCase() === 'asc'
          ? a.overallRating - b.overallRating
          : b.overallRating - a.overallRating;
      });
    } else {
      const validFields = ['name', 'address'];
      const field = validFields.includes(sortBy) ? sortBy : 'name';
      formattedStores.sort((a, b) => {
        let valA = (a[field] || '').toLowerCase();
        let valB = (b[field] || '').toLowerCase();
        if (valA < valB) return sortOrder.toLowerCase() === 'asc' ? -1 : 1;
        if (valA > valB) return sortOrder.toLowerCase() === 'asc' ? 1 : -1;
        return 0;
      });
    }

    res.status(200).json({
      success: true,
      message: 'Stores list retrieved',
      data: formattedStores
    });
  } catch (error) {
    next(error);
  }
};

const getStoreById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user ? req.user.userId : null;

    const store = await prisma.store.findUnique({
      where: { id },
      include: {
        ratings: {
          select: {
            id: true,
            rating: true,
            userId: true,
            createdAt: true
          }
        }
      }
    });

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Store not found.'
      });
    }

    let overallRating = 0;
    if (store.ratings.length > 0) {
      const sum = store.ratings.reduce((acc, curr) => acc + curr.rating, 0);
      overallRating = Number((sum / store.ratings.length).toFixed(1));
    }

    let userSubmittedRating = null;
    if (userId) {
      const existingRating = store.ratings.find(r => r.userId === userId);
      if (existingRating) {
        userSubmittedRating = existingRating.rating;
      }
    }

    res.status(200).json({
      success: true,
      message: 'Store details retrieved',
      data: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        overallRating,
        totalRatings: store.ratings.length,
        userSubmittedRating
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStoresForUser,
  getStoreById
};
