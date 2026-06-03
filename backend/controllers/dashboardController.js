const db = require('../config/db');

exports.getDashboardStats = async (req, res) => {
  // Allow client to specify 'today's date' or fall back to server local date
  const todayStr = req.query.date || new Date().toISOString().split('T')[0];

  try {
    // 1. KPI: Total Employees
    const empCountRes = await db.query('SELECT COUNT(*) AS count FROM employees');
    const totalEmployees = parseInt(empCountRes.rows[0]?.count || '0');

    // 2. KPI: Absent Today
    const absentRes = await db.query(
      "SELECT COUNT(*) AS count FROM attendance_logs WHERE date = $1 AND status = 'Absent'",
      [todayStr]
    );
    const absentToday = parseInt(absentRes.rows[0]?.count || '0');

    // 3. KPI: Calls Pending
    const pendingCallsRes = await db.query(
      "SELECT COUNT(*) AS count FROM call_logs WHERE call_status = 'Pending'"
    );
    const callsPending = parseInt(pendingCallsRes.rows[0]?.count || '0');

    // 4. KPI: AI Flagged Cases
    const flaggedRes = await db.query(
      "SELECT COUNT(*) AS count FROM predictions WHERE ai_flagged = 1 OR ai_flagged = true"
    );
    const aiFlaggedCases = parseInt(flaggedRes.rows[0]?.count || '0');

    // 5. Weekly Absence Trend (Last 7 days, including today)
    const trendDays = 7;
    const dates = [];
    for (let i = trendDays - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(new Date(todayStr).getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }

    const trendSql = `
      SELECT date, COUNT(*) AS count 
      FROM attendance_logs 
      WHERE status = 'Absent' AND date >= $1 AND date <= $2
      GROUP BY date
    `;
    const trendRes = await db.query(trendSql, [dates[0], dates[dates.length - 1]]);
    
    // Map database results to JS object
    const dbTrendMap = {};
    trendRes.rows.forEach(r => {
      // Normalize date format if database returns timestamp
      const dStr = typeof r.date === 'string' ? r.date.split('T')[0] : new Date(r.date).toISOString().split('T')[0];
      dbTrendMap[dStr] = parseInt(r.count || '0');
    });

    const weeklyTrend = dates.map(d => {
      // Format label like "May 28"
      const dateObj = new Date(d);
      const label = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return {
        date: d,
        label,
        absences: dbTrendMap[d] || 0
      };
    });

    // 6. Department Absence Rate
    // Calculate total scheduled days and absent days per department to calculate rate
    const deptSql = `
      SELECT 
        e.department,
        COUNT(al.id) AS total_logs,
        SUM(CASE WHEN al.status = 'Absent' THEN 1 ELSE 0 END) AS absent_logs
      FROM attendance_logs al
      JOIN employees e ON al.employee_id = e.id
      GROUP BY e.department
    `;
    const deptRes = await db.query(deptSql);
    const departmentAbsenceRate = deptRes.rows.map(r => {
      const total = parseInt(r.total_logs || '0');
      const absent = parseInt(r.absent_logs || '0');
      const rate = total > 0 ? parseFloat(((absent / total) * 100).toFixed(1)) : 0;
      return {
        department: r.department || 'Unknown',
        rate,
        absentCount: absent
      };
    });

    // 7. Recent Absentees (Last 10 absences)
    // We fetch the absences and then fetch latest call details for those employees
    const recentAbsencesSql = `
      SELECT 
        al.id AS attendance_id,
        al.date AS absence_date,
        al.status,
        e.id AS employee_id,
        e.name AS employee_name,
        e.department,
        e.role
      FROM attendance_logs al
      JOIN employees e ON al.employee_id = e.id
      WHERE al.status = 'Absent'
      ORDER BY al.date DESC, e.name ASC
      LIMIT 10
    `;
    const recentAbsencesRes = await db.query(recentAbsencesSql);

    // For each absentee, find their latest call log (completed or pending)
    const recentAbsentees = [];
    for (const row of recentAbsencesRes.rows) {
      const absDate = typeof row.absence_date === 'string' ? row.absence_date.split('T')[0] : new Date(row.absence_date).toISOString().split('T')[0];
      
      // Fetch matching call log by date substring or exact date
      const callSql = db.isSQLite
        ? `SELECT cl.id, cl.call_status, rt.tag_name AS reason_tag, p.risk_score, p.ai_flagged
           FROM call_logs cl
           LEFT JOIN reason_tags rt ON cl.reason_tag_id = rt.id
           LEFT JOIN predictions p ON cl.id = p.call_log_id
           WHERE cl.employee_id = $1 AND date(cl.call_date) = date($2)
           ORDER BY cl.id DESC LIMIT 1`
        : `SELECT cl.id, cl.call_status, rt.tag_name AS reason_tag, p.risk_score, p.ai_flagged
           FROM call_logs cl
           LEFT JOIN reason_tags rt ON cl.reason_tag_id = rt.id
           LEFT JOIN predictions p ON cl.id = p.call_log_id
           WHERE cl.employee_id = $1 AND cl.call_date::date = $2::date
           ORDER BY cl.id DESC LIMIT 1`;

      const callRes = await db.query(callSql, [row.employee_id, absDate]);
      const callInfo = callRes.rows[0] || null;

      recentAbsentees.push({
        attendance_id: row.attendance_id,
        employee_id: row.employee_id,
        employee_name: row.employee_name,
        department: row.department,
        role: row.role,
        absence_date: absDate,
        call_log_id: callInfo?.id || null,
        call_status: callInfo?.call_status || 'Not Called',
        reason_tag: callInfo?.reason_tag || 'Pending Call',
        risk_score: callInfo?.risk_score !== undefined ? parseFloat(callInfo.risk_score) : null,
        ai_flagged: !!(callInfo?.ai_flagged === 1 || callInfo?.ai_flagged === true)
      });
    }

    res.json({
      summary: {
        totalEmployees,
        absentToday,
        callsPending,
        aiFlaggedCases
      },
      weeklyTrend,
      departmentAbsenceRate,
      recentAbsentees
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
