const { AppError } = require('./error.middleware');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegister(req, _res, next) {
  const { firstName, lastName, fullName, email, phone, password } = req.body || {};
  const errors = [];

  const resolvedName = (fullName || `${firstName || ''} ${lastName || ''}`).trim();
  if (!resolvedName) errors.push('Vui lòng nhập họ và tên.');
  if (!email || !EMAIL_RE.test(String(email).trim())) errors.push('Địa chỉ email không hợp lệ.');
  if (phone && !/^[0-9+().\s-]{8,20}$/.test(String(phone).trim())) {
    errors.push('Số điện thoại không hợp lệ.');
  }
  if (!password || String(password).length < 6) {
    errors.push('Mật khẩu phải có ít nhất 6 ký tự.');
  }

  if (errors.length > 0) {
    return next(new AppError(errors[0], 400, 'VALIDATION_ERROR', errors));
  }
  return next();
}

function validateLogin(req, _res, next) {
  const { email, password } = req.body || {};
  const errors = [];

  if (!email || !EMAIL_RE.test(String(email).trim())) errors.push('Email không hợp lệ.');
  if (!password || String(password).length < 6) errors.push('Mật khẩu không hợp lệ.');

  if (errors.length > 0) {
    return next(new AppError(errors[0], 400, 'VALIDATION_ERROR', errors));
  }
  return next();
}

function validateChangePassword(req, _res, next) {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword) {
    return next(new AppError('Vui lòng nhập mật khẩu hiện tại.', 400, 'VALIDATION_ERROR'));
  }
  if (!newPassword || String(newPassword).length < 8) {
    return next(new AppError('Mật khẩu mới cần có ít nhất 8 ký tự.', 400, 'VALIDATION_ERROR'));
  }
  return next();
}

function validateProductPayload(req, _res, next) {
  const body = req.body || {};
  const errors = [];

  if (req.method === 'POST') {
    if (!body.name || !String(body.name).trim()) errors.push('Tên sản phẩm là bắt buộc.');
    if (!body.brand || !String(body.brand).trim()) errors.push('Thương hiệu là bắt buộc.');
  }

  if (body.variants !== undefined) {
    if (!Array.isArray(body.variants) || body.variants.length === 0) {
      errors.push('Sản phẩm phải có ít nhất 1 phiên bản màu sắc / cấu hình.');
    } else {
      body.variants.forEach((v, idx) => {
        if (!v.colorName && !v.color_name) errors.push(`Phiên bản #${idx + 1} thiếu tên màu.`);
        if (!v.variantLabel && !v.variant_label && !v.storage) {
          errors.push(`Phiên bản #${idx + 1} thiếu dung lượng hoặc cấu hình.`);
        }
        const price = Number(v.listPrice ?? v.list_price ?? v.price);
        if (Number.isNaN(price) || price < 0) errors.push(`Phiên bản #${idx + 1} có giá không hợp lệ.`);
      });
    }
  }

  if (errors.length > 0) {
    return next(new AppError(errors[0], 400, 'VALIDATION_ERROR', errors));
  }
  return next();
}

function validateVariantPayload(req, _res, next) {
  const v = req.body || {};
  const errors = [];
  if (req.method === 'POST') {
    if (!v.colorName && !v.color_name) errors.push('Tên màu là bắt buộc.');
    if (!v.variantLabel && !v.variant_label && !v.storage) {
      errors.push('Dung lượng / cấu hình là bắt buộc.');
    }
    const listPrice = Number(v.listPrice ?? v.list_price ?? v.price);
    if (Number.isNaN(listPrice) || listPrice < 0) errors.push('Giá niêm yết không hợp lệ.');
  }
  if (errors.length > 0) {
    return next(new AppError(errors[0], 400, 'VALIDATION_ERROR', errors));
  }
  return next();
}

function validateOrderPayload(req, _res, next) {
  const body = req.body || {};
  const errors = [];

  const customerName = String(body.customerName || body.fullName || '').trim();
  const customerEmail = String(body.customerEmail || body.email || '').trim();
  const customerPhone = String(body.customerPhone || body.phone || '').trim();
  const shippingAddress = String(body.shippingAddress || body.fullAddress || body.address || '').trim();

  if (!customerName) errors.push('Vui lòng nhập tên người nhận.');
  if (!customerEmail || !EMAIL_RE.test(customerEmail)) errors.push('Email liên hệ không hợp lệ.');
  if (!customerPhone) errors.push('Vui lòng nhập số điện thoại người nhận.');
  if (!shippingAddress) errors.push('Vui lòng nhập địa chỉ giao hàng.');
  if (!Array.isArray(body.items) || body.items.length === 0) {
    errors.push('Đơn hàng phải có ít nhất một sản phẩm.');
  } else {
    body.items.forEach((it, idx) => {
      const qty = Number(it.qty ?? it.quantity ?? 0);
      if (!Number.isInteger(qty) || qty <= 0) {
        errors.push(`Số lượng sản phẩm #${idx + 1} không hợp lệ.`);
      }
      if (!it.variantId && !it.variant_id && !it.productId && !it.product_id && !it.slug && !it.name) {
        errors.push(`Sản phẩm #${idx + 1} thiếu thông tin định danh.`);
      }
    });
  }

  if (errors.length > 0) {
    return next(new AppError(errors[0], 400, 'VALIDATION_ERROR', errors));
  }
  return next();
}

function validateOrderStatusPayload(req, _res, next) {
  const { orderStatus, paymentStatus } = req.body || {};
  const validOrderStatuses = ['pending', 'in_transit', 'delivered', 'cancelled'];
  const validPaymentStatuses = ['pending', 'paid', 'refunded'];

  if (orderStatus && !validOrderStatuses.includes(orderStatus)) {
    return next(new AppError('Trạng thái đơn hàng không hợp lệ.', 400, 'VALIDATION_ERROR'));
  }
  if (paymentStatus && !validPaymentStatuses.includes(paymentStatus)) {
    return next(new AppError('Trạng thái thanh toán không hợp lệ.', 400, 'VALIDATION_ERROR'));
  }
  if (!orderStatus && !paymentStatus && req.body.statusNote === undefined) {
    return next(new AppError('Cần cung cấp ít nhất một trường cần cập nhật.', 400, 'VALIDATION_ERROR'));
  }
  return next();
}

function validateShipperCommentPayload(req, _res, next) {
  const { shipperName, message } = req.body || {};
  if (!shipperName || !String(shipperName).trim()) {
    return next(new AppError('Vui lòng nhập tên shipper.', 400, 'VALIDATION_ERROR'));
  }
  if (!message || !String(message).trim()) {
    return next(new AppError('Vui lòng nhập nội dung ghi chú.', 400, 'VALIDATION_ERROR'));
  }
  if (String(message).length > 500) {
    return next(new AppError('Nội dung ghi chú tối đa 500 ký tự.', 400, 'VALIDATION_ERROR'));
  }
  return next();
}

module.exports = {
  validateRegister,
  validateLogin,
  validateChangePassword,
  validateProductPayload,
  validateVariantPayload,
  validateOrderPayload,
  validateOrderStatusPayload,
  validateShipperCommentPayload
};
