const db = require('../config/db');
const aiService = require('../services/aiService');

// Get all call logs
exports.getAllCallLogs = async (req, res) => {
  try {
    const sql = `
      SELECT 
        cl.id, 
        cl.call_date, 
        cl.call_status, 
        cl.language_detected, 
        cl.sentiment_label, 
        cl.call_duration, 
        e.name AS employee_name, 
        e.email AS employee_email, 
        rt.tag_name AS reason_tag,
        p.ai_flagged,
        p.risk_score
      FROM call_logs cl
      JOIN employees e ON cl.employee_id = e.id
      LEFT JOIN reason_tags rt ON cl.reason_tag_id = rt.id
      LEFT JOIN predictions p ON cl.id = p.call_log_id
      ORDER BY cl.call_date DESC
    `;
    const { rows } = await db.query(sql);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching call logs:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get call log details (transcript and prediction)
exports.getCallLogDetails = async (req, res) => {
  const { id } = req.params;
  try {
    const logSql = `
      SELECT 
        cl.id, 
        cl.call_date, 
        cl.call_status, 
        cl.language_detected, 
        cl.sentiment_label, 
        cl.call_duration, 
        e.name AS employee_name,
        e.role AS employee_role,
        e.department AS employee_department,
        rt.tag_name AS reason_tag
      FROM call_logs cl
      JOIN employees e ON cl.employee_id = e.id
      LEFT JOIN reason_tags rt ON cl.reason_tag_id = rt.id
      WHERE cl.id = $1
    `;
    const logRes = await db.query(logSql, [id]);
    if (logRes.rows.length === 0) {
      return res.status(404).json({ error: 'Call log not found' });
    }
    const callLog = logRes.rows[0];

    // Fetch transcript
    const transRes = await db.query('SELECT transcript_text, speaker_turns FROM transcripts WHERE call_log_id = $1', [id]);
    const transcript = transRes.rows[0] || null;

    if (transcript && transcript.speaker_turns) {
      // If it's a string (from SQLite), parse it. If it's already an object (from PostgreSQL), use it.
      if (typeof transcript.speaker_turns === 'string') {
        try {
          transcript.speaker_turns = JSON.parse(transcript.speaker_turns);
        } catch (e) {
          console.error('Failed to parse speaker_turns JSON:', e);
        }
      }
    }

    // Fetch predictions
    const predRes = await db.query('SELECT risk_score, ai_flagged, analysis_summary, recommendation FROM predictions WHERE call_log_id = $1', [id]);
    const prediction = predRes.rows[0] || null;

    res.json({
      ...callLog,
      transcript,
      prediction
    });
  } catch (error) {
    console.error('Error fetching call log details:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Trigger simulated call for a pending log
exports.triggerCall = async (req, res) => {
  const { callLogId } = req.body;
  if (!callLogId) {
    return res.status(400).json({ error: 'callLogId is required' });
  }

  try {
    const updatedLog = await aiService.triggerSimulatedCall(callLogId);
    res.json({ message: 'Call simulated successfully', data: updatedLog });
  } catch (error) {
    console.error('Error triggering simulated call:', error);
    res.status(500).json({ error: error.message || 'Call simulation failed' });
  }
};
