const express = require('express');
const userRoutes = require('./user.routes');
const smartphoneRoutes = require('./smartphone.routes');
const laptopRoutes = require('./laptop.routes');
const productRoutes = require('./product.routes');
const orderRoutes = require('./order.routes');
const aiRoutes = require('./ai.routes');
const { testConnection } = require('../config/database');

const router = express.Router();

router.get('/health', async (_req, res) => {
  try {
    const dbInfo = await testConnection();
    res.json({
      success: true,
      service: 'CTTSHOP Backend API',
      database: dbInfo.db,
      timestamp: dbInfo.now
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      service: 'CTTSHOP Backend API',
      message: 'PostgreSQL chưa kết nối được.',
      error: err.message
    });
  }
});

// Full Domain Routers
router.use('/users', userRoutes);
router.use('/auth', userRoutes); // Convenient alias for /api/auth/login & /api/auth/register
router.use('/smartphones', smartphoneRoutes);
router.use('/laptops', laptopRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);
router.use('/ai', aiRoutes);

module.exports = router;
