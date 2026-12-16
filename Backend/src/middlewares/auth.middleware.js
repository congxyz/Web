const { verifyAccessToken } = require('../utils/jwt.util');
const { AppError } = require('./error.middleware');
const userModel = require('../models/user.model');

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

async function authenticate(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      throw new AppError('Vui lòng đăng nhập để thực hiện thao tác này.', 401, 'UNAUTHORIZED');
    }

    const decoded = verifyAccessToken(token);
    const user = await userModel.findById(decoded.id);
    if (!user) {
      throw new AppError('Tài khoản không tồn tại hoặc đã bị xóa.', 401, 'USER_NOT_FOUND');
    }

    req.user = user;
    req.tokenPayload = decoded;
    next();
  } catch (err) {
    next(err);
  }
}

async function optionalAuthenticate(req, _res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) return next();

    const decoded = verifyAccessToken(token);
    const user = await userModel.findById(decoded.id);
    if (user) {
      req.user = user;
      req.tokenPayload = decoded;
    }
    next();
  } catch (_err) {
    // Ignore invalid/expired token on optional endpoints and continue as guest
    next();
  }
}

function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Vui lòng đăng nhập trước.', 401, 'UNAUTHORIZED'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError('Bạn không có quyền truy cập chức năng này.', 403, 'FORBIDDEN')
      );
    }
    return next();
  };
}

module.exports = {
  authenticate,
  optionalAuthenticate,
  authorize
};
