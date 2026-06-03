const db = require('./config/db');

async function runSeed() {
  console.log('Starting AttendIQ Indian employee database seed...');
  try {
    await db.initDb();

    // Clear existing data
    await db.query('DELETE FROM predictions');
    await db.query('DELETE FROM transcripts');
    await db.query('DELETE FROM call_logs');
    await db.query('DELETE FROM attendance_logs');
    await db.query('DELETE FROM reason_tags');
    await db.query('DELETE FROM employees');
    console.log('Cleared existing database records.');

    // 1. Insert Reason Tags (Indian contexts)
    const tags = [
      { name: 'Fever', desc: 'Absence due to sudden high temperature, common cold, etc.' },
      { name: 'Viral Infection', desc: 'Diagnosed viral influenza, requiring doctor-prescribed bed rest.' },
      { name: 'Family Function', desc: 'Pre-planned religious puja, family gatherings, or housewarming.' },
      { name: 'Wedding Attendance', desc: 'Attending relative or family wedding, often requiring travel.' },
      { name: 'Transportation Strike', desc: 'Local auto/bus strikes or transport union bandhs blocking commutes.' },
      { name: 'Bus Delay', desc: 'Late arrival of company transport or city buses due to traffic/waterlogging.' },
      { name: 'Personal Emergency', desc: 'Urgent personal matters, bank visits, or domestic situations.' },
      { name: 'Medical Appointment', desc: 'Pre-scheduled doctor visits, dental check-ups, or medical scans.' },
      { name: 'Child Care Responsibility', desc: 'Staying home due to school holidays or sick children.' },
      { name: 'Religious Festival Leave', desc: 'Celebrating local festivals like Diwali, Ugadi, Eid, Pongal.' },
      { name: 'Unexcused', desc: 'No-show without notification or justification.' }
    ];

    const tagIds = {};
    for (const t of tags) {
      await db.query(
        'INSERT INTO reason_tags (tag_name, description) VALUES ($1, $2)',
        [t.name, t.desc]
      );
      const res = await db.query('SELECT id FROM reason_tags WHERE tag_name = $1', [t.name]);
      tagIds[t.name] = res.rows[0].id;
    }
    console.log('Inserted reason tags:', Object.keys(tagIds));

    // 2. Insert at least 25 Indian Employees
    const employees = [
      { name: 'Arjun Sharma', email: 'arjun.sharma@attendiqdemo.com', phone: '+91 9845012345', dept: 'Operations', role: 'Operations Manager', age: 38, date: '2023-05-15' },
      { name: 'Priya Reddy', email: 'priya.reddy@attendiqdemo.com', phone: '+91 9901234567', dept: 'Human Resources', role: 'HR Executive', age: 28, date: '2024-01-10' },
      { name: 'Rahul Verma', email: 'rahul.verma@attendiqdemo.com', phone: '+91 8754321098', dept: 'Production', role: 'Production Engineer', age: 31, date: '2023-11-01' },
      { name: 'Sneha Iyer', email: 'sneha.iyer@attendiqdemo.com', phone: '+91 9820011223', dept: 'Quality Assurance', role: 'Quality Analyst', age: 27, date: '2024-02-15' },
      { name: 'Vikram Patel', email: 'vikram.patel@attendiqdemo.com', phone: '+91 9930044556', dept: 'Logistics', role: 'Logistics Coordinator', age: 34, date: '2023-08-20' },
      { name: 'Karthik Nair', email: 'karthik.nair@attendiqdemo.com', phone: '+91 8765499887', dept: 'Manufacturing', role: 'Maintenance Technician', age: 30, date: '2024-03-05' },
      { name: 'Ananya Gupta', email: 'ananya.gupta@attendiqdemo.com', phone: '+91 9811223344', dept: 'Finance', role: 'Finance Executive', age: 29, date: '2024-01-22' },
      { name: 'Rohan Mehta', email: 'rohan.mehta@attendiqdemo.com', phone: '+91 9977665544', dept: 'IT Support', role: 'IT Support Specialist', age: 26, date: '2024-04-12' },
      { name: 'Pooja Singh', email: 'pooja.sing@attendiqdemo.com', phone: '+91 8799887766', dept: 'Human Resources', role: 'HR Executive', age: 32, date: '2023-06-18' },
      { name: 'Aditya Kulkarni', email: 'aditya.kulkarni@attendiqdemo.com', phone: '+91 9855443322', dept: 'Production', role: 'Production Engineer', age: 33, date: '2023-09-10' },
      { name: 'Nisha Rao', email: 'nisha.rao@attendiqdemo.com', phone: '+91 9911225588', dept: 'Quality Assurance', role: 'Quality Analyst', age: 25, date: '2024-05-01' },
      { name: 'Sanjay Kumar', email: 'sanjay.kumar@attendiqdemo.com', phone: '+91 8733445566', dept: 'Logistics', role: 'Logistics Coordinator', age: 40, date: '2022-10-15' },
      { name: 'Kavya Menon', email: 'kavya.menon@attendiqdemo.com', phone: '+91 9866778899', dept: 'Finance', role: 'Finance Executive', age: 31, date: '2023-12-05' },
      { name: 'Harish Gowda', email: 'harish.gowda@attendiqdemo.com', phone: '+91 9988112233', dept: 'Manufacturing', role: 'Maintenance Technician', age: 29, date: '2024-02-01' },
      { name: 'Deepika Joshi', email: 'deepika.joshi@attendiqdemo.com', phone: '+91 8744556677', dept: 'Operations', role: 'Operations Manager', age: 35, date: '2023-04-10' },
      { name: 'Amit Mishra', email: 'amit.mishra@attendiqdemo.com', phone: '+91 9822334455', dept: 'Production', role: 'Production Engineer', age: 36, date: '2023-07-15' },
      { name: 'Divya Pillai', email: 'divya.pillai@attendiqdemo.com', phone: '+91 9944556677', dept: 'Quality Assurance', role: 'Quality Analyst', age: 28, date: '2024-03-20' },
      { name: 'Suresh Naidu', email: 'suresh.naidu@attendiqdemo.com', phone: '+91 8722334455', dept: 'Manufacturing', role: 'Maintenance Technician', age: 42, date: '2022-08-01' },
      { name: 'Neha Saxena', email: 'neha.saxena@attendiqdemo.com', phone: '+91 9877889900', dept: 'Finance', role: 'Finance Executive', age: 27, date: '2024-01-30' },
      { name: 'Rajesh Patil', email: 'rajesh.patil@attendiqdemo.com', phone: '+91 9911002299', dept: 'Logistics', role: 'Logistics Coordinator', age: 35, date: '2023-10-05' },
      { name: 'Sandeep Gill', email: 'sandeep.gill@attendiqdemo.com', phone: '+91 8711002288', dept: 'Operations', role: 'Operations Manager', age: 39, date: '2023-02-28' },
      { name: 'Meera Nair', email: 'meera.nair@attendiqdemo.com', phone: '+91 9833442211', dept: 'Human Resources', role: 'HR Executive', age: 30, date: '2024-02-10' },
      { name: 'Vivek Nair', email: 'vivek.nair@attendiqdemo.com', phone: '+91 9922334411', dept: 'IT Support', role: 'IT Support Specialist', age: 27, date: '2024-05-15' },
      { name: 'Sunita Sharma', email: 'sunita.sharma@attendiqdemo.com', phone: '+91 8744332211', dept: 'Quality Assurance', role: 'Quality Analyst', age: 33, date: '2023-11-20' },
      { name: 'Kiran Kumar', email: 'kiran.kumar@attendiqdemo.com', phone: '+91 9822110033', dept: 'Logistics', role: 'Logistics Coordinator', age: 31, date: '2024-01-05' }
    ];

    const empIds = {};
    for (const emp of employees) {
      await db.query(
        'INSERT INTO employees (name, email, phone, department, role, age, joining_date) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [emp.name, emp.email, emp.phone, emp.dept, emp.role, emp.age, emp.date]
      );
      const res = await db.query('SELECT id FROM employees WHERE email = $1', [emp.email]);
      empIds[emp.name] = res.rows[0].id;
    }
    console.log('Registered 25 Indian Employees.');

    // 3. Create Attendance Logs (Past 7 Days + Today)
    const today = new Date();
    const getPastDateString = (daysAgo) => {
      const d = new Date(today);
      d.setDate(today.getDate() - daysAgo);
      return d.toISOString().split('T')[0];
    };

    // Historical Attendance (Past 7 days)
    for (let i = 7; i >= 1; i--) {
      const dateStr = getPastDateString(i);
      for (const [name, id] of Object.entries(empIds)) {
        let status = 'Present';
        
        // Custom fixed absences for realistic analytics
        if (name === 'Amit Mishra' && i === 2) {
          status = 'Absent'; // Amit was absent 2 days ago (Viral Infection)
        } else if (name === 'Kavya Menon' && i === 4) {
          status = 'Absent'; // Kavya was absent 4 days ago (Child Care)
        } else if (name === 'Divya Pillai' && i === 5) {
          status = 'Absent'; // Divya was absent 5 days ago (Wedding Attendance)
        } else if (name === 'Vivek Nair' && i === 3) {
          status = 'Absent'; // Vivek was absent 3 days ago (Unexcused - High Risk!)
        } else {
          // Semi-random leaves and absences to represent corporate operations
          const rand = Math.random();
          if (rand < 0.03) {
            status = 'Absent';
          } else if (rand < 0.07) {
            status = 'Leave';
          }
        }

        await db.query(
          'INSERT INTO attendance_logs (employee_id, date, status) VALUES ($1, $2, $3)',
          [id, dateStr, status]
        );
      }
    }

    // Today's Attendance
    const todayStr = getPastDateString(0);
    // Mark today's attendance specifically:
    // 19 Present, 1 Leave, 5 Absent
    const todaysStatus = {
      'Arjun Sharma': 'Absent', // Absent today (Fever)
      'Sneha Iyer': 'Absent',    // Absent today (Transportation Strike)
      'Rahul Verma': 'Absent',   // Absent today (Personal Emergency - High Risk!)
      'Rajesh Patil': 'Absent',  // Absent today (Call Pending)
      'Kavya Menon': 'Absent',   // Absent today (Call Pending)
      'Vikram Patel': 'Leave',   // Leave today
    };

    // Default the remaining to Present
    for (const [name, id] of Object.entries(empIds)) {
      let status = 'Present';
      if (todaysStatus[name]) {
        status = todaysStatus[name];
      }
      await db.query(
        'INSERT INTO attendance_logs (employee_id, date, status) VALUES ($1, $2, $3)',
        [id, todayStr, status]
      );
    }
    console.log("Recorded historical & today's attendance logs.");

    // 4. Create Call Logs, Transcripts, and Predictions (Indian Contexts)
    const callLogs = [
      // 1. Amit Mishra (Absent 2 days ago - Viral Infection)
      {
        employee: 'Amit Mishra',
        date: new Date(new Date().setDate(today.getDate() - 2)),
        status: 'Completed',
        lang: 'en-IN',
        duration: 55,
        tag: 'Viral Infection',
        sentiment: 'Neutral',
        transcript: {
          text: 'Bot: Hello, this is the AttendIQ HR Assistant calling for Amit Mishra. We missed you today. Hope you are doing fine?\nAmit Mishra: Hello, namaste. Not really, I have caught a bad viral infection. The doctor has advised bed rest for at least two days.\nBot: Oh, that is unfortunate. We will log this as medical leave. Do you have a doctor\'s certificate?\nAmit Mishra: Yes, I have the prescription and medical certificate. I will email it to HR once I feel a bit better.\nBot: Sure, no rush. Please rest well and recover. Goodbye.\nAmit Mishra: Thank you. Bye.',
          turns: [
            { speaker: 'Assistant', text: 'Hello, this is the AttendIQ HR Assistant calling for Amit Mishra. We missed you today. Hope you are doing fine?' },
            { speaker: 'Employee', text: 'Hello, namaste. Not really, I have caught a bad viral infection. The doctor has advised bed rest for at least two days.' },
            { speaker: 'Assistant', text: 'Oh, that is unfortunate. We will log this as medical leave. Do you have a doctor\'s certificate?' },
            { speaker: 'Employee', text: 'Yes, I have the prescription and medical certificate. I will email it to HR once I feel a bit better.' },
            { speaker: 'Assistant', text: 'Sure, no rush. Please rest well and recover. Goodbye.' },
            { speaker: 'Employee', text: 'Thank you. Bye.' }
          ]
        },
        prediction: {
          riskScore: 12.0,
          flagged: 0,
          summary: 'Employee has viral infection. Advised 2 days bed rest. Doctor certificate will be shared.',
          recommendation: 'Log as Sick/Medical Leave. No action needed.'
        }
      },
      // 2. Kavya Menon (Absent 4 days ago - Child Care Responsibility)
      {
        employee: 'Kavya Menon',
        date: new Date(new Date().setDate(today.getDate() - 4)),
        status: 'Completed',
        lang: 'en-IN',
        duration: 52,
        tag: 'Child Care Responsibility',
        sentiment: 'Neutral',
        transcript: {
          text: 'Bot: Hello, this is the AttendIQ HR Assistant calling for Kavya Menon. We noticed you are not in today. Is everything okay?\nKavya Menon: Hi, yes. My daughter\'s school announced a sudden holiday today, and my wife has an exams supervisor duty. So I had to stay home to take care of her.\nBot: Family comes first. Do you want us to log this as casual child care leave?\nKavya Menon: Yes, please. I will be working from home in the evening to cover my critical releases.\nBot: That is helpful of you. I will update this. Goodbye.\nKavya Menon: Thanks, bye.',
          turns: [
            { speaker: 'Assistant', text: 'Hello, this is the AttendIQ HR Assistant calling for Kavya Menon. We noticed you are not in today. Is everything okay?' },
            { speaker: 'Employee', text: 'Hi, yes. My daughter\'s school announced a sudden holiday today, and my wife has an exams supervisor duty. So I had to stay home to take care of her.' },
            { speaker: 'Assistant', text: 'Family comes first. Do you want us to log this as casual child care leave?' },
            { speaker: 'Employee', text: 'Yes, please. I will be working from home in the evening to cover my critical releases.' },
            { speaker: 'Assistant', text: 'That is helpful of you. I will update this. Goodbye.' },
            { speaker: 'Employee', text: 'Thanks, bye.' }
          ]
        },
        prediction: {
          riskScore: 18.0,
          flagged: 0,
          summary: 'Absent due to child care duties from school holiday. Will log in for critical work in the evening.',
          recommendation: 'Log as Casual Leave / Carer Leave. Approve evening WFH contribution.'
        }
      },
      // 3. Divya Pillai (Absent 5 days ago - Wedding Attendance)
      {
        employee: 'Divya Pillai',
        date: new Date(new Date().setDate(today.getDate() - 5)),
        status: 'Completed',
        lang: 'en-IN',
        duration: 60,
        tag: 'Wedding Attendance',
        sentiment: 'Positive',
        transcript: {
          text: 'Bot: Hello, this is the AttendIQ HR Assistant calling for Divya Pillai. We noticed you are not in office today. Is everything alright?\nDivya Pillai: Hi, yes. Actually I am in my hometown for my cousin\'s wedding ceremony. I thought my leave was approved by my manager, let me check.\nBot: I see. I will note this down. Please confirm with your manager once. I will mark it as wedding attendance leave.\nDivya Pillai: Yes, I will send a quick WhatsApp message to my lead right away. I will be back in office on Monday.\nBot: Perfect. Enjoy the wedding. Goodbye.\nDivya Pillai: Thank you. Bye.',
          turns: [
            { speaker: 'Assistant', text: 'Hello, this is the AttendIQ HR Assistant calling for Divya Pillai. We noticed you are not in office today. Is everything alright?' },
            { speaker: 'Employee', text: 'Hi, yes. Actually I am in my hometown for my cousin\'s wedding ceremony. I thought my leave was approved by my manager, let me check.' },
            { speaker: 'Assistant', text: 'I see. I will note this down. Please confirm with your manager once. I will mark it as wedding attendance leave.' },
            { speaker: 'Employee', text: 'Yes, I will send a quick WhatsApp message to my lead right away. I will be back in office on Monday.' },
            { speaker: 'Assistant', text: 'Perfect. Enjoy the wedding. Goodbye.' },
            { speaker: 'Employee', text: 'Thank you. Bye.' }
          ]
        },
        prediction: {
          riskScore: 14.0,
          flagged: 0,
          summary: 'Absent due to cousin\'s wedding. Believed leave was pre-approved. Returning Monday.',
          recommendation: 'Log as Casual Leave. Follow up on manager approval.'
        }
      },
      // 4. Vivek Nair (Absent 3 days ago - Unexcused - High Risk AI Flagged!)
      {
        employee: 'Vivek Nair',
        date: new Date(new Date().setDate(today.getDate() - 3)),
        status: 'Completed',
        lang: 'en-IN',
        duration: 85,
        tag: 'Unexcused',
        sentiment: 'Negative',
        transcript: {
          text: 'Bot: Hello, this is the AttendIQ HR Assistant calling for Vivek Nair. We missed you today and wanted to check in. Is everything okay?\nVivek Nair: Look, I am just extremely burnt out. I cannot deal with the constant stress at the production floor anymore. I decided to stay home.\nBot: Burnout is serious. Did you notify your supervisor or submit a leave request?\nVivek Nair: No, I didn\'t. To be honest, I feel like my efforts are not appreciated. I am thinking of looking for other opportunities elsewhere.\nBot: I understand it can feel overwhelming. We want to support you. Would you be open to discussing this with HR or your supervisor?\nVivek Nair: I don\'t know, maybe. I will decide tomorrow. Let me rest today.\nBot: Of course. Take rest. We will schedule a discussion when you return. Goodbye.\nVivek Nair: Of course. Take rest. We will schedule a discussion when you return. Goodbye.',
          turns: [
            { speaker: 'Assistant', text: 'Hello, this is the AttendIQ HR Assistant calling for Vivek Nair. We missed you today and wanted to check in. Is everything okay?' },
            { speaker: 'Employee', text: 'Look, I am just extremely burnt out. I cannot deal with the constant stress at the production floor anymore. I decided to stay home.' },
            { speaker: 'Assistant', text: 'Burnout is serious. Did you notify your supervisor or submit a leave request?' },
            { speaker: 'Employee', text: 'No, I didn\'t. To be honest, I feel like my efforts are not appreciated. I am thinking of looking for other opportunities elsewhere.' },
            { speaker: 'Assistant', text: 'I understand it can feel overwhelming. We want to support you. Would you be open to discussing this with HR or your supervisor?' },
            { speaker: 'Employee', text: 'I don\'t know, maybe. I will decide tomorrow. Let me rest today.' },
            { speaker: 'Assistant', text: 'Of course. Take rest. We will schedule a discussion when you return. Goodbye.' }
          ]
        },
        prediction: {
          riskScore: 85.0,
          flagged: 1, // AI FLAGGED CASE
          summary: 'Employee reports extreme job dissatisfaction, burnout on production floor, and intent to leave company.',
          recommendation: 'CRITICAL WARNING. Schedule an immediate HR check-in/retention conversation. High attrition risk.'
        }
      },
      // 5. Arjun Sharma (Absent today - Fever)
      {
        employee: 'Arjun Sharma',
        date: today,
        status: 'Completed',
        lang: 'en-IN',
        duration: 45,
        tag: 'Fever',
        sentiment: 'Neutral',
        transcript: {
          text: 'Bot: Hello, this is the AttendIQ HR Assistant calling for Arjun Sharma. We noticed you are not in the office today. Is everything okay?\nArjun Sharma: Hello, yes. Actually I woke up with a high fever this morning. I have taken paracetamol and am currently resting.\nBot: I am sorry to hear that. Please take rest. Shall I mark this as sick leave for today?\nArjun Sharma: Yes, please do. If the temperature goes down, I will return tomorrow.\nBot: Sure. Get well soon. Goodbye.\nArjun Sharma: Thank you, bye.',
          turns: [
            { speaker: 'Assistant', text: 'Hello, this is the AttendIQ HR Assistant calling for Arjun Sharma. We noticed you are not in the office today. Is everything okay?' },
            { speaker: 'Employee', text: 'Hello, yes. Actually I woke up with a high fever this morning. I have taken paracetamol and am currently resting.' },
            { speaker: 'Assistant', text: 'I am sorry to hear that. Please take rest. Shall I mark this as sick leave for today?' },
            { speaker: 'Employee', text: 'Yes, please do. If the temperature goes down, I will return tomorrow.' },
            { speaker: 'Assistant', text: 'Sure. Get well soon. Goodbye.' },
            { speaker: 'Employee', text: 'Thank you, bye.' }
          ]
        },
        prediction: {
          riskScore: 10.0,
          flagged: 0,
          summary: 'Employee absent due to fever. Resting at home. Likely to return tomorrow.',
          recommendation: 'Mark as Sick Leave. Standard medical absence.'
        }
      },
      // 6. Sneha Iyer (Absent today - Transportation Strike)
      {
        employee: 'Sneha Iyer',
        date: today,
        status: 'Completed',
        lang: 'en-IN',
        duration: 70,
        tag: 'Transportation Strike',
        sentiment: 'Negative',
        transcript: {
          text: 'Bot: Hello, this is the AttendIQ HR Assistant calling for Sneha Iyer. We noticed you were not present today. Is everything alright?\nSneha Iyer: Hello. Actually, there is a sudden auto and bus strike in our area today. No cabs or autos are running, so I am completely stuck at home.\nBot: Oh, that is difficult. Are other teammates in your area facing this too?\nSneha Iyer: Yes, a few others also commute from here. We cannot get any transport. Is it possible to work from home today?\nBot: I will update your status as working from home due to transportation strike. Please coordinate with your department lead.\nSneha Iyer: Thank you so much, I will start my laptop and log in immediately. I appreciate the help.\nBot: You\'re welcome. Stay safe. Goodbye.',
          turns: [
            { speaker: 'Assistant', text: 'Hello, this is the AttendIQ HR Assistant calling for Sneha Iyer. We noticed you were not present today. Is everything alright?' },
            { speaker: 'Employee', text: 'Hello. Actually, there is a sudden auto and bus strike in our area today. No cabs or autos are running, so I am completely stuck at home.' },
            { speaker: 'Assistant', text: 'Oh, that is difficult. Are other teammates in your area facing this too?' },
            { speaker: 'Employee', text: 'Yes, a few others also commute from here. We cannot get any transport. Is it possible to work from home today?' },
            { speaker: 'Assistant', text: 'I will update your status as working from home due to transportation strike. Please coordinate with your department lead.' },
            { speaker: 'Employee', text: 'Thank you so much, I will start my laptop and log in immediately. I appreciate the help.' },
            { speaker: 'Assistant', text: 'You\'re welcome. Stay safe. Goodbye.' }
          ]
        },
        prediction: {
          riskScore: 25.0,
          flagged: 0,
          summary: 'Absent due to local public transport strike. Employee safe and logging in to work from home.',
          recommendation: 'Excused transportation absence. Approve WFH status.'
        }
      },
      // 7. Rahul Verma (Absent today - Personal Emergency - High Risk AI Flagged!)
      {
        employee: 'Rahul Verma',
        date: today,
        status: 'Completed',
        lang: 'en-IN',
        duration: 80,
        tag: 'Personal Emergency',
        sentiment: 'Negative',
        transcript: {
          text: 'Bot: Hello, this is the AttendIQ HR Assistant calling for Rahul Verma. We noticed you are not at work today. Is everything fine?\nRahul Verma: Hello, I have a major personal emergency at home today, so I cannot come. I am very stressed right now.\nBot: I understand, family emergencies can be hard. Do you need any assistance from HR or are you okay?\nRahul Verma: No, I just need some time off. To be honest, the recent shift changes are also taking a toll on me. I am feeling extremely exhausted.\nBot: I hear you. Exhaustion is a serious matter. We can schedule a session with our wellness team or discuss workload adjustments once you return.\nRahul Verma: Yes, please. I would like that. I will be back tomorrow and we can talk.\nBot: Sure. Take care of your emergency today. Goodbye.',
          turns: [
            { speaker: 'Assistant', text: 'Hello, this is the AttendIQ HR Assistant calling for Rahul Verma. We noticed you are not at work today. Is everything fine?' },
            { speaker: 'Employee', text: 'Hello, I have a major personal emergency at home today, so I cannot come. I am very stressed right now.' },
            { speaker: 'Assistant', text: 'I understand, family emergencies can be hard. Do you need any assistance from HR or are you okay?' },
            { speaker: 'Employee', text: 'No, I just need some time off. To be honest, the recent shift changes are also taking a toll on me. I am feeling extremely exhausted.' },
            { speaker: 'Assistant', text: 'I hear you. Exhaustion is a serious matter. We can schedule a session with our wellness team or discuss workload adjustments once you return.' },
            { speaker: 'Employee', text: 'Yes, please. I would like that. I will be back tomorrow and we can talk.' },
            { speaker: 'Assistant', text: 'Sure. Take care of your emergency today. Goodbye.' }
          ]
        },
        prediction: {
          riskScore: 78.0,
          flagged: 1, // HIGH RISK AI FLAGGED
          summary: 'Employee reports personal emergency combined with severe work exhaustion and stress from shift modifications.',
          recommendation: 'HIGH RISK. Schedule a conversation with employee and manager regarding shift rotation fatigue and burnout.'
        }
      },
      // 8. Rajesh Patil (Absent today - Call Pending)
      {
        employee: 'Rajesh Patil',
        date: today,
        status: 'Pending',
        lang: null,
        duration: null,
        tag: null,
        sentiment: null,
        transcript: null,
        prediction: null
      },
      // 9. Kavya Menon (Absent today - Call Pending)
      {
        employee: 'Kavya Menon',
        date: today,
        status: 'Pending',
        lang: null,
        duration: null,
        tag: null,
        sentiment: null,
        transcript: null,
        prediction: null
      }
    ];

    for (const log of callLogs) {
      const empId = empIds[log.employee];
      const tagId = log.tag ? tagIds[log.tag] : null;
      
      // Insert Call Log
      await db.query(
        `INSERT INTO call_logs (employee_id, call_date, call_status, language_detected, sentiment_label, call_duration, reason_tag_id) 
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [empId, log.date, log.status, log.lang, log.sentiment, log.duration, tagId]
      );

      // Get inserted call log ID
      const clRes = await db.query(
        'SELECT id FROM call_logs WHERE employee_id = $1 AND call_status = $2 ORDER BY id DESC LIMIT 1',
        [empId, log.status]
      );
      const callLogId = clRes.rows[0].id;

      // If completed, insert transcript and prediction
      if (log.status === 'Completed') {
        const speakerTurnsJson = db.isSQLite 
          ? JSON.stringify(log.transcript.turns) 
          : log.transcript.turns;

        await db.query(
          'INSERT INTO transcripts (call_log_id, transcript_text, speaker_turns) VALUES ($1, $2, $3)',
          [callLogId, log.transcript.text, speakerTurnsJson]
        );

        await db.query(
          `INSERT INTO predictions (call_log_id, risk_score, ai_flagged, analysis_summary, recommendation) 
           VALUES ($1, $2, $3, $4, $5)`,
          [callLogId, log.prediction.riskScore, log.prediction.flagged, log.prediction.summary, log.prediction.recommendation]
        );
      }
    }

    console.log('Seeded Indian call logs, transcripts, and AI predictions.');
    console.log('Seeding successfully completed!');
  } catch (error) {
    console.error('Seeding database failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  runSeed().then(() => process.exit(0));
}

module.exports = runSeed;
