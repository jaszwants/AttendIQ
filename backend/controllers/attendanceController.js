const db = require('../config/db');
const aiService = require('../services/aiService');

// Get attendance status for all employees for a specific date
exports.getAttendanceByDate = async (req, res) => {
  const { date } = req.query;
  if (!date) {
    return res.status(400).json({ error: 'Date parameter is required (YYYY-MM-DD)' });
  }

  try {
    const sql = `
      SELECT 
        e.id AS employee_id, 
        e.name, 
        e.email, 
        e.department, 
        e.role, 
        a.id AS log_id, 
        a.status, 
        a.date
      FROM employees e
      LEFT JOIN attendance_logs a ON e.id = a.employee_id AND a.date = $1
      ORDER BY e.name ASC
    `;
    const { rows } = await db.query(sql, [date]);
    
    // Map null status to 'Unmarked' for easier frontend consumption
    const roster = rows.map(r => ({
      ...r,
      status: r.status || 'Unmarked',
      date: r.date || date
    }));

    res.json(roster);
  } catch (error) {
    console.error('Error fetching attendance by date:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Batch save or update attendance logs
exports.saveAttendance = async (req, res) => {
  const { date, logs } = req.body; // logs: [{ employee_id: 1, status: 'Present'|'Absent'|'Leave' }]
  if (!date || !Array.isArray(logs)) {
    return res.status(400).json({ error: 'Date and logs array are required' });
  }

  try {
    // We run queries sequentially inside a transaction wrapper if needed, or simply map promises.
    // For SQLite and PostgreSQL, standard UPSERT is supported.
    const upsertSql = `
      INSERT INTO attendance_logs (employee_id, date, status, updated_at) 
      VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
      ON CONFLICT(employee_id, date) 
      DO UPDATE SET status = EXCLUDED.status, updated_at = CURRENT_TIMESTAMP
    `;

    for (const log of logs) {
      await db.query(upsertSql, [log.employee_id, date, log.status]);

      // If marked as 'Absent', check if we need to trigger an AI follow-up call placeholder
      if (log.status === 'Absent') {
        try {
          await aiService.queueAutoCall(log.employee_id, date);
        } catch (callErr) {
          console.error(`AI call queuing failed for employee ${log.employee_id}:`, callErr);
          // Don't crash the attendance saving if call queuing fails
        }
      } else {
        // If they were marked absent before and now changed to Present/Leave,
        // we can cancel or clear pending calls for this date if applicable
        await aiService.cancelPendingCall(log.employee_id, date);
      }
    }

    res.json({ message: 'Attendance records updated successfully' });
  } catch (error) {
    console.error('Error saving attendance:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
