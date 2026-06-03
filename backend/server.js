const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./config/db');
const runSeed = require('./seed');

const employeeRoutes = require('./routes/employeeRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const callLogRoutes = require('./routes/callLogRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/employees', employeeRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/calls', callLogRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    database: db.isSQLite ? 'SQLite' : 'PostgreSQL'
  });
});

// Serve frontend static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist', 'index.html'));
  });
}

// Database Initialization & Server Start
async function startServer() {
  try {
    console.log('Initializing database...');
    await db.initDb();

    // Auto-seed if SQLite and table is empty
    const checkEmp = await db.query('SELECT COUNT(*) AS count FROM employees');
    const count = parseInt(checkEmp.rows[0]?.count || '0');
    if (count === 0) {
      console.log('Database contains 0 employees. Auto-seeding realistic dummy data...');
      await runSeed();
    }

    app.listen(PORT, () => {
      console.log(`==================================================`);
      console.log(` AttendIQ Backend running on http://localhost:${PORT}`);
      console.log(` Mode: ${process.env.NODE_ENV || 'development'}`);
      console.log(` Database: ${db.isSQLite ? 'SQLite Fallback' : 'PostgreSQL'}`);
      console.log(`==================================================`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
