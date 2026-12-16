const express = require('express');
const orderController = require('../controllers/order.controller');
const {
  authenticate,
  optionalAuthenticate,
  authorize
} = require('../middlewares/auth.middleware');
const {
  validateOrderPayload,
  validateOrderStatusPayload,
  validateShipperCommentPayload
} = require('../middlewares/validate.middleware');

const router = express.Router();

// ================= CHECKOUT / CREATE ORDER (Logged-in user or Guest) =================
router.post('/', optionalAuthenticate, validateOrderPayload, orderController.createOrder);

// ================= CUSTOMER OWN ORDERS =================
router.get('/my', authenticate, orderController.getMyOrders);

// ================= ADMIN ANALYTICS & BULK OPERATIONS =================
router.get('/stats/overview', authenticate, authorize('admin'), orderController.getOverviewStats);
router.patch('/bulk/status', authenticate, authorize('admin'), validateOrderStatusPayload, orderController.bulkUpdateOrderStatus);
router.post('/bulk/delete', authenticate, authorize('admin'), orderController.bulkDeleteOrders);

// ================= ADMIN ALL ORDERS =================
router.get('/', authenticate, authorize('admin'), orderController.listAllOrders);

// ================= SINGLE ORDER ACTIONS =================
router.get('/:idOrCode', authenticate, orderController.getOrderDetail);
router.patch('/:idOrCode/status', authenticate, authorize('admin'), validateOrderStatusPayload, orderController.updateOrderStatus);
router.patch('/:idOrCode/cancel', authenticate, orderController.cancelMyOrder);
router.delete('/:idOrCode', authenticate, authorize('admin'), orderController.deleteOrder);

// ================= SHIPPER -> ADMIN COMMENTS =================
router.post('/:idOrCode/shipper-comments', authenticate, validateShipperCommentPayload, orderController.addShipperComment);
router.delete('/:idOrCode/shipper-comments/:commentId', authenticate, orderController.deleteShipperComment);
router.patch('/:idOrCode/shipper-comments/:commentId/acknowledge', authenticate, authorize('admin'), orderController.acknowledgeShipperComment);

module.exports = router;
