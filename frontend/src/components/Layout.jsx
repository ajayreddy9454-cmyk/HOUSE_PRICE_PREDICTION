import { useState } from 'react';
import {
  LayoutDashboard,
  UserCheck,
  TrendingUp,
  BarChart3,
  History,
  Info,
  Menu,
  X,
  Cpu,
  Activity,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'home', label: 'Home Dashboard', icon: LayoutDashboard, accent: 'text-cyan-400' },
  { id: 'predict', label: 'Employee Details', icon: UserCheck, accent: 'text-purple-400' },
  { id: 'results', label: 'Prediction Results', icon: TrendingUp, accent: 'text-teal-400' },
  { id: 'performance', label: 'Model Performance', icon: BarChart3, accent: 'text-orange-400' },
  { id: 'history', label: 'Prediction History', icon: History, accent: 'text-cyan-400' },
  { id: 'about', label: 'About Project', icon: Info, accent: 'text-purple-400' },
];

export default function Layout({
  activePage,
  onNavigate,
  backendStatus,
  selectedModelName,
  children,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#080d1a] text-white flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-[#0c1324] border-b border-slate-800/80 sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-500 via-cyan-500 to-teal-400 flex items-center justify-center shadow-lg shadow-purple-500/20">
            <Cpu className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight">SalaryAI</p>
            <p className="text-[11px] text-slate-400">ML Prediction Suite</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="p-2 rounded-lg bg-slate-800/70 text-slate-200 hover:bg-slate-700/70 transition"
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-30 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-72 shrink-0 bg-[#0c1324]/95 backdrop-blur-md border-r border-slate-800/80 flex flex-col justify-between transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-purple-500 via-cyan-500 to-teal-400 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Cpu className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-tight text-white">
                Employee Salary
              </h1>
              <p className="text-xs font-medium text-cyan-400">AI / ML Predictor</p>
            </div>
          </div>

          <nav className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-purple-600/25 via-cyan-600/15 to-transparent text-white border border-purple-500/40 shadow-md shadow-purple-500/10'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? item.accent : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Status Card */}
        <div className="p-5 border-t border-slate-800/80 space-y-3">
          <div className="rounded-2xl bg-[#111a30] border border-slate-800/90 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-teal-400" />
                API Status
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                  backendStatus === 'online'
                    ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
                    : backendStatus === 'checking'
                    ? 'bg-orange-500/15 text-orange-300 border border-orange-500/30'
                    : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    backendStatus === 'online'
                      ? 'bg-teal-400 animate-pulse'
                      : backendStatus === 'checking'
                      ? 'bg-orange-400 animate-pulse'
                      : 'bg-rose-400'
                  }`}
                />
                {backendStatus === 'online'
                  ? 'Connected'
                  : backendStatus === 'checking'
                  ? 'Checking...'
                  : 'Offline'}
              </span>
            </div>
            <p className="text-xs text-slate-400 truncate">
              Active Model:{' '}
              <span className="text-cyan-300 font-medium">
                {selectedModelName || 'Loading...'}
              </span>
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  );
}

