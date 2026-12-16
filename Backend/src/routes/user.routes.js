const express = require('express');
const userController = require('../controllers/user.controller');
const { authenticate, authorize } = require('../middlewares/auth.middleware');
const {
  validateRegister,
  validateLogin,
  validateChangePassword
} = require('../middlewares/validate.middleware');
const { createRateLimiter } = require('../middlewares/rateLimit.middleware');

const router = express.Router();

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: 'Quá nhiều lượt đăng nhập / đăng ký. Vui lòng thử lại sau ít phút.'
});

// ================= AUTHENTICATION (Bcrypt + JWT) =================
router.post('/register', authLimiter, validateRegister, userController.register);
router.post('/login', authLimiter, validateLogin, userController.login);

// ================= AUTHENTICATED USER PROFILE & ACCOUNT =================
router.get('/me', authenticate, userController.getMe);
router.put('/me', authenticate, userController.updateMe);
router.put('/me/password', authenticate, validateChangePassword, userController.changePassword);
router.patch('/me/security', authenticate, userController.updateSecurityPrefs);

// Addresses
router.get('/me/addresses', authenticate, userController.listAddresses);
router.post('/me/addresses', authenticate, userController.createAddress);
router.patch('/me/addresses/:addressId/default', authenticate, userController.setDefaultAddress);
router.delete('/me/addresses/:addressId', authenticate, userController.deleteAddress);

// Wishlist
router.get('/me/wishlist', authenticate, userController.listWishlist);
router.post('/me/wishlist', authenticate, userController.addWishlist);
router.delete('/me/wishlist/:productId', authenticate, userController.removeWishlist);

// ================= ADMIN USER / CUSTOMER MANAGEMENT =================
router.get('/', authenticate, authorize('admin'), userController.listCustomers);
router.get('/:id', authenticate, authorize('admin'), userController.getUserById);
router.patch('/:id', authenticate, authorize('admin'), userController.updateCustomerByAdmin);
router.put('/:id', authenticate, authorize('admin'), userController.updateCustomerByAdmin);
router.delete('/:id', authenticate, authorize('admin'), userController.deleteUser);

module.exports = router;
