import React from 'react';

const StatCard = ({ title, value, icon: Icon, color, description }) => {
  // Map color schemes
  const colorMaps = {
    indigo: {
      border: 'hover:border-indigo-500/30',
      iconBg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      glow: 'shadow-indigo-500/5',
    },
    rose: {
      border: 'hover:border-rose-500/30',
      iconBg: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      glow: 'shadow-rose-500/5',
    },
    amber: {
      border: 'hover:border-amber-500/30',
      iconBg: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      glow: 'shadow-amber-500/5',
    },
    emerald: {
      border: 'hover:border-emerald-500/30',
      iconBg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      glow: 'shadow-emerald-500/5',
    },
  };

  const scheme = colorMaps[color] || colorMaps.indigo;

  return (
    <div className={`glass-panel glass-card-hover p-6 rounded-2xl flex flex-col justify-between relative overflow-hidden group shadow-lg ${scheme.border} ${scheme.glow}`}>
      {/* Background glow hover animation */}
      <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-slate-900 rounded-full group-hover:scale-150 transition-transform duration-500 -z-10 opacity-30" />

      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {title}
          </p>
          <h3 className="text-3xl font-extrabold text-white mt-2 tracking-tight">
            {value}
          </h3>
        </div>
        
        <div className={`p-3 rounded-xl border ${scheme.iconBg} transition-transform duration-300 group-hover:scale-110`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-900/50 flex items-center justify-between">
        <span className="text-[11px] text-slate-400 font-medium">
          {description}
        </span>
      </div>
    </div>
  );
};

export default StatCard;
