const orderModel = require('../models/order.model');
const env = require('../config/env');
const { AppError, asyncHandler } = require('../middlewares/error.middleware');

const getQrSandboxConfig = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    data: {
      provider: 'VietQR Sandbox',
      bankId: env.qrSandbox.bankId,
      accountNo: env.qrSandbox.accountNo,
      accountName: env.qrSandbox.accountName,
      template: env.qrSandbox.template
    }
  });
});

const confirmQrPayment = asyncHandler(async (req, res) => {
  const { transactionRef } = req.body || {};
  const updated = await orderModel.confirmQrPayment(req.params.idOrCode, { transactionRef });
  if (!updated) {
    throw new AppError('Không tìm thấy đơn hàng.', 404, 'ORDER_NOT_FOUND');
  }
  res.json({
    success: true,
    message: 'Đã xác nhận thanh toán QR (Sandbox) thành công.',
    data: updated
  });
});

const createOrder = asyncHandler(async (req, res) => {
  const order = await orderModel.createOrder(req.body, req.user || null);
  res.status(201).json({
    success: true,
    message: 'Đặt hàng thành công!',
    data: order
  });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const { status = 'all' } = req.query;
  const orders = await orderModel.findByUserId(req.user.id, req.user.email, { status });
  res.json({
    success: true,
    data: orders
  });
});

const listAllOrders = asyncHandler(async (req, res) => {
  const { status = 'all', month = 'all', exactDate = '', paymentMethod = 'all', search = '' } = req.query;
  const result = await orderModel.findAllAdmin({ status, month, exactDate, paymentMethod, search });
  res.json({
    success: true,
    data: result
  });
});

const getOrderDetail = asyncHandler(async (req, res) => {
  const order = await orderModel.findByIdOrCode(req.params.idOrCode);
  if (!order) {
    throw new AppError('Không tìm thấy đơn hàng.', 404, 'ORDER_NOT_FOUND');
  }

  const isOwner =
    req.user.role === 'admin' ||
    order.userId === req.user.id ||
    String(order.email).toLowerCase() === String(req.user.email).toLowerCase();

  if (!isOwner) {
    throw new AppError('Bạn không có quyền xem đơn hàng này.', 403, 'FORBIDDEN');
  }

  res.json({
    success: true,
    data: order
  });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { orderStatus, paymentStatus, statusNote } = req.body;
  const updated = await orderModel.updateStatus(req.params.idOrCode, {
    orderStatus,
    paymentStatus,
    statusNote
  });
  if (!updated) {
    throw new AppError('Không tìm thấy đơn hàng.', 404, 'ORDER_NOT_FOUND');
  }
  res.json({
    success: true,
    message: 'Đã cập nhật trạng thái đơn hàng.',
    data: updated
  });
});

const bulkUpdateOrderStatus = asyncHandler(async (req, res) => {
  const { ids, orderStatus, paymentStatus } = req.body || {};
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new AppError('Vui lòng chọn ít nhất một đơn hàng.', 400, 'VALIDATION_ERROR');
  }
  const updated = [];
  for (const id of ids) {
    const resOrder = await orderModel.updateStatus(id, { orderStatus, paymentStatus });
    if (resOrder) updated.push(resOrder);
  }
  res.json({
    success: true,
    message: `Đã cập nhật ${updated.length} đơn hàng.`,
    data: updated
  });
});

const cancelMyOrder = asyncHandler(async (req, res) => {
  const result = await orderModel.cancelByUser(req.params.idOrCode, req.user);
  if (result.error === 'NOT_FOUND') {
    throw new AppError('Không tìm thấy đơn hàng.', 404, 'ORDER_NOT_FOUND');
  }
  if (result.error === 'FORBIDDEN') {
    throw new AppError('Bạn không có quyền hủy đơn hàng này.', 403, 'FORBIDDEN');
  }
  if (result.error === 'NOT_CANCELLABLE') {
    throw new AppError('Đơn hàng đã giao hoặc đã hủy trước đó, không thể hủy.', 400, 'NOT_CANCELLABLE');
  }
  res.json({
    success: true,
    message: `Đã hủy đơn hàng ${result.order.code}.`,
    data: result.order
  });
});

const deleteOrder = asyncHandler(async (req, res) => {
  const ok = await orderModel.deleteOrder(req.params.idOrCode);
  if (!ok) {
    throw new AppError('Không tìm thấy đơn hàng.', 404, 'ORDER_NOT_FOUND');
  }
  res.json({
    success: true,
    message: 'Đã xóa đơn hàng.'
  });
});

const bulkDeleteOrders = asyncHandler(async (req, res) => {
  const { ids } = req.body || {};
  if (!Array.isArray(ids) || ids.length === 0) {
    throw new AppError('Vui lòng chọn ít nhất một đơn hàng để xóa.', 400, 'VALIDATION_ERROR');
  }
  let removed = 0;
  for (const id of ids) {
    const ok = await orderModel.deleteOrder(id);
    if (ok) removed += 1;
  }
  res.json({
    success: true,
    message: `Đã xóa vĩnh viễn ${removed} đơn hàng.`,
    data: { removed }
  });
});

// ---------- Order Notes (Customer -> Admin) ----------
const addShipperComment = asyncHandler(async (req, res) => {
  const order = await orderModel.findByIdOrCode(req.params.idOrCode);
  if (!order) {
    throw new AppError('Không tìm thấy đơn hàng.', 404, 'ORDER_NOT_FOUND');
  }
  const authorName =
    (req.body.shipperName && String(req.body.shipperName).trim()) ||
    (req.user && req.user.fullName) ||
    order.customerName ||
    'Khách hàng';
  const authorCode =
    (req.body.shipperCode && String(req.body.shipperCode).trim()) ||
    (req.user && req.user.customerCode) ||
    '';

  const comment = await orderModel.createShipperComment(order.id, order.code, {
    ...req.body,
    shipperName: authorName,
    shipperCode: authorCode
  });
  res.status(201).json({
    success: true,
    message: `Đã gửi ghi chú về đơn ${order.code}.`,
    data: comment
  });
});

const deleteShipperComment = asyncHandler(async (req, res) => {
  const ok = await orderModel.deleteShipperComment(Number(req.params.commentId));
  if (!ok) {
    throw new AppError('Không tìm thấy ghi chú.', 404, 'COMMENT_NOT_FOUND');
  }
  res.json({
    success: true,
    message: 'Đã xóa ghi chú đơn hàng.'
  });
});

const acknowledgeShipperComment = asyncHandler(async (req, res) => {
  const updated = await orderModel.acknowledgeShipperComment(Number(req.params.commentId));
  if (!updated) {
    throw new AppError('Không tìm thấy ghi chú.', 404, 'COMMENT_NOT_FOUND');
  }
  res.json({
    success: true,
    message: 'Admin đã xác nhận tiếp nhận ghi chú.',
    data: updated
  });
});

// ---------- Overview Stats ----------
const getOverviewStats = asyncHandler(async (_req, res) => {
  const stats = await orderModel.getOverviewStats();
  res.json({
    success: true,
    data: stats
  });
});

module.exports = {
  getQrSandboxConfig,
  confirmQrPayment,
  createOrder,
  getMyOrders,
  listAllOrders,
  getOrderDetail,
  updateOrderStatus,
  bulkUpdateOrderStatus,
  cancelMyOrder,
  deleteOrder,
  bulkDeleteOrders,
  addShipperComment,
  deleteShipperComment,
  acknowledgeShipperComment,
  getOverviewStats
};
