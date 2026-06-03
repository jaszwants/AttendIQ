# AttendIQ — AI-Powered Attendance Management for HR

AttendIQ is an AI-powered attendance tracking and automated calling follow-up system built for modern HR teams. It helps capture absenteeism, schedules automatic AI telephone follow-ups to compile transcripts, categorizes reasons using NLP, and alerts administrators of high-burnout/attrition risks.

This repository hosts **Phase 1 MVP**, structured with separated frontend (React + Vite + Tailwind CSS) and backend (Node.js + Express + PG/SQLite) projects.

---

## Technical Features Implemented
1. **Interactive Dashboard**: KPI summaries, Weekly Absence Trends area chart, Department Absence Rates bar chart, and recent absentees tracker.
2. **Employee Directory (CRUD)**: Adding, searching, editing, and deleting employee profiles.
3. **Attendance Roster Sheet**: Interactive calendar selector, Present/Absent/Leave quick-mark buttons with local statistic summaries, and bulk roster updates.
4. **AI Call Logs History**: Comprehensive history logs showing statuses, language detection, duration, and sentiment. Includes a **Trigger Call Simulation** that plays a calling visual and inserts realistic transcripts and predictions.
5. **Universal Database Layer**: Full PostgreSQL configuration with an **automatic SQLite fallback file database** so the app runs out-of-the-box with zero initial setup.
6. **Smart Auto-Seeder**: Detects if database contains no records on startup and seeds 8 employees, 7-day historical attendance trends, reasons, and completed call transcripts automatically.

---

## Project Structure
```
AttendIQ/
├── backend/            # Express.js REST API
│   ├── config/         # Database configuration (Postgres/SQLite) and DDL schemas
│   ├── controllers/    # Employee, attendance, dashboard, call controllers
│   ├── routes/         # Router declarations
│   ├── services/       # AI Call Simulator and integration placeholders
│   ├── seed.js         # Script to populate database with realistic sample data
│   └── server.js       # Main server entrypoint
└── frontend/           # React + Vite + Tailwind CSS SPA
    ├── src/
    │   ├── components/ # Layout, StatCard, and TranscriptModal
    │   ├── pages/      # Dashboard, Employees, Attendance, CallLogs
    │   └── services/   # Axios client matching API routes
    └── tailwind.config.js
```

---

## Installation & Setup

### Prerequisites
* [Node.js](https://nodejs.org/) (v18.0.0+ recommended)
* npm (v9.0.0+)

---

### Step 1: Start the Backend Server
The backend will automatically create and seed a SQLite database file if PostgreSQL environment credentials are left empty or commented out.

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. The environment variables are pre-configured in `.env` to default to SQLite fallback. If you want to connect to a live PostgreSQL database, copy `.env.example` to `.env` and fill in your PG connection parameters:
   ```env
   # PostgreSQL configuration (Optional - fallback will run automatically if empty)
   # DATABASE_URL=postgresql://username:password@localhost:5432/attendiq
   ```
3. Start the backend developer server:
   ```bash
   npm run dev
   ```
   *The backend will run on **http://localhost:5000**. On its first boot, it will print `Database contains 0 employees. Auto-seeding realistic dummy data...` and populate your database.*

---

### Step 2: Start the Frontend React Client
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the frontend dependencies (uses legacy peer deps for React 19 compatibility):
   ```bash
   npm install --legacy-peer-deps
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend client will boot on **http://localhost:5173** (or the next available port).*

---

## Verifying the Workflows (Phase 1)
1. **Explore Analytics**: Go to `http://localhost:5173` to see statistics loaded immediately. Verify that the Recharts area graph represents weekly absences and the department rates are loaded.
2. **Add/Edit Employees**: Go to the **Employees** page, search for a name, edit an age, or insert a new colleague.
3. **Log Daily Attendance**: Go to the **Attendance** page. Select a date. Change statuses for any employee and save.
   * *Tip*: If you mark a previously present employee as **Absent** and click **Save Roster**, a pending call log will automatically be queued for them in the background!
4. **Trigger call simulation**: Go to **AI Call Logs**. You will see any pending follow-up calls. Click **Dial Roster** (or inspect the case drawer and click **Simulate AI Call Now**). The button will simulate dialing, dial the colleague, converse using our template, perform sentiment analysis, calculate risk score, and generate a transcript review.
