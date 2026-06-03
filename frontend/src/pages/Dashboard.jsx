import React, { useState, useEffect } from 'react';
import { 
  Users, 
  UserMinus, 
  PhoneCall, 
  AlertCircle, 
  ExternalLink,
  RefreshCw,
  TrendingUp,
  Building2,
  CalendarCheck
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import api from '../services/api';
import StatCard from '../components/StatCard';
import TranscriptModal from '../components/TranscriptModal';

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [selectedCallId, setSelectedCallId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const todayStr = new Date().toISOString().split('T')[0];
      const data = await api.dashboard.getStats(todayStr);
      setStats(data);
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenTranscript = (callId) => {
    if (callId) {
      setSelectedCallId(callId);
      setIsModalOpen(true);
    }
  };

  const handleCloseTranscript = () => {
    setIsModalOpen(false);
    setSelectedCallId(null);
  };

  // Custom colors for charts
  const CHART_COLORS = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#8B5CF6'];

  if (loading || !stats) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-3">
        <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin" />
        <p className="text-sm text-slate-400">Compiling HR dashboard analytics...</p>
      </div>
    );
  }

  const { summary, weeklyTrend, departmentAbsenceRate, recentAbsentees } = stats;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Upper Grid: KPI Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Employees"
          value={summary.totalEmployees}
          icon={Users}
          color="indigo"
          description="Active corporate roster"
        />
        <StatCard
          title="Absent Today"
          value={summary.absentToday}
          icon={UserMinus}
          color="rose"
          description="Flagged unexplained absences"
        />
        <StatCard
          title="Calls Pending"
          value={summary.callsPending}
          icon={PhoneCall}
          color="amber"
          description="AI outreach scripts queued"
        />
        <StatCard
          title="AI Flagged Cases"
          value={summary.aiFlaggedCases}
          icon={AlertCircle}
          color="rose"
          description="High burnout risk triggers"
        />
      </div>

      {/* Middle Grid: Recharts Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Absence Trend */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2 flex flex-col h-[350px]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-indigo-400" /> Weekly Absence Trend
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">Historical daily absentee count</p>
            </div>
            <span className="text-[10px] text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md font-semibold border border-indigo-500/20">
              Last 7 Days
            </span>
          </div>

          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAbsences" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F46E5" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                <XAxis 
                  dataKey="label" 
                  stroke="#64748B" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                />
                <YAxis 
                  stroke="#64748B" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                  allowDecimals={false}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0F172A', 
                    borderColor: '#1E293B',
                    borderRadius: '12px',
                    color: '#F8FAFC',
                    fontSize: '11px',
                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3)'
                  }}
                  itemStyle={{ color: '#818CF8' }}
                  labelStyle={{ color: '#94A3B8', fontWeight: 'bold' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="absences" 
                  stroke="#6366F1" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorAbsences)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Absence Rate */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col h-[350px]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h4 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
                <Building2 className="h-4 w-4 text-teal-400" /> Department Absence Rates
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">Average absenteeism percentage</p>
            </div>
          </div>

          <div className="flex-1 min-h-0">
            {departmentAbsenceRate.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 text-xs">
                No historical records found.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={departmentAbsenceRate} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                  <XAxis 
                    dataKey="department" 
                    stroke="#64748B" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="#64748B" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                    unit="%"
                  />
                  <Tooltip
                    contentStyle={{ 
                      backgroundColor: '#0F172A', 
                      borderColor: '#1E293B',
                      borderRadius: '12px',
                      color: '#F8FAFC',
                      fontSize: '11px'
                    }}
                    formatter={(value) => [`${value}%`, 'Absence Rate']}
                  />
                  <Bar dataKey="rate" radius={[4, 4, 0, 0]} maxBarSize={30}>
                    {departmentAbsenceRate.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Absentees */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h4 className="text-sm font-bold text-white tracking-wide flex items-center gap-2">
              <CalendarCheck className="h-4.5 w-4.5 text-rose-400" /> Recent Absentees & Case Trackers
            </h4>
            <p className="text-[11px] text-slate-400 mt-0.5">Logs of recent absent roster entries and AI follow-up stats</p>
          </div>
          <button 
            onClick={fetchDashboardData}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-800 hover:border-slate-700 bg-slate-950/40 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            <RefreshCw className="h-3 w-3" /> Refresh Roster
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-900 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-950/30">
                <th className="py-3.5 px-4 rounded-l-xl">Employee</th>
                <th className="py-3.5 px-4">Department & Role</th>
                <th className="py-3.5 px-4">Absence Date</th>
                <th className="py-3.5 px-4">Outreach Status</th>
                <th className="py-3.5 px-4">AI Reason Tag</th>
                <th className="py-3.5 px-4">Burnout Risk</th>
                <th className="py-3.5 px-4 text-right rounded-r-xl">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/50 text-xs text-slate-300">
              {recentAbsentees.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center text-slate-500 italic">
                    No unexplained absences reported recently.
                  </td>
                </tr>
              ) : (
                recentAbsentees.map((abs, i) => (
                  <tr key={i} className="hover:bg-slate-900/20 transition-colors">
                    <td className="py-4 px-4 font-bold text-white">
                      {abs.employee_name}
                    </td>
                    <td className="py-4 px-4">
                      <div className="font-medium">{abs.department}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{abs.role}</div>
                    </td>
                    <td className="py-4 px-4 font-medium">
                      {new Date(abs.absence_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide border ${
                        abs.call_status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        abs.call_status === 'Pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse' :
                        abs.call_status === 'Calling' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 animate-pulse' :
                        'bg-slate-500/10 text-slate-400 border-slate-800'
                      }`}>
                        {abs.call_status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className={`font-semibold text-[10px] ${
                        abs.reason_tag === 'Medical' ? 'text-indigo-400' :
                        abs.reason_tag === 'Family Emergency' ? 'text-teal-400' :
                        abs.reason_tag === 'Transportation' ? 'text-amber-400' :
                        abs.reason_tag === 'Unexcused' ? 'text-rose-400 font-bold' :
                        'text-slate-400'
                      }`}>
                        {abs.reason_tag}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      {abs.risk_score !== null ? (
                        <div className="flex items-center gap-1.5">
                          <span className={`font-bold ${
                            abs.risk_score > 60 ? 'text-rose-400' :
                            abs.risk_score > 30 ? 'text-amber-400' : 'text-emerald-400'
                          }`}>{abs.risk_score}%</span>
                          {abs.ai_flagged && (
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" title="AI Flagged Alert" />
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-500">N/A</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right">
                      {abs.call_log_id ? (
                        <button
                          onClick={() => handleOpenTranscript(abs.call_log_id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/10 hover:bg-indigo-600 text-indigo-400 hover:text-white rounded-lg text-[10px] font-bold border border-indigo-500/25 hover:border-indigo-600 transition-all duration-200"
                        >
                          Assess Case <ExternalLink className="h-3 w-3" />
                        </button>
                      ) : (
                        <span className="text-slate-500 text-[10px] italic">Not Queued</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Case Details Sidebar Modal */}
      <TranscriptModal
        callId={selectedCallId}
        isOpen={isModalOpen}
        onClose={handleCloseTranscript}
        onCallCompleted={fetchDashboardData}
      />
    </div>
  );
};

export default Dashboard;
