import React, { useState, useEffect } from 'react';
import { 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  Save, 
  RefreshCw, 
  CheckCircle,
  AlertCircle,
  HelpCircle,
  Clock,
  UserCheck,
  UserMinus,
  Plane
} from 'lucide-react';
import api from '../services/api';

const Attendance = () => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [roster, setRoster] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    fetchRoster();
  }, [date]);

  const fetchRoster = async () => {
    setLoading(true);
    setMessage({ text: '', type: '' });
    setIsDirty(false);
    try {
      const data = await api.attendance.getByDate(date);
      setRoster(data);
    } catch (err) {
      console.error('Error fetching attendance roster:', err);
      setMessage({ text: 'Failed to load roster for the selected date.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  // Change individual attendance status in local state
  const handleStatusChange = (employeeId, newStatus) => {
    setRoster(prev => 
      prev.map(item => 
        item.employee_id === employeeId 
          ? { ...item, status: newStatus } 
          : item
      )
    );
    setIsDirty(true);
  };

  // Quick action: Mark all unmarked as Present
  const handleMarkAllPresent = () => {
    setRoster(prev => 
      prev.map(item => 
        item.status === 'Unmarked' 
          ? { ...item, status: 'Present' } 
          : item
      )
    );
    setIsDirty(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage({ text: '', type: '' });
    try {
      const logs = roster.map(r => ({
        employee_id: r.employee_id,
        status: r.status === 'Unmarked' ? 'Present' : r.status // Default to Present if left unmarked
      }));

      await api.attendance.save(date, logs);
      setMessage({ text: 'Attendance roster saved successfully!', type: 'success' });
      setIsDirty(false);
      
      // Reload roster to reflect updated dates/logs from database
      setTimeout(() => {
        fetchRoster();
      }, 1000);
    } catch (err) {
      console.error('Error saving attendance roster:', err);
      setMessage({ text: 'Failed to save attendance records.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  // Shift date by +/- 1 day
  const handleShiftDate = (days) => {
    const current = new Date(date);
    current.setDate(current.getDate() + days);
    setDate(current.toISOString().split('T')[0]);
  };

  const setDateToToday = () => {
    setDate(new Date().toISOString().split('T')[0]);
  };

  // Computations for local stats
  const stats = roster.reduce(
    (acc, curr) => {
      if (curr.status === 'Present') acc.present++;
      else if (curr.status === 'Absent') acc.absent++;
      else if (curr.status === 'Leave') acc.leave++;
      else acc.unmarked++;
      return acc;
    },
    { present: 0, absent: 0, leave: 0, unmarked: 0 }
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Roster date controller banner */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Date Selector Navigation */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleShiftDate(-1)}
            className="p-2 bg-slate-950/40 hover:bg-slate-900 border border-slate-900 rounded-xl text-slate-400 hover:text-white transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          
          <div className="relative">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-4 py-2 bg-slate-950/40 border border-slate-900 focus:border-indigo-500/50 rounded-xl text-xs font-semibold text-white focus:outline-none transition-colors"
            />
          </div>

          <button 
            onClick={() => handleShiftDate(1)}
            className="p-2 bg-slate-950/40 hover:bg-slate-900 border border-slate-900 rounded-xl text-slate-400 hover:text-white transition-colors"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <button 
            onClick={setDateToToday}
            className="px-3 py-2 bg-slate-950/40 hover:bg-slate-900 border border-slate-900 rounded-xl text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Today
          </button>
        </div>

        {/* Dynamic local metrics summary */}
        <div className="flex items-center gap-4 flex-wrap justify-center text-xs font-semibold">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-emerald-400">
            <UserCheck className="h-4 w-4" /> Present: {stats.present}
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/5 border border-rose-500/10 text-rose-400">
            <UserMinus className="h-4 w-4" /> Absent: {stats.absent}
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/5 border border-amber-500/10 text-amber-400">
            <Plane className="h-4 w-4" /> Leave: {stats.leave}
          </div>
          {stats.unmarked > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-500/5 border border-slate-800 text-slate-400">
              <HelpCircle className="h-4 w-4 animate-pulse" /> Unmarked: {stats.unmarked}
            </div>
          )}
        </div>

        {/* Global Save Controls */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          {stats.unmarked > 0 && (
            <button
              onClick={handleMarkAllPresent}
              className="flex-1 md:flex-initial text-slate-300 hover:text-white bg-slate-950/40 border border-slate-900 hover:border-slate-800 rounded-xl px-3 py-2 text-xs font-semibold transition-colors"
            >
              Fill Remaining Present
            </button>
          )}
          <button
            disabled={saving || !isDirty}
            onClick={handleSave}
            className="flex-1 md:flex-initial flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800/20 disabled:text-indigo-400/50 disabled:border-transparent text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/25 transition-all duration-200"
          >
            {saving ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? 'Saving...' : 'Save Roster'}
          </button>
        </div>
      </div>

      {/* Roster Alerts and Notifications */}
      {message.text && (
        <div className={`p-4 rounded-xl flex items-start gap-3 border ${
          message.type === 'success' 
            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300' 
            : 'bg-rose-500/10 border-rose-500/25 text-rose-300'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="h-5 w-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 text-rose-400 shrink-0" />
          )}
          <span className="text-xs font-medium">{message.text}</span>
        </div>
      )}

      {isDirty && !message.text && (
        <div className="p-3 bg-indigo-500/5 border border-indigo-500/15 text-indigo-400 rounded-xl flex items-center gap-2 text-xs font-medium">
          <Clock className="h-4 w-4 animate-pulse" /> You have unsaved changes in the roster. Make sure to click "Save Roster" to save your updates.
        </div>
      )}

      {/* Main Roster Sheet */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-900 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-950/30">
                <th className="py-3.5 px-4 rounded-l-xl">Employee</th>
                <th className="py-3.5 px-4">Department & Role</th>
                <th className="py-3.5 px-4 text-center rounded-r-xl">Mark Attendance Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/50 text-xs text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan="3" className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RefreshCw className="h-6 w-6 text-indigo-500 animate-spin" />
                      <span className="text-slate-400 text-xs">Fetching daily attendance list...</span>
                    </div>
                  </td>
                </tr>
              ) : roster.length === 0 ? (
                <tr>
                  <td colSpan="3" className="py-8 text-center text-slate-500 italic">
                    No employees exist in directory. Head to the "Employees" tab to add them first.
                  </td>
                </tr>
              ) : (
                roster.map((row) => (
                  <tr key={row.employee_id} className="hover:bg-slate-900/10 transition-colors">
                    <td className="py-4 px-4 font-bold text-white">
                      {row.name}
                      <span className="block text-[10px] text-slate-500 font-normal mt-0.5">{row.email}</span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-semibold text-slate-200">{row.department || 'N/A'}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{row.role || 'N/A'}</div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex justify-center items-center gap-2">
                        {/* Present Button */}
                        <button
                          onClick={() => handleStatusChange(row.employee_id, 'Present')}
                          className={`flex-1 max-w-[100px] py-2 rounded-xl text-[10px] font-bold border uppercase tracking-wider transition-all duration-200 ${
                            row.status === 'Present'
                              ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400 shadow-md shadow-emerald-500/5'
                              : 'bg-slate-950/20 border-slate-900 text-slate-400 hover:text-slate-200 hover:border-slate-800'
                          }`}
                        >
                          Present
                        </button>

                        {/* Absent Button */}
                        <button
                          onClick={() => handleStatusChange(row.employee_id, 'Absent')}
                          className={`flex-1 max-w-[100px] py-2 rounded-xl text-[10px] font-bold border uppercase tracking-wider transition-all duration-200 ${
                            row.status === 'Absent'
                              ? 'bg-rose-500/15 border-rose-500/35 text-rose-400 shadow-md shadow-rose-500/5'
                              : 'bg-slate-950/20 border-slate-900 text-slate-400 hover:text-slate-200 hover:border-slate-800'
                          }`}
                        >
                          Absent
                        </button>

                        {/* Leave Button */}
                        <button
                          onClick={() => handleStatusChange(row.employee_id, 'Leave')}
                          className={`flex-1 max-w-[100px] py-2 rounded-xl text-[10px] font-bold border uppercase tracking-wider transition-all duration-200 ${
                            row.status === 'Leave'
                              ? 'bg-amber-500/15 border-amber-500/35 text-amber-400 shadow-md shadow-amber-500/5'
                              : 'bg-slate-950/20 border-slate-900 text-slate-400 hover:text-slate-200 hover:border-slate-800'
                          }`}
                        >
                          Leave
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Attendance;
