const { Pool } = require('pg');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Determine if we should use SQLite
const usePostgres = !!(process.env.DATABASE_URL || process.env.PGHOST);
let pool = null;
let sqliteDb = null;

if (usePostgres) {
  console.log('Database Configuration: Using PostgreSQL.');
  const config = process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        user: process.env.PGUSER,
        host: process.env.PGHOST,
        database: process.env.PGDATABASE,
        password: process.env.PGPASSWORD,
        port: parseInt(process.env.PGPORT || '5432'),
      };
  pool = new Pool(config);
} else {
  const dbPath = path.join(__dirname, 'attendiq.sqlite');
  console.log(`Database Configuration: Using SQLite (Fallback). File: ${dbPath}`);
  sqliteDb = new sqlite3.Database(dbPath);
  // Enable foreign keys
  sqliteDb.run('PRAGMA foreign_keys = ON;');
}

/**
 * Execute a SQL query with parameters.
 * @param {string} text SQL statement, using $1, $2 for placeholders
 * @param {Array} params binding values
 * @returns {Promise<{rows: Array}>}
 */
async function query(text, params = []) {
  if (!usePostgres) {
    // Translate PG parameter bindings ($1, $2, etc.) to SQLite bindings (?, ?, etc.)
    const sqliteText = text.replace(/\$\d+/g, '?');
    return new Promise((resolve, reject) => {
      sqliteDb.all(sqliteText, params, (err, rows) => {
        if (err) {
          console.error('SQLite query error:', err, 'Query:', sqliteText);
          reject(err);
        } else {
          resolve({ rows });
        }
      });
    });
  } else {
    try {
      return await pool.query(text, params);
    } catch (err) {
      console.error('PostgreSQL query error:', err, 'Query:', text);
      throw err;
    }
  }
}

/**
 * Initialize database tables using schema files.
 */
async function initDb() {
  if (!usePostgres) {
    const schemaPath = path.join(__dirname, 'schema_sqlite.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    return new Promise((resolve, reject) => {
      sqliteDb.exec(schema, (err) => {
        if (err) {
          console.error('Failed to initialize SQLite schema:', err);
          reject(err);
        } else {
          console.log('SQLite database schema initialized.');
          resolve();
        }
      });
    });
  } else {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    await pool.query(schema);
    console.log('PostgreSQL database schema initialized.');
  }
}

module.exports = {
  query,
  initDb,
  isSQLite: !usePostgres,
};
