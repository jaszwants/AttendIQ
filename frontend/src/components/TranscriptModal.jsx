import React, { useState } from 'react';
import { 
  X, 
  PhoneCall, 
  BrainCircuit, 
  AlertTriangle, 
  MessageSquare, 
  ChevronRight, 
  ShieldAlert,
  Loader2,
  Clock,
  Globe
} from 'lucide-react';
import api from '../services/api';

const TranscriptModal = ({ callId, isOpen, onClose, onCallCompleted }) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [simulating, setSimulating] = useState(false);

  // Fetch details when modal opens and callId is set
  React.useEffect(() => {
    if (isOpen && callId) {
      fetchDetails();
    } else {
      setData(null);
    }
  }, [isOpen, callId]);

  const fetchDetails = async () => {
    setLoading(true);
    try {
      const res = await api.calls.getDetails(callId);
      setData(res);
    } catch (err) {
      console.error('Error fetching call details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulate = async () => {
    setSimulating(true);
    try {
      // Simulate calling duration delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      await api.calls.triggerSimulation(callId);
      await fetchDetails();
      if (onCallCompleted) {
        onCallCompleted();
      }
    } catch (err) {
      console.error('Error simulating call:', err);
    } finally {
      setSimulating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end bg-black/60 backdrop-blur-sm transition-opacity duration-300">
      {/* Modal Slide-over content */}
      <div className="w-full max-w-2xl h-screen bg-[#070B18] border-l border-slate-900 shadow-2xl flex flex-col relative animate-slide-in overflow-hidden">
        {/* Glow Effects inside Modal */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-glow-indigo opacity-20 pointer-events-none" />

        {/* Modal Header */}
        <div className="p-6 border-b border-slate-900 flex items-center justify-between bg-slate-950/60 sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 text-indigo-400 rounded-xl border border-indigo-500/20">
              <BrainCircuit className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">AI Case Analysis</h3>
              <p className="text-xs text-slate-400">Review call recording transcripts and prediction logs</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-900 text-slate-400 hover:text-white rounded-lg transition-colors border border-transparent hover:border-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 relative">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-64 gap-3">
              <Loader2 className="h-8 w-8 text-indigo-500 animate-spin" />
              <p className="text-sm text-slate-400">Loading AI assessment data...</p>
            </div>
          ) : !data ? (
            <p className="text-slate-400 text-center py-8">Failed to load call data.</p>
          ) : (
            <>
              {/* Employee Overview Header */}
              <div className="glass-panel p-5 rounded-2xl flex items-center justify-between border-slate-900">
                <div>
                  <h4 className="text-lg font-extrabold text-white">{data.employee_name}</h4>
                  <p className="text-xs text-indigo-400 mt-0.5">{data.employee_role} • {data.employee_department}</p>
                  <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-slate-500" /> {new Date(data.call_date).toLocaleTimeString()}</span>
                    {data.language_detected && (
                      <span className="flex items-center gap-1"><Globe className="h-3.5 w-3.5 text-slate-500" /> {data.language_detected}</span>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                    data.call_status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    data.call_status === 'Pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse' :
                    data.call_status === 'Calling' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 animate-pulse' :
                    'bg-slate-500/10 text-slate-400 border border-slate-500/20'
                  }`}>
                    {data.call_status}
                  </span>
                  <p className="text-[10px] text-slate-500 mt-1.5">
                    ID: #{data.id}
                  </p>
                </div>
              </div>

              {/* PENDING CALL: SIMULATION TRIGGER */}
              {data.call_status === 'Pending' && (
                <div className="glass-panel p-6 rounded-2xl border-dashed border-indigo-500/30 bg-indigo-950/5 flex flex-col items-center text-center gap-4">
                  <div className="p-4 bg-indigo-600/10 text-indigo-400 rounded-full border border-indigo-500/20 relative">
                    {simulating ? (
                      <Loader2 className="h-10 w-10 animate-spin text-indigo-400" />
                    ) : (
                      <>
                        <div className="w-10 h-10 rounded-full bg-indigo-500/20 animate-ping absolute top-4 left-4" />
                        <PhoneCall className="h-10 w-10 text-indigo-400 relative" />
                      </>
                    )}
                  </div>
                  <div>
                    <h5 className="text-sm font-bold text-white">Trigger AI Follow-up</h5>
                    <p className="text-xs text-slate-400 max-w-sm mt-1">
                      Start the automated HR calling script simulation to collect absence reasons, analyze sentiments, and generate predictions.
                    </p>
                  </div>
                  <button
                    disabled={simulating}
                    onClick={handleSimulate}
                    className="mt-2 flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-800/40 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/25 transition-all duration-200"
                  >
                    {simulating ? 'Calling & Processing...' : 'Simulate AI Call Now'}
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* COMPLETED CALL: DETAILS */}
              {data.call_status === 'Completed' && (
                <>
                  {/* AI Metrics: Risk & Sentiment */}
                  <div className="grid grid-cols-2 gap-4">
                    {/* Sentiment Box */}
                    <div className="glass-panel p-4 rounded-xl flex items-center justify-between border-slate-900 bg-slate-950/20">
                      <div>
                        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">AI Sentiment Label</p>
                        <p className={`text-base font-bold mt-1.5 ${
                          data.sentiment_label === 'Positive' ? 'text-emerald-400' :
                          data.sentiment_label === 'Negative' ? 'text-rose-400' : 'text-slate-300'
                        }`}>{data.sentiment_label}</p>
                        <p className="text-[10px] text-slate-400 mt-1">Tone analysis of speech signals</p>
                      </div>
                      <div className={`p-2.5 rounded-lg border ${
                        data.sentiment_label === 'Positive' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        data.sentiment_label === 'Negative' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                        'bg-slate-500/10 text-slate-300 border-slate-700/20'
                      }`}>
                        <MessageSquare className="h-5 w-5" />
                      </div>
                    </div>

                    {/* Risk Score Box */}
                    <div className="glass-panel p-4 rounded-xl flex items-center justify-between border-slate-900 bg-slate-950/20">
                      <div>
                        <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">AI Burnout Risk</p>
                        <p className={`text-base font-bold mt-1.5 ${
                          data.prediction?.risk_score > 60 ? 'text-rose-400' :
                          data.prediction?.risk_score > 30 ? 'text-amber-400' : 'text-emerald-400'
                        }`}>{data.prediction?.risk_score}%</p>
                        <p className="text-[10px] text-slate-400 mt-1">Attrition and stress likelihood</p>
                      </div>
                      
                      {/* Risk circular indicator */}
                      <div className="relative flex items-center justify-center">
                        <svg className="w-12 h-12 transform -rotate-90">
                          <circle cx="24" cy="24" r="20" className="text-slate-800" strokeWidth="3" stroke="currentColor" fill="transparent" />
                          <circle 
                            cx="24" 
                            cy="24" 
                            r="20" 
                            className={`${
                              data.prediction?.risk_score > 60 ? 'text-rose-500' :
                              data.prediction?.risk_score > 30 ? 'text-amber-500' : 'text-emerald-500'
                            }`}
                            strokeWidth="3" 
                            strokeDasharray={2 * Math.PI * 20}
                            strokeDashoffset={2 * Math.PI * 20 * (1 - (data.prediction?.risk_score || 0) / 100)}
                            strokeLinecap="round"
                            stroke="currentColor" 
                            fill="transparent" 
                          />
                        </svg>
                        <span className="absolute text-[8px] font-bold text-slate-300">{data.prediction?.risk_score}%</span>
                      </div>
                    </div>
                  </div>

                  {/* AI Prediction summary & Recommendation */}
                  {data.prediction?.ai_flagged && (
                    <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 flex items-start gap-3">
                      <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <h6 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                          <ShieldAlert className="h-4 w-4" /> Attention Required: AI Flagged Case
                        </h6>
                        <p className="text-xs text-rose-300/90 mt-1 font-medium leading-relaxed">
                          This case has been flagged due to high burnout metrics and elevated risk factors. HR outreach should be expedited.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Analysis Summary */}
                  <div className="space-y-2">
                    <h5 className="text-xs font-bold text-white uppercase tracking-wider">AI Summary</h5>
                    <div className="glass-panel p-4 rounded-xl border-slate-900 bg-slate-950/20">
                      <p className="text-xs text-slate-300 leading-relaxed font-medium">
                        {data.prediction?.analysis_summary || 'No summary generated.'}
                      </p>
                    </div>
                  </div>

                  {/* HR Recommendation */}
                  <div className="space-y-2">
                    <h5 className="text-xs font-bold text-white uppercase tracking-wider">HR Recommended Action</h5>
                    <div className="glass-panel p-4 rounded-xl border-slate-900 bg-slate-950/20">
                      <p className="text-xs text-indigo-300 leading-relaxed font-medium">
                        {data.prediction?.recommendation || 'No recommendation.'}
                      </p>
                    </div>
                  </div>

                  {/* Dialogue Transcript turns */}
                  <div className="space-y-3 pt-2">
                    <h5 className="text-xs font-bold text-white uppercase tracking-wider">Call Transcript Preview</h5>
                    <div className="glass-panel p-4 rounded-xl border-slate-900 bg-slate-950/20 space-y-4 max-h-[300px] overflow-y-auto">
                      {data.transcript?.speaker_turns ? (
                        data.transcript.speaker_turns.map((turn, i) => {
                          const isBot = turn.speaker === 'Assistant' || turn.speaker === 'Bot';
                          return (
                            <div key={i} className={`flex flex-col ${isBot ? 'items-start' : 'items-end'}`}>
                              <span className="text-[10px] text-slate-500 font-semibold mb-1 uppercase tracking-wide px-1">
                                {isBot ? 'AttendIQ Agent' : data.employee_name}
                              </span>
                              <div className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                                isBot 
                                  ? 'bg-slate-900 text-slate-300 rounded-tl-none border border-slate-800/40' 
                                  : 'bg-indigo-600/10 text-indigo-200 rounded-tr-none border border-indigo-500/20'
                              }`}>
                                {turn.text}
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <p className="text-slate-500 text-xs italic text-center py-4">Transcript content is unavailable.</p>
                      )}
                    </div>
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TranscriptModal;
