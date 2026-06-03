import React, { useState, useEffect } from 'react';
import { 
  PhoneCall, 
  Search, 
  RefreshCw, 
  Play, 
  ExternalLink, 
  Loader2, 
  ChevronRight,
  MessageSquare,
  AlertTriangle
} from 'lucide-react';
import api from '../services/api';
import TranscriptModal from '../components/TranscriptModal';

const CallLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedCallId, setSelectedCallId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dialingIds, setDialingIds] = useState({}); // Track which logs are currently simulating inline

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await api.calls.getAll();
      setLogs(data);
    } catch (err) {
      console.error('Error fetching call logs:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenTranscript = (callId) => {
    setSelectedCallId(callId);
    setIsModalOpen(true);
  };

  const handleCloseTranscript = () => {
    setIsModalOpen(false);
    setSelectedCallId(null);
  };

  const triggerCallSimulation = async (e, callId) => {
    e.stopPropagation(); // Avoid opening modal immediately
    setDialingIds(prev => ({ ...prev, [callId]: true }));
    try {
      // Simulate telephony delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      await api.calls.triggerSimulation(callId);
      // Reload logs
      const data = await api.calls.getAll();
      setLogs(data);
    } catch (err) {
      console.error('Error simulating call:', err);
      alert('Failed to simulate call: ' + (err.response?.data?.error || err.message));
    } finally {
      setDialingIds(prev => ({ ...prev, [callId]: false }));
    }
  };

  // Helper to format duration in MM:SS
  const formatDuration = (seconds) => {
    if (seconds === null || seconds === undefined) return '—';
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec < 10 ? '0' : ''}${sec} mins`;
  };

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.employee_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.reason_tag && log.reason_tag.toLowerCase().includes(searchQuery.toLowerCase()));
      
    const matchesStatus = statusFilter === 'all' || log.call_status.toLowerCase() === statusFilter.toLowerCase();
    
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Filter and Actions Row */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search by employee name or reason tag..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-slate-950/40 text-slate-100 rounded-xl border border-slate-900 focus:border-indigo-500/50 focus:outline-none text-xs transition-colors"
          />
        </div>

        {/* Status filters & Reload */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 sm:flex-initial px-4 py-2.5 bg-slate-950/40 border border-slate-900 text-slate-300 rounded-xl text-xs focus:border-indigo-500/50 focus:outline-none transition-colors"
          >
            <option value="all">All Call Statuses</option>
            <option value="pending">Pending Calls</option>
            <option value="calling">Dialing / Calling</option>
            <option value="completed">Completed Calls</option>
            <option value="failed">Failed Connection</option>
          </select>

          <button 
            onClick={fetchLogs}
            className="p-2.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-950/40 text-slate-300 hover:text-white transition-colors"
            title="Refresh Logs List"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Logs Table */}
      <div className="glass-panel p-6 rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-900 text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-950/30">
                <th className="py-3.5 px-4 rounded-l-xl">Employee</th>
                <th className="py-3.5 px-4">Outreach Status</th>
                <th className="py-3.5 px-4">Lang Code</th>
                <th className="py-3.5 px-4">AI Reason Tag</th>
                <th className="py-3.5 px-4">Audio Duration</th>
                <th className="py-3.5 px-4">AI Sentiment</th>
                <th className="py-3.5 px-4">Burnout Risk</th>
                <th className="py-3.5 px-4 text-right rounded-r-xl">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-900/50 text-xs text-slate-300">
              {loading ? (
                <tr>
                  <td colSpan="8" className="py-12 text-center">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <RefreshCw className="h-6 w-6 text-indigo-500 animate-spin" />
                      <span className="text-slate-400 text-xs">Accessing call recordings log...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-slate-500 italic">
                    No outreach call records found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => {
                  const isDialing = !!dialingIds[log.id];
                  return (
                    <tr 
                      key={log.id} 
                      onClick={() => log.call_status === 'Completed' && handleOpenTranscript(log.id)}
                      className={`transition-colors ${log.call_status === 'Completed' ? 'hover:bg-slate-900/20 cursor-pointer' : 'hover:bg-slate-900/5'}`}
                    >
                      {/* Name */}
                      <td className="py-4 px-4 font-bold text-white">
                        {log.employee_name}
                        <span className="block text-[10px] text-slate-500 font-normal mt-0.5">{log.employee_email}</span>
                      </td>

                      {/* Status badge */}
                      <td className="py-4 px-4">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wide border ${
                          log.call_status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                          log.call_status === 'Pending' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse' :
                          log.call_status === 'Calling' || isDialing ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 animate-pulse' :
                          'bg-slate-500/10 text-slate-400 border-slate-800'
                        }`}>
                          {isDialing ? 'Calling...' : log.call_status}
                        </span>
                      </td>

                      {/* Language */}
                      <td className="py-4 px-4 font-medium text-slate-400 uppercase">
                        {log.language_detected || '—'}
                      </td>

                      {/* Reason Tag */}
                      <td className="py-4 px-4">
                        {log.reason_tag ? (
                          <span className={`font-semibold text-[10px] ${
                            log.reason_tag === 'Medical' ? 'text-indigo-400' :
                            log.reason_tag === 'Family Emergency' ? 'text-teal-400' :
                            log.reason_tag === 'Transportation' ? 'text-amber-400' :
                            log.reason_tag === 'Unexcused' ? 'text-rose-400 font-bold' :
                            'text-slate-400'
                          }`}>
                            {log.reason_tag}
                          </span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>

                      {/* Duration */}
                      <td className="py-4 px-4 font-medium text-slate-400">
                        {formatDuration(log.call_duration)}
                      </td>

                      {/* Sentiment */}
                      <td className="py-4 px-4">
                        {log.sentiment_label ? (
                          <span className={`inline-flex items-center gap-1 font-bold ${
                            log.sentiment_label === 'Positive' ? 'text-emerald-400' :
                            log.sentiment_label === 'Negative' ? 'text-rose-400' :
                            'text-slate-300'
                          }`}>
                            <MessageSquare className="h-3 w-3 opacity-60" /> {log.sentiment_label}
                          </span>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>

                      {/* Risk */}
                      <td className="py-4 px-4">
                        {log.risk_score !== null && log.risk_score !== undefined ? (
                          <div className="flex items-center gap-1.5 font-bold">
                            <span className={`${
                              log.risk_score > 60 ? 'text-rose-400' :
                              log.risk_score > 30 ? 'text-amber-400' : 'text-emerald-400'
                            }`}>{parseFloat(log.risk_score)}%</span>
                            {log.ai_flagged && (
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping" title="AI Burnout Flag" />
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-500">—</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-right">
                        {log.call_status === 'Pending' ? (
                          <button
                            disabled={isDialing}
                            onClick={(e) => triggerCallSimulation(e, log.id)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800/40 text-white rounded-lg text-[10px] font-bold shadow shadow-indigo-600/10 hover:shadow-indigo-600/25 transition-all duration-200"
                          >
                            {isDialing ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <Play className="h-3 w-3 fill-white" />
                            )}
                            {isDialing ? 'Calling...' : 'Dial Roster'}
                          </button>
                        ) : log.call_status === 'Completed' ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenTranscript(log.id);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-950/40 hover:bg-slate-900 border border-slate-900 hover:border-slate-800 rounded-lg text-[10px] font-bold text-slate-300 hover:text-white transition-colors"
                          >
                            Transcript <ChevronRight className="h-3 w-3" />
                          </button>
                        ) : (
                          <span className="text-slate-500 text-[10px] italic">Failed Connection</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Analysis drawer */}
      <TranscriptModal
        callId={selectedCallId}
        isOpen={isModalOpen}
        onClose={handleCloseTranscript}
        onCallCompleted={fetchLogs}
      />
    </div>
  );
};

export default CallLogs;
