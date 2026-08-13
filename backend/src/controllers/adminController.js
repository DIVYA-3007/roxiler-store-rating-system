const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');

const getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalStores = await prisma.store.count();
    const totalRatings = await prisma.rating.count();

    res.status(200).json({
      success: true,
      message: 'Admin dashboard statistics retrieved',
      data: {
        totalUsers,
        totalStores,
        totalRatings
      }
    });
  } catch (error) {
    next(error);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const { search, role, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const whereClause = {};

    if (search && search.trim() !== '') {
      const query = search.trim();
      whereClause.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { email: { contains: query, mode: 'insensitive' } },
        { address: { contains: query, mode: 'insensitive' } }
      ];
    }

    if (role && ['ADMIN', 'USER', 'STORE_OWNER'].includes(role.toUpperCase())) {
      whereClause.role = role.toUpperCase();
    }

    const validSortFields = ['name', 'email', 'address', 'role', 'createdAt'];
    const orderByField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const orderDirection = sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc';

    const users = await prisma.user.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
        store: {
          select: {
            id: true,
            name: true,
            ratings: {
              select: {
                rating: true
              }
            }
          }
        }
      },
      orderBy: {
        [orderByField]: orderDirection
      }
    });

    // Format response to include average rating if store owner
    const formattedUsers = users.map(user => {
      let storeRating = null;
      if (user.role === 'STORE_OWNER' && user.store) {
        const ratings = user.store.ratings;
        if (ratings.length > 0) {
          const sum = ratings.reduce((acc, curr) => acc + curr.rating, 0);
          storeRating = Number((sum / ratings.length).toFixed(1));
        } else {
          storeRating = 0;
        }
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
        createdAt: user.createdAt,
        store: user.store ? { id: user.store.id, name: user.store.name } : null,
        storeRating
      };
    });

    res.status(200).json({
      success: true,
      message: 'Users list retrieved successfully',
      data: formattedUsers
    });
  } catch (error) {
    next(error);
  }
};

const createUser = async (req, res, next) => {
  try {
    const { name, email, password, address, role = 'USER' } = req.body;

    const existingUser = await prisma.user.findUnique({
      where: { email: email.trim().toLowerCase() }
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email address already exists.'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: hashedPassword,
        address: address.trim(),
        role: role.toUpperCase()
      },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true
      }
    });

    res.status(201).json({
      success: true,
      message: `${user.role} created successfully`,
      data: user
    });
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
        store: {
          select: {
            id: true,
            name: true,
            email: true,
            address: true,
            ratings: {
              select: {
                rating: true,
                user: {
                  select: { name: true, email: true }
                }
              }
            }
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    let storeDetails = null;
    if (user.role === 'STORE_OWNER' && user.store) {
      const ratings = user.store.ratings;
      let averageRating = 0;
      if (ratings.length > 0) {
        const sum = ratings.reduce((acc, curr) => acc + curr.rating, 0);
        averageRating = Number((sum / ratings.length).toFixed(1));
      }

      storeDetails = {
        id: user.store.id,
        name: user.store.name,
        email: user.store.email,
        address: user.store.address,
        averageRating,
        totalRatings: ratings.length
      };
    }

    res.status(200).json({
      success: true,
      message: 'User details retrieved',
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
        createdAt: user.createdAt,
        store: storeDetails
      }
    });
  } catch (error) {
    next(error);
  }
};

const getStores = async (req, res, next) => {
  try {
    const { search, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    const whereClause = {};

    if (search && search.trim() !== '') {
      const query = search.trim();
      whereClause.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { email: { contains: query, mode: 'insensitive' } },
        { address: { contains: query, mode: 'insensitive' } }
      ];
    }

    const stores = await prisma.store.findMany({
      where: whereClause,
      include: {
        owner: {
          select: { id: true, name: true, email: true }
        },
        ratings: {
          select: { rating: true }
        }
      }
    });

    // Compute average ratings for each store
    const formattedStores = stores.map(store => {
      let overallRating = 0;
      if (store.ratings.length > 0) {
        const sum = store.ratings.reduce((acc, curr) => acc + curr.rating, 0);
        overallRating = Number((sum / store.ratings.length).toFixed(1));
      }
      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        owner: store.owner,
        overallRating,
        totalRatings: store.ratings.length,
        createdAt: store.createdAt
      };
    });

    // Custom sorting for computed overallRating if requested
    if (sortBy === 'rating' || sortBy === 'overallRating') {
      formattedStores.sort((a, b) => {
        return sortOrder.toLowerCase() === 'asc'
          ? a.overallRating - b.overallRating
          : b.overallRating - a.overallRating;
      });
    } else {
      const validFields = ['name', 'email', 'address', 'createdAt'];
      const field = validFields.includes(sortBy) ? sortBy : 'createdAt';
      formattedStores.sort((a, b) => {
        let valA = a[field] || '';
        let valB = b[field] || '';
        if (typeof valA === 'string') valA = valA.toLowerCase();
        if (typeof valB === 'string') valB = valB.toLowerCase();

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

const createStore = async (req, res, next) => {
  try {
    const { name, email, address, ownerId } = req.body;

    const existingStoreEmail = await prisma.store.findUnique({
      where: { email: email.trim().toLowerCase() }
    });

    if (existingStoreEmail) {
      return res.status(409).json({
        success: false,
        message: 'A store with this email already exists.'
      });
    }

    // Verify owner exists and has STORE_OWNER role
    const owner = await prisma.user.findUnique({
      where: { id: ownerId },
      include: { store: true }
    });

    if (!owner) {
      return res.status(404).json({
        success: false,
        message: 'Specified store owner user was not found.'
      });
    }

    if (owner.role !== 'STORE_OWNER') {
      return res.status(400).json({
        success: false,
        message: 'The selected user does not have the STORE_OWNER role.'
      });
    }

    if (owner.store) {
      return res.status(409).json({
        success: false,
        message: 'This Store Owner already owns a store. One STORE_OWNER can own only one store.'
      });
    }

    const newStore = await prisma.store.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        address: address.trim(),
        ownerId: owner.id
      },
      include: {
        owner: {
          select: { id: true, name: true, email: true }
        }
      }
    });

    res.status(201).json({
      success: true,
      message: 'Store created successfully',
      data: newStore
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  createUser,
  getUserById,
  getStores,
  createStore
};
