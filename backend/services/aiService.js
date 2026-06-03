const db = require('../config/db');

/**
 * Queue an automatic call for an absent employee.
 * Checks if a call already exists for the employee on the given date.
 * If not, creates a call log with status 'Pending'.
 */
exports.queueAutoCall = async (employeeId, date) => {
  try {
    // Check if there is already a call log for this employee on the specified date
    // (Truncate the datetime to date for comparison)
    const checkSql = db.isSQLite 
      ? `SELECT id FROM call_logs WHERE employee_id = $1 AND date(call_date) = date($2)`
      : `SELECT id FROM call_logs WHERE employee_id = $1 AND call_date::date = $2::date`;
      
    const check = await db.query(checkSql, [employeeId, date]);
    if (check.rows.length > 0) {
      // Call already exists (either pending, calling, or completed)
      return;
    }

    // Insert pending call log
    // For call_date, we construct a timestamp combining the date and current time
    const callDate = `${date} ${new Date().toTimeString().split(' ')[0]}`;
    await db.query(
      `INSERT INTO call_logs (employee_id, call_date, call_status, language_detected, sentiment_label, call_duration, reason_tag_id)
       VALUES ($1, $2, 'Pending', null, null, null, null)`,
      [employeeId, callDate]
    );
    console.log(`Queued pending AI call for employee ID ${employeeId} on date ${date}`);
  } catch (error) {
    console.error('Error in queueAutoCall service:', error);
    throw error;
  }
};

/**
 * Cancel/remove a pending call if employee attendance is updated to something other than Absent.
 */
exports.cancelPendingCall = async (employeeId, date) => {
  try {
    const deleteSql = db.isSQLite
      ? `DELETE FROM call_logs WHERE employee_id = $1 AND call_status = 'Pending' AND date(call_date) = date($2)`
      : `DELETE FROM call_logs WHERE employee_id = $1 AND call_status = 'Pending' AND call_date::date = $2::date`;
      
    await db.query(deleteSql, [employeeId, date]);
  } catch (error) {
    console.error('Error cancelling pending call:', error);
  }
};

/**
 * Simulate the AI calling process (Twilio + Deepgram + ElevenLabs + Claude API simulation).
 * Transition status: Pending -> Calling -> Completed (or Failed)
 * Generates transcripts and sentiment/risk scores.
 */
exports.triggerSimulatedCall = async (callLogId) => {
  try {
    // 1. Fetch the call log details
    const clRes = await db.query('SELECT * FROM call_logs WHERE id = $1', [callLogId]);
    if (clRes.rows.length === 0) {
      throw new Error('Call log not found');
    }
    const callLog = clRes.rows[0];

    // If already completed or failed, don't simulate
    if (callLog.call_status !== 'Pending') {
      return callLog;
    }

    // 2. Set status to "Calling" to simulate dialing
    await db.query("UPDATE call_logs SET call_status = 'Calling' WHERE id = $1", [callLogId]);

    // 3. Fetch employee info
    const empRes = await db.query('SELECT name FROM employees WHERE id = $1', [callLog.employee_id]);
    const empName = empRes.rows[0]?.name || 'Employee';

    // 4. Define simulation templates
    const templates = [
      {
        tag: 'Fever',
        sentiment: 'Neutral',
        duration: 45,
        transcriptText: `Bot: Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed you are not in the office today. Is everything okay?\nEmployee: Hello, yes. Actually I woke up with a high fever this morning. I have taken paracetamol and am currently resting.\nBot: I am sorry to hear that. Please take rest. Shall I mark this as sick leave for today?\nEmployee: Yes, please do. If the temperature goes down, I will return tomorrow.\nBot: Sure. Get well soon. Goodbye.\nEmployee: Thank you, bye.`,
        turns: [
          { speaker: 'Assistant', text: `Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed you are not in the office today. Is everything okay?` },
          { speaker: 'Employee', text: 'Hello, yes. Actually I woke up with a high fever this morning. I have taken paracetamol and am currently resting.' },
          { speaker: 'Assistant', text: 'I am sorry to hear that. Please take rest. Shall I mark this as sick leave for today?' },
          { speaker: 'Employee', text: 'Yes, please do. If the temperature goes down, I will return tomorrow.' },
          { speaker: 'Assistant', text: 'Sure. Get well soon. Goodbye.' },
          { speaker: 'Employee', text: 'Thank you, bye.' }
        ],
        prediction: {
          riskScore: 10.0,
          flagged: 0,
          summary: 'Employee absent due to fever. Resting at home. Likely to return tomorrow.',
          recommendation: 'Mark as Sick Leave. Standard medical absence.'
        }
      },
      {
        tag: 'Viral Infection',
        sentiment: 'Neutral',
        duration: 55,
        transcriptText: `Bot: Hello, this is the AttendIQ HR Assistant calling for ${empName}. We missed you today. Hope you are doing fine?\nEmployee: Hello, namaste. Not really, I have caught a bad viral infection. The doctor has advised bed rest for at least two days.\nBot: Oh, that is unfortunate. We will log this as medical leave. Do you have a doctor's certificate?\nEmployee: Yes, I have the prescription and medical certificate. I will email it to HR once I feel a bit better.\nBot: Sure, no rush. Please rest well and recover. Goodbye.\nEmployee: Thank you. Bye.`,
        turns: [
          { speaker: 'Assistant', text: `Hello, this is the AttendIQ HR Assistant calling for ${empName}. We missed you today. Hope you are doing fine?` },
          { speaker: 'Employee', text: 'Hello, namaste. Not really, I have caught a bad viral infection. The doctor has advised bed rest for at least two days.' },
          { speaker: 'Assistant', text: 'Oh, that is unfortunate. We will log this as medical leave. Do you have a doctor\'s certificate?' },
          { speaker: 'Employee', text: 'Yes, I have the prescription and medical certificate. I will email it to HR once I feel a bit better.' },
          { speaker: 'Assistant', text: 'Sure, no rush. Please rest well and recover. Goodbye.' },
          { speaker: 'Employee', text: 'Thank you. Bye.' }
        ],
        prediction: {
          riskScore: 12.0,
          flagged: 0,
          summary: 'Employee has viral infection. Advised 2 days bed rest. Doctor certificate will be shared.',
          recommendation: 'Log as Sick/Medical Leave. No action needed.'
        }
      },
      {
        tag: 'Family Function',
        sentiment: 'Positive',
        duration: 50,
        transcriptText: `Bot: Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed your absence today. Is everything fine?\nEmployee: Hi, yes, everything is good. We have a family puja function at home today. I forgot to apply for leave in advance, my apologies.\nBot: Understood. Family events are important. I will mark this as personal leave for today.\nEmployee: Yes, thank you so much. I will log into the portal and apply formally tomorrow morning.\nBot: Great. Have a nice time with your family. Goodbye.\nEmployee: Thank you, bye.`,
        turns: [
          { speaker: 'Assistant', text: `Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed your absence today. Is everything fine?` },
          { speaker: 'Employee', text: 'Hi, yes, everything is good. We have a family puja function at home today. I forgot to apply for leave in advance, my apologies.' },
          { speaker: 'Assistant', text: 'Understood. Family events are important. I will mark this as personal leave for today.' },
          { speaker: 'Employee', text: 'Yes, thank you so much. I will log into the portal and apply formally tomorrow morning.' },
          { speaker: 'Assistant', text: 'Great. Have a nice time with your family. Goodbye.' },
          { speaker: 'Employee', text: 'Thank you, bye.' }
        ],
        prediction: {
          riskScore: 15.0,
          flagged: 0,
          summary: 'Employee absent due to family puja/function. Will submit formal leave application tomorrow.',
          recommendation: 'Log as Personal Leave / Casual Leave. Remind employee to submit portal request.'
        }
      },
      {
        tag: 'Wedding Attendance',
        sentiment: 'Positive',
        duration: 60,
        transcriptText: `Bot: Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed you are not in office today. Is everything alright?\nEmployee: Hi, yes. Actually I am in my hometown for my cousin's wedding ceremony. I thought my leave was approved by my manager, let me check.\nBot: I see. I will note this down. Please confirm with your manager once. I will mark it as wedding attendance leave.\nEmployee: Yes, I will send a quick WhatsApp message to my lead right away. I will be back in office on Monday.\nBot: Perfect. Enjoy the wedding. Goodbye.\nEmployee: Thank you. Bye.`,
        turns: [
          { speaker: 'Assistant', text: `Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed you are not in office today. Is everything alright?` },
          { speaker: 'Employee', text: 'Hi, yes. Actually I am in my hometown for my cousin\'s wedding ceremony. I thought my leave was approved by my manager, let me check.' },
          { speaker: 'Assistant', text: 'I see. I will note this down. Please confirm with your manager once. I will mark it as wedding attendance leave.' },
          { speaker: 'Employee', text: 'Yes, I will send a quick WhatsApp message to my lead right away. I will be back in office on Monday.' },
          { speaker: 'Assistant', text: 'Perfect. Enjoy the wedding. Goodbye.' },
          { speaker: 'Employee', text: 'Thank you. Bye.' }
        ],
        prediction: {
          riskScore: 14.0,
          flagged: 0,
          summary: 'Absent due to cousin\'s wedding. Believed leave was pre-approved. Returning Monday.',
          recommendation: 'Log as Casual Leave. Follow up on manager approval.'
        }
      },
      {
        tag: 'Transportation Strike',
        sentiment: 'Negative',
        duration: 70,
        transcriptText: `Bot: Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed you were not present today. Is everything alright?\nEmployee: Hello. Actually, there is a sudden auto and bus strike in our area today. No cabs or autos are running, so I am completely stuck at home.\nBot: Oh, that is difficult. Are other teammates in your area facing this too?\nEmployee: Yes, a few others also commute from here. We cannot get any transport. Is it possible to work from home today?\nBot: I will update your status as working from home due to transportation strike. Please coordinate with your department lead.\nEmployee: Thank you so much, I will start my laptop and log in immediately. I appreciate the help.\nBot: You're welcome. Stay safe. Goodbye.`,
        turns: [
          { speaker: 'Assistant', text: `Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed you were not present today. Is everything alright?` },
          { speaker: 'Employee', text: 'Hello. Actually, there is a sudden auto and bus strike in our area today. No cabs or autos are running, so I am completely stuck at home.' },
          { speaker: 'Assistant', text: 'Oh, that is difficult. Are other teammates in your area facing this too?' },
          { speaker: 'Employee', text: 'Yes, a few others also commute from here. We cannot get any transport. Is it possible to work from home today?' },
          { speaker: 'Assistant', text: 'I will update your status as working from home due to transportation strike. Please coordinate with your department lead.' },
          { speaker: 'Employee', text: 'Thank you so much, I will start my laptop and log in immediately. I appreciate the help.' },
          { speaker: 'Assistant', text: 'You\'re welcome. Stay safe. Goodbye.' }
        ],
        prediction: {
          riskScore: 25.0,
          flagged: 0,
          summary: 'Absent due to local public transport strike. Employee safe and logging in to work from home.',
          recommendation: 'Excused transportation absence. Approve WFH status.'
        }
      },
      {
        tag: 'Bus Delay',
        sentiment: 'Neutral',
        duration: 40,
        transcriptText: `Bot: Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed your shift has started but you haven't punched in. Is everything okay?\nEmployee: Hi, yes. The employee transport bus got stuck in a massive traffic jam near the flyover due to waterlogging. We are still in the bus.\nBot: I see. So you are on your way, just delayed?\nEmployee: Yes, we should reach the factory in another 30 to 40 minutes. The bus driver is trying to bypass the traffic.\nBot: Got it. I will mark your attendance as delayed bus. Please punch in once you arrive.\nEmployee: Sure, will do. Thank you.\nBot: Drive safe. Goodbye.`,
        turns: [
          { speaker: 'Assistant', text: `Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed your shift has started but you haven't punched in. Is everything okay?` },
          { speaker: 'Employee', text: 'Hi, yes. The employee transport bus got stuck in a massive traffic jam near the flyover due to waterlogging. We are still in the bus.' },
          { speaker: 'Assistant', text: 'I see. So you are on your way, just delayed?' },
          { speaker: 'Employee', text: 'Yes, we should reach the factory in another 30 to 40 minutes. The bus driver is trying to bypass the traffic.' },
          { speaker: 'Assistant', text: 'Got it. I will mark your attendance as delayed bus. Please punch in once you arrive.' },
          { speaker: 'Employee', text: 'Sure, will do. Thank you.' },
          { speaker: 'Assistant', text: 'Drive safe. Goodbye.' }
        ],
        prediction: {
          riskScore: 8.0,
          flagged: 0,
          summary: 'Delayed due to waterlogging and traffic jam on the office transport bus. Arriving shortly.',
          recommendation: 'No penalty. Mark as delayed due to company transport bus issues.'
        }
      },
      {
        tag: 'Personal Emergency',
        sentiment: 'Negative',
        duration: 80,
        transcriptText: `Bot: Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed you are not at work today. Is everything fine?\nEmployee: Hello, I have a major personal emergency at home today, so I cannot come. I am very stressed right now.\nBot: I understand, family emergencies can be hard. Do you need any assistance from HR or are you okay?\nEmployee: No, I just need some time off. To be honest, the recent shift changes are also taking a toll on me. I am feeling extremely exhausted.\nBot: I hear you. Exhaustion is a serious matter. We can schedule a session with our wellness team or discuss workload adjustments once you return.\nEmployee: Yes, please. I would like that. I will be back tomorrow and we can talk.\nBot: Sure. Take care of your emergency today. Goodbye.`,
        turns: [
          { speaker: 'Assistant', text: `Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed you are not at work today. Is everything fine?` },
          { speaker: 'Employee', text: 'Hello, I have a major personal emergency at home today, so I cannot come. I am very stressed right now.' },
          { speaker: 'Assistant', text: 'I understand, family emergencies can be hard. Do you need any assistance from HR or are you okay?' },
          { speaker: 'Employee', text: 'No, I just need some time off. To be honest, the recent shift changes are also taking a toll on me. I am feeling extremely exhausted.' },
          { speaker: 'Assistant', text: 'I hear you. Exhaustion is a serious matter. We can schedule a session with our wellness team or discuss workload adjustments once you return.' },
          { speaker: 'Employee', text: 'Yes, please. I would like that. I will be back tomorrow and we can talk.' },
          { speaker: 'Assistant', text: 'Sure. Take care of your emergency today. Goodbye.' }
        ],
        prediction: {
          riskScore: 78.0,
          flagged: 1, // HIGH RISK AI FLAGGED
          summary: 'Employee reports personal emergency combined with severe work exhaustion and stress from shift modifications.',
          recommendation: 'HIGH RISK. Schedule a conversation with employee and manager regarding shift rotation fatigue and burnout.'
        }
      },
      {
        tag: 'Medical Appointment',
        sentiment: 'Neutral',
        duration: 45,
        transcriptText: `Bot: Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed your absence today. Is everything alright?\nEmployee: Hello, yes. I have a pre-scheduled dental appointment at the clinic today. I had informed my lead last week but forgot to apply on the portal.\nBot: I see. Medical appointments are important. Please submit the casual leave application on the portal tomorrow.\nEmployee: Yes, I will do it first thing tomorrow morning. I will be back in the office tomorrow.\nBot: Great. Hope your appointment goes well. Goodbye.\nEmployee: Thank you, goodbye.`,
        turns: [
          { speaker: 'Assistant', text: `Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed your absence today. Is everything alright?` },
          { speaker: 'Employee', text: 'Hello, yes. I have a pre-scheduled dental appointment at the clinic today. I had informed my lead last week but forgot to apply on the portal.' },
          { speaker: 'Assistant', text: 'I see. Medical appointments are important. Please submit the casual leave application on the portal tomorrow.' },
          { speaker: 'Employee', text: 'Yes, I will do it first thing tomorrow morning. I will be back in the office tomorrow.' },
          { speaker: 'Assistant', text: 'Great. Hope your appointment goes well. Goodbye.' },
          { speaker: 'Employee', text: 'Thank you, goodbye.' }
        ],
        prediction: {
          riskScore: 11.5,
          flagged: 0,
          summary: 'Employee at dental checkup. Informed manager verbally beforehand. Submitting portal request tomorrow.',
          recommendation: 'Log as Casual Leave. Remind employee to complete portal workflow.'
        }
      },
      {
        tag: 'Child Care Responsibility',
        sentiment: 'Neutral',
        duration: 52,
        transcriptText: `Bot: Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed you are not in today. Is everything okay?\nEmployee: Hi, yes. My daughter's school announced a sudden holiday today, and my wife has an exams supervisor duty. So I had to stay home to take care of her.\nBot: Family comes first. Do you want us to log this as casual child care leave?\nEmployee: Yes, please. I will be working from home in the evening to cover my critical releases.\nBot: That is helpful of you. I will update this. Goodbye.\nEmployee: Thanks, bye.`,
        turns: [
          { speaker: 'Assistant', text: `Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed you are not in today. Is everything okay?` },
          { speaker: 'Employee', text: 'Hi, yes. My daughter\'s school announced a sudden holiday today, and my wife has an exams supervisor duty. So I had to stay home to take care of her.' },
          { speaker: 'Assistant', text: 'Family comes first. Do you want us to log this as casual child care leave?' },
          { speaker: 'Employee', text: 'Yes, please. I will be working from home in the evening to cover my critical releases.' },
          { speaker: 'Assistant', text: 'That is helpful of you. I will update this. Goodbye.' },
          { speaker: 'Employee', text: 'Thanks, bye.' }
        ],
        prediction: {
          riskScore: 18.0,
          flagged: 0,
          summary: 'Absent due to child care duties from school holiday. Will log in for critical work in the evening.',
          recommendation: 'Log as Casual Leave / Carer Leave. Approve evening WFH contribution.'
        }
      },
      {
        tag: 'Religious Festival Leave',
        sentiment: 'Positive',
        duration: 50,
        transcriptText: `Bot: Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed your absence today. Is everything alright?\nEmployee: Yes, namaste. We are celebrating the Ugadi festival at my home today with my family and relatives.\nBot: Happy festival to you and your family! I will log this as a festival casual leave for today.\nEmployee: Thank you so much! I will be back in the office tomorrow morning.\nBot: Perfect. Have a wonderful celebration. Goodbye.\nEmployee: Thank you, bye.`,
        turns: [
          { speaker: 'Assistant', text: `Hello, this is the AttendIQ HR Assistant calling for ${empName}. We noticed your absence today. Is everything alright?` },
          { speaker: 'Employee', text: 'Yes, namaste. We are celebrating the Ugadi festival at my home today with my family and relatives.' },
          { speaker: 'Assistant', text: 'Happy festival to you and your family! I will log this as a festival casual leave for today.' },
          { speaker: 'Employee', text: 'Thank you so much! I will be back in the office tomorrow morning.' },
          { speaker: 'Assistant', text: 'Perfect. Have a wonderful celebration. Goodbye.' },
          { speaker: 'Employee', text: 'Thank you, bye.' }
        ],
        prediction: {
          riskScore: 5.0,
          flagged: 0,
          summary: 'Absent celebrating Ugadi festival with family. Returning tomorrow.',
          recommendation: 'Log as Casual/Festival Leave. No action needed.'
        }
      },
      {
        tag: 'Unexcused',
        sentiment: 'Negative',
        duration: 85,
        transcriptText: `Bot: Hello, this is the AttendIQ HR Assistant calling for ${empName}. We missed you today and wanted to check in. Is everything okay?\nEmployee: Look, I am just extremely burnt out. I cannot deal with the constant stress at the production floor anymore. I decided to stay home.\nBot: Burnout is serious. Did you notify your supervisor or submit a leave request?\nEmployee: No, I didn't. To be honest, I feel like my efforts are not appreciated. I am thinking of looking for other opportunities elsewhere.\nBot: I understand it can feel overwhelming. We want to support you. Would you be open to discussing this with HR or your supervisor?\nEmployee: I don't know, maybe. I will decide tomorrow. Let me rest today.\nBot: Of course. Take rest. We will schedule a discussion when you return. Goodbye.`,
        turns: [
          { speaker: 'Assistant', text: `Hello, this is the AttendIQ HR Assistant calling for ${empName}. We missed you today and wanted to check in. Is everything okay?` },
          { speaker: 'Employee', text: 'Look, I am just extremely burnt out. I cannot deal with the constant stress at the production floor anymore. I decided to stay home.' },
          { speaker: 'Assistant', text: 'Burnout is serious. Did you notify your supervisor or submit a leave request?' },
          { speaker: 'Employee', text: 'No, I\'t. To be honest, I feel like my efforts are not appreciated. I am thinking of looking for other opportunities elsewhere.' },
          { speaker: 'Assistant', text: 'I understand it can feel overwhelming. We want to support you. Would you be open to discussing this with HR or your supervisor?' },
          { speaker: 'Employee', text: 'I don\'t know, maybe. I will decide tomorrow. Let me rest today.' },
          { speaker: 'Assistant', text: 'Of course. Take rest. We will schedule a discussion when you return. Goodbye.' }
        ],
        prediction: {
          riskScore: 85.0,
          flagged: 1, // AI FLAGGED CASE
          summary: 'Employee reports extreme job dissatisfaction, burnout on production floor, and intent to leave company.',
          recommendation: 'CRITICAL WARNING. Schedule an immediate HR check-in/retention conversation. High attrition risk.'
        }
      }
    ];

    // Pick a template randomly
    const templateIndex = Math.floor(Math.random() * templates.length);
    const mockData = templates[templateIndex];

    // 5. Fetch Reason Tag ID
    const tagRes = await db.query('SELECT id FROM reason_tags WHERE tag_name = $1', [mockData.tag]);
    const tagId = tagRes.rows[0]?.id || null;

    // 6. Update the call log with completed details
    await db.query(
      `UPDATE call_logs 
       SET call_status = 'Completed', 
           language_detected = 'en-US', 
           sentiment_label = $1, 
           call_duration = $2, 
           reason_tag_id = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4`,
      [mockData.sentiment, mockData.duration, tagId, callLogId]
    );

    // 7. Insert Transcript
    const speakerTurnsJson = db.isSQLite 
      ? JSON.stringify(mockData.turns) 
      : mockData.turns;

    await db.query(
      'INSERT INTO transcripts (call_log_id, transcript_text, speaker_turns) VALUES ($1, $2, $3)',
      [callLogId, mockData.transcriptText, speakerTurnsJson]
    );

    // 8. Insert AI Prediction
    await db.query(
      `INSERT INTO predictions (call_log_id, risk_score, ai_flagged, analysis_summary, recommendation)
       VALUES ($1, $2, $3, $4, $5)`,
      [callLogId, mockData.prediction.riskScore, mockData.prediction.flagged, mockData.prediction.summary, mockData.prediction.recommendation]
    );

    console.log(`Successfully completed simulated call for log ID ${callLogId} (${empName})`);

    // Return the updated call log
    const updatedRes = await db.query('SELECT * FROM call_logs WHERE id = $1', [callLogId]);
    return updatedRes.rows[0];
  } catch (error) {
    console.error(`Error simulating call for log ID ${callLogId}:`, error);
    await db.query("UPDATE call_logs SET call_status = 'Failed', updated_at = CURRENT_TIMESTAMP WHERE id = $1", [callLogId]);
    throw error;
  }
};
