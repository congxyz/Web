const app = require('./app');
const env = require('./config/env');
const { pool, testConnection } = require('./config/database');

async function startServer() {
  try {
    const dbInfo = await testConnection();
    console.log(`[PostgreSQL] Connected to database "${dbInfo.db}" at ${dbInfo.now}`);
    // Ensure payment_type CHECK constraint allows 'qr' on existing databases
    await pool
      .query(
        `ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_type_check;
         ALTER TABLE orders ADD CONSTRAINT orders_payment_type_check CHECK (payment_type IN ('qr', 'cod', 'card', 'bank'));`
      )
      .catch(() => {});
  } catch (err) {
    console.warn(
      `[PostgreSQL] Warning: Could not connect immediately (${err.message}). Make sure PostgreSQL is running and run "npm run db:seed".`
    );
  }

  const server = app.listen(env.port, () => {
    console.log(`[CTTSHOP Backend] Server running at http://localhost:${env.port}`);
    console.log(`[CTTSHOP Storefront] Open http://localhost:${env.port}/Frontend/index.html`);
    console.log(`[CTTSHOP API Health] http://localhost:${env.port}/api/health`);
  });

  const shutdown = async (signal) => {
    console.log(`\n[CTTSHOP Backend] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await pool.end().catch(() => {});
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
