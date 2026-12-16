function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const userTag = req.user ? ` [user:${req.user.id}/${req.user.role}]` : '';
    console.log(
      `[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)${userTag}`
    );
  });
  next();
}

module.exports = { requestLogger };
