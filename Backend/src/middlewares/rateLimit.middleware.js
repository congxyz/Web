const { AppError } = require('./error.middleware');

function createRateLimiter({ windowMs = 15 * 60 * 1000, max = 60, message = 'Quá nhiều yêu cầu, vui lòng thử lại sau.' } = {}) {
  const hits = new Map();

  return (req, _res, next) => {
    const key = `${req.ip || 'local'}:${req.baseUrl}${req.path}`;
    const now = Date.now();
    const record = hits.get(key);

    if (!record || now > record.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    record.count += 1;
    if (record.count > max) {
      return next(new AppError(message, 429, 'TOO_MANY_REQUESTS'));
    }

    return next();
  };
}

module.exports = { createRateLimiter };
