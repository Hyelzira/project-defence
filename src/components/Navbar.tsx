import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { Moon, Sun, Monitor, ShieldAlert, Clock, UserCheck, LayoutDashboard, History, HeartPulse, Calendar, Bed, Pill, FileSpreadsheet, Users, Settings as SettingsIcon } from 'lucide-react';
import universityLogo from '../assets/no bg logo.jpeg';

interface NavbarProps {
  isAuthenticated: boolean;
}

export function Navbar({ isAuthenticated }: NavbarProps) {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  // Check if current page is within the admin section
  const isAdminRoute = location.pathname.startsWith('/admin');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleDateString('en-US', {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    };

    updateTime();
    const timer = setInterval(updateTime, 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isMobileMenuOpen]);

  const navItems = {
    core: [
      { path: '/', name: 'Dashboard', icon: LayoutDashboard },
    ],
    patients: [
      { path: '/history', name: 'History', icon: History },
      { path: '/triage', name: 'Triage', icon: HeartPulse },
      { path: '/appointments', name: 'Appointments', icon: Calendar },
    ],
    operations: [
      { path: '/beds', name: 'Beds', icon: Bed },
      { path: '/pharmacy', name: 'Pharmacy', icon: Pill },
      { path: '/prescriptions', name: 'Prescriptions', icon: FileSpreadsheet },
      { path: '/staff', name: 'Staff', icon: Users },
    ],
    admin: [
      { path: '/admin', name: 'Admin Portal', icon: ShieldAlert },
    ],
  };

  return (
    <nav className="bg-slate-950 text-slate-100 border-b border-slate-900 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Tier 1: Brand & Top Utilities */}
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 hover:opacity-95 transition group">
            <div className="flex-shrink-0">
              <img
                src={universityLogo}
                alt="Logo"
                className="h-9 w-auto object-contain rounded"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    const fallback = document.createElement('div');
                    fallback.className = 'bg-slate-800 text-slate-200 font-bold text-xs tracking-wider py-1 px-2 rounded';
                    fallback.textContent = 'FUGA';
                    parent.appendChild(fallback);
                  }
                }}
              />
            </div>
            <div className="flex flex-col">
              <h1 className="text-xs font-bold text-slate-200 tracking-tight leading-none mb-0.5">
                Federal University Gashua
              </h1>
              <p className="text-[10px] font-semibold text-cyan-500 tracking-wider uppercase">
                Health Services Portal
              </p>
            </div>
          </Link>

          {/* Desktop Utilities */}
          <div className="hidden lg:flex items-center space-x-4">
            <div className="bg-slate-900 border border-slate-800/60 px-3 py-1.5 rounded text-[11px] font-medium text-slate-400 flex items-center gap-1.5">
              <Clock size={12} className="text-slate-500" /> {currentTime}
            </div>

            <button
              onClick={toggleTheme}
              className="p-2 rounded bg-slate-900 border border-slate-800/60 text-slate-400 hover:text-slate-100 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
            </button>

            <div className="flex items-center space-x-1.5 bg-emerald-950/30 border border-emerald-900/50 px-2.5 py-1.5 rounded">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[9px] font-bold text-emerald-400 tracking-wider uppercase">Live</span>
            </div>

            {isAuthenticated && (
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800/60 px-2.5 py-1.5 rounded text-xs text-slate-400">
                <UserCheck size={13} className="text-cyan-500" />
                <span className="font-medium text-[11px]">Staff Node</span>
              </div>
            )}
          </div>

          {/* Mobile Hamburg Control */}
          {!isAdminRoute && (
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-900 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          )}
        </div>

        {/* Tier 2: Secondary Navigation Row -> HIDES AUTOMATICALLY IF IN ADMIN MODE */}
        {!isAdminRoute && (
          <div className="hidden lg:flex items-center justify-start h-11 border-t border-slate-900 space-x-1 text-xs">
            {navItems.core.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center px-3 py-1.5 rounded transition font-medium ${
                    location.pathname === item.path ? 'bg-slate-900 text-cyan-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon size={13} className="mr-2" />
                  {item.name}
                </Link>
              );
            })}
            <div className="h-4 w-px bg-slate-800 mx-2" />
            {navItems.patients.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center px-3 py-1.5 rounded transition font-medium ${
                    location.pathname === item.path ? 'bg-slate-900 text-cyan-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon size={13} className="mr-2" />
                  {item.name}
                </Link>
              );
            })}
            <div className="h-4 w-px bg-slate-800 mx-2" />
            {navItems.operations.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center px-3 py-1.5 rounded transition font-medium ${
                    location.pathname === item.path ? 'bg-slate-900 text-cyan-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon size={13} className="mr-2" />
                  {item.name}
                </Link>
              );
            })}
            <div className="h-4 w-px bg-slate-800 mx-2" />
            {navItems.admin.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center px-3 py-1.5 rounded transition font-medium ${
                    location.pathname === item.path ? 'bg-purple-950/40 text-purple-400 font-semibold border border-purple-900/30' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon size={13} className="mr-2" />
                  {item.name}
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Mobile Sidebar Overlay Menu */}
      <div className={`fixed inset-0 z-50 lg:hidden transition-opacity ${isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
        <div className={`absolute top-0 right-0 w-64 h-full bg-slate-950 border-l border-slate-900 p-4 transition-transform ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
          <div className="flex items-center justify-between pb-4 border-b border-slate-900 mb-4">
            <span className="text-xs uppercase tracking-wider text-slate-500 font-bold">Portal Navigation</span>
            <button onClick={() => setIsMobileMenuOpen(false)} className="text-slate-400 hover:text-slate-200">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
          <div className="space-y-4 text-xs">
            {Object.entries(navItems).map(([group, items]) => (
              <div key={group}>
                <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-1.5">{group}</p>
                <div className="space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center px-3 py-2 rounded text-slate-300 hover:bg-slate-900 ${location.pathname === item.path ? 'bg-slate-900 text-cyan-400' : ''}`}
                      >
                        <Icon size={13} className="mr-2.5 text-slate-500" />
                        {item.name}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}