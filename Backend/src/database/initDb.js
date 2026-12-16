const fs = require('fs');
const path = require('path');
const { Client } = require('pg');
const env = require('../config/env');
const { pool } = require('../config/database');

async function ensureDatabaseExists() {
  if (env.db.connectionString) return;

  // Try connecting directly to target DB first (works even if database already exists or non-superuser)
  try {
    await pool.query('SELECT 1');
    console.log(`[DB Init] Connected directly to database "${env.db.database}" on port ${env.db.port}.`);
    return;
  } catch (err) {
    // 3D000 = invalid_catalog_name (database does not exist yet)
    if (err.code !== '3D000') {
      throw err;
    }
  }

  const adminClient = new Client({
    host: env.db.host,
    port: env.db.port,
    database: 'postgres',
    user: env.db.user,
    password: env.db.password,
    ssl: env.db.ssl
  });

  try {
    await adminClient.connect();
    const check = await adminClient.query(
      'SELECT datname FROM pg_database WHERE datname = $1 OR LOWER(datname) = LOWER($1)',
      [env.db.database]
    );
    if (check.rowCount === 0) {
      const safeName = env.db.database.replace(/[^a-zA-Z0-9_]/g, '');
      await adminClient.query(`CREATE DATABASE "${safeName}"`);
      console.log(`[DB Init] Created PostgreSQL database "${safeName}".`);
    } else {
      console.log(`[DB Init] Found database "${check.rows[0].datname}".`);
    }
  } finally {
    await adminClient.end();
  }
}

async function runSchema() {
  await ensureDatabaseExists();
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  await pool.query(sql);
  console.log('[DB Init] Schema applied successfully.');
}

if (require.main === module) {
  runSchema()
    .then(async () => {
      await pool.end();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error('[DB Init] Error:', err.message);
      await pool.end().catch(() => {});
      process.exit(1);
    });
}

module.exports = { ensureDatabaseExists, runSchema };
