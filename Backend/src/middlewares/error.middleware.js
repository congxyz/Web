class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

function notFoundHandler(req, res, next) {
  next(new AppError(`Không tìm thấy endpoint: ${req.method} ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND'));
}

function mapDatabaseError(err) {
  switch (err.code) {
    case '23505':
      return new AppError('Dữ liệu đã tồn tại trong hệ thống (trùng giá trị duy nhất).', 409, 'DUPLICATE_VALUE', err.detail);
    case '23503':
      return new AppError('Dữ liệu liên kết không tồn tại hoặc đang được tham chiếu.', 400, 'FOREIGN_KEY_VIOLATION', err.detail);
    case '23514':
      return new AppError('Dữ liệu không thỏa mãn điều kiện ràng buộc của hệ thống.', 400, 'CHECK_VIOLATION', err.detail);
    case '22P02':
      return new AppError('Định dạng tham số không hợp lệ.', 400, 'INVALID_SYNTAX');
    case 'ECONNREFUSED':
      return new AppError('Không thể kết nối đến cơ sở dữ liệu PostgreSQL.', 503, 'DB_UNAVAILABLE');
    default:
      return null;
  }
}

function errorHandler(err, req, res, _next) {
  let normalized = err;

  if (err && err.type === 'entity.parse.failed') {
    normalized = new AppError('JSON trong request body không hợp lệ.', 400, 'INVALID_JSON');
  } else if (err && err.name === 'JsonWebTokenError') {
    normalized = new AppError('Token xác thực không hợp lệ.', 401, 'INVALID_TOKEN');
  } else if (err && err.name === 'TokenExpiredError') {
    normalized = new AppError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401, 'TOKEN_EXPIRED');
  } else if (err && err.code && !err.isOperational) {
    const dbErr = mapDatabaseError(err);
    if (dbErr) normalized = dbErr;
  }

  const statusCode = normalized.statusCode || 500;
  const payload = {
    success: false,
    code: normalized.code || 'INTERNAL_ERROR',
    message: normalized.isOperational ? normalized.message : 'Đã xảy ra lỗi hệ thống nội bộ.'
  };

  if (normalized.details) {
    payload.details = normalized.details;
  }

  if (process.env.NODE_ENV === 'development' && !normalized.isOperational) {
    payload.debug = err.message;
  }

  if (statusCode >= 500) {
    console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err);
  }

  res.status(statusCode).json(payload);
}

module.exports = {
  AppError,
  asyncHandler,
  notFoundHandler,
  errorHandler
};
