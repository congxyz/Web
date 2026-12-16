const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const apiRouter = require('./routes');
const { requestLogger } = require('./middlewares/logger.middleware');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middleware');

const app = express();

// =========================================================================
// EXPRESS PIPELINE (Order matters!)
// 1. Security headers (Helmet)
// 2. CORS policy
// 3. Body parsing (JSON & URL-encoded)
// 4. Request logging middleware
// 5. Static Frontend hosting (/Frontend & root redirect)
// 6. API Routers (/api/users, /api/smartphones, /api/laptops, /api/orders, /api/products)
// 7. 404 Not Found middleware (for unmatched /api/*)
// 8. Global Error Handling middleware
// =========================================================================

// 1. Security Headers
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

// 2. CORS
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.corsOrigins === '*') return callback(null, true);
      if (env.corsOrigins.includes(origin) || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// 3. Body Parsers
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// 4. Request Logger Middleware
app.use(requestLogger);

// 5. Serve Frontend static files directly so both http://localhost:5000/Frontend/index.html and Live Server work
const frontendDir = path.resolve(__dirname, '../../Frontend');
app.use('/Frontend', express.static(frontendDir));
app.get('/', (_req, res) => {
  res.redirect('/Frontend/index.html');
});

// 6. Domain API Routers
app.use('/api', apiRouter);

// 7. 404 Handler for unmatched API endpoints
app.use('/api', notFoundHandler);

// 8. Centralized Error Handler Middleware
app.use(errorHandler);

module.exports = app;
