import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  CalendarCheck, 
  PhoneCall, 
  Activity, 
  TrendingUp,
  Brain
} from 'lucide-react';

const Layout = ({ children, activePage, setActivePage }) => {
  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'employees', name: 'Employees', icon: Users },
    { id: 'attendance', name: 'Attendance', icon: CalendarCheck },
    { id: 'calls', name: 'AI Call Logs', icon: PhoneCall },
  ];

  return (
    <div className="flex h-screen bg-[#050811] text-slate-100 overflow-hidden font-sans">
      {/* Sidebar Glow Behind logo */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-glow-indigo opacity-30 pointer-events-none" />

      {/* Sidebar Component */}
      <aside className="w-64 glass-panel border-r border-slate-900 flex flex-col z-10">
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-900 flex items-center gap-3">
          <div className="p-2.5 bg-indigo-600/20 text-indigo-400 rounded-xl border border-indigo-500/20">
            <Brain className="h-6 w-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
              Attend<span className="text-indigo-400">IQ</span>
            </h1>
            <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase bg-slate-900 px-1.5 py-0.5 rounded-md border border-slate-800">
              AI Attendance
            </span>
          </div>
        </div>

        {/* Navigation Options */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${
                  isActive 
                    ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/20' 
                    : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-100 border border-transparent'
                }`}
              >
                <Icon className={`h-4.5 w-4.5 transition-transform duration-200 group-hover:scale-110 ${
                  isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
                }`} />
                {item.name}
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400 shadow-md shadow-indigo-500/50" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer/System Health */}
        <div className="p-4 border-t border-slate-900 bg-slate-950/40">
          <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping absolute" />
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 relative" />
            <div className="text-xs">
              <p className="font-semibold text-slate-300">System Online</p>
              <p className="text-[10px] text-slate-500">AI Engine Ready</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto relative z-0">
        {/* Glow backdrop inside content */}
        <div className="absolute top-20 right-20 bg-glow-teal opacity-20 pointer-events-none" />

        {/* Top Navbar */}
        <header className="h-16 border-b border-slate-900 px-8 flex items-center justify-between glass-panel sticky top-0 z-20 backdrop-blur-md">
          <div>
            <h2 className="text-lg font-bold text-white tracking-wide capitalize">
              {activePage === 'dashboard' ? 'Overview Analytics' : activePage}
            </h2>
            <p className="text-xs text-slate-400">
              Welcome back to your AttendIQ HR console.
            </p>
          </div>

          <div className="flex items-center gap-4">
            {/* Live Clock / Date display */}
            <div className="text-right">
              <p className="text-xs text-slate-300 font-medium">
                {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
              </p>
              <p className="text-[10px] text-slate-500">GMT+05:30</p>
            </div>
          </div>
        </header>

        {/* Page Inner Content */}
        <div className="flex-1 p-8 relative">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
