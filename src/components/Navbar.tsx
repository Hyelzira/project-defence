import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../hooks/useTheme';
import { Moon, Sun } from 'lucide-react';
// Import the logo image from your assets folder
// Adjust the path based on your actual file structure
import universityLogo from '../assets/no bg logo.jpeg'; // Change this path to match your actual logo location

// Define the props interface to accept authentication state from App.tsx
interface NavbarProps {
  isAuthenticated: boolean;
}

export function Navbar({ isAuthenticated }: NavbarProps) {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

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

  // Close menu when pressing Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isMobileMenuOpen]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const navItems = {
    core: [
      { path: '/', name: 'Dashboard', icon: '📊' },
      { path: '/settings', name: 'Settings', icon: '⚙️' },
    ],
    patients: [
      { path: '/history', name: 'History', icon: '📋' },
      { path: '/triage', name: 'Triage', icon: '🚨' },
      { path: '/appointments', name: 'Appointments', icon: '📅' },
    ],
    operations: [
      { path: '/beds', name: 'Beds', icon: '🛏️' },
      { path: '/pharmacy', name: 'Pharmacy', icon: '💊' },
      { path: '/prescriptions', name: 'Prescriptions', icon: '📝' },
      { path: '/staff', name: 'Staff', icon: '👥' },
    ],
    admin: [
      { path: '/admin', name: 'Admin Portal', icon: '👑' },
    ],
  };

  return (
    <nav className="bg-slate-950 text-slate-100 border-b border-slate-800 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Tier 1: Brand & Top Utilities */}
        <div className="flex justify-between items-center h-16 border-b border-slate-800/60 lg:border-b">
          {/* Logo - Now with university image */}
          <Link to="/" className="flex items-center space-x-3 hover:opacity-95 transition group">
            {/* University Logo Image */}
            <div className="flex-shrink-0">
              <img
                src={universityLogo}
                alt="Federal University Gashua Logo"
                className="h-10 w-auto object-contain rounded-md"
                onError={(e) => {
                  // Fallback if image fails to load
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    const fallback = document.createElement('div');
                    fallback.className = 'bg-blue-600 text-white font-extrabold text-base tracking-wider py-1 px-2.5 rounded-md shadow-sm group-hover:bg-blue-500 transition';
                    fallback.textContent = 'FUGA';
                    parent.appendChild(fallback);
                  }
                }}
              />
            </div>
            <div className="flex flex-col">
              <h1 className="text-sm font-bold text-slate-100 tracking-tight leading-none mb-0.5">
                Federal University Gashua
              </h1>
              <p className="text-[11px] font-medium text-blue-400 tracking-wide uppercase">
                Health Services Portal
              </p>
            </div>
          </Link>

          {/* Theme Toggle for Mobile */}
          <div className="lg:hidden flex items-center gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-900 transition"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>

          {/* Desktop Top Utilities & Navigation Actions */}
          <div className="hidden lg:flex items-center space-x-4">
            {/* Live Clock Display */}
            <div className="bg-slate-900/80 border border-slate-800 px-3 py-1.5 rounded-md text-xs font-medium text-slate-400 flex items-center gap-1.5 shadow-inner">
              <span className="text-slate-500">🕐</span> {currentTime}
            </div>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-md bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-all duration-200"
              aria-label="Toggle theme"
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* System Status Node */}
            <div className="flex items-center space-x-2 bg-emerald-950/40 border border-emerald-800/50 px-3 py-1.5 rounded-md">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)] animate-pulse" />
              <span className="text-xs font-semibold text-emerald-400 tracking-wider uppercase text-[10px]">Live System</span>
            </div>

            {/* CONDITIONAL LOGOUT OR LOGIN LINK DISPLAY */}
            {!isAuthenticated ? (
              <>
                <div className="h-5 w-px bg-slate-800/80 mx-1" />
                <Link 
                  to="/login" 
                  className={`text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-md transition-all duration-150 ${
                    location.pathname === '/login'
                      ? 'bg-blue-600 text-white shadow-[0_0_12px_rgba(37,99,235,0.3)]'
                      : 'text-slate-300 hover:text-white hover:bg-slate-900 border border-slate-800'
                  }`}
                >
                  Login
                </Link>
              </>
            ) : (
              <>
                <div className="h-5 w-px bg-slate-800/80 mx-1" />
                {/* Shows a clean profile visual badge instead of the login action */}
                <div className="flex items-center gap-2 bg-slate-900/60 border border-slate-800/50 px-3 py-1.5 rounded-md text-xs text-slate-300">
                  <span className="text-blue-400">👤</span>
                  <span className="font-semibold text-[11px] tracking-wide max-w-[100px] truncate">Staff Terminal</span>
                </div>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden p-2 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-900 transition"
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Tier 2: Premium Desktop Menu (Hidden on Mobile) */}
        <div className="hidden lg:flex items-center justify-start h-12 space-x-6 text-sm">
          {/* Core Section - Dashboard only, Settings removed from desktop top bar */}
          <div className="flex items-center space-x-1">
            <Link
              to="/"
              className={`flex items-center px-3 py-1.5 rounded-md font-medium text-xs transition duration-150 ${
                location.pathname === '/'
                  ? 'bg-blue-600/15 text-blue-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
              }`}
            >
              <span className="mr-1.5 text-sm filter grayscale brightness-120 group-hover:grayscale-0">📊</span>
              Dashboard
            </Link>
            {/* Settings link removed from desktop top bar - appears only in drawer bottom */}
          </div>

          <div className="h-4 w-px bg-slate-800" />

          {/* Patients Section */}
          <div className="flex items-center space-x-1">
            {navItems.patients.map((item) => (
              <Link 
                key={item.path} 
                to={item.path} 
                className={`flex items-center px-3 py-1.5 rounded-md font-medium text-xs transition duration-150 ${
                  location.pathname === item.path 
                    ? 'bg-blue-600/15 text-blue-400 font-semibold' 
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
                }`}
              >
                <span className="mr-1.5 text-sm">{item.icon}</span>
                {item.name}
              </Link>
            ))}
          </div>

          <div className="h-4 w-px bg-slate-800" />

          {/* Operations Section */}
          <div className="flex items-center space-x-1">
            {navItems.operations.map((item) => (
              <Link 
                key={item.path} 
                to={item.path} 
                className={`flex items-center px-3 py-1.5 rounded-md font-medium text-xs transition duration-150 ${
                  location.pathname === item.path 
                    ? 'bg-blue-600/15 text-blue-400 font-semibold' 
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
                }`}
              >
                <span className="mr-1.5 text-sm">{item.icon}</span>
                {item.name}
              </Link>
            ))}
          </div>

          <div className="h-4 w-px bg-slate-800" />

          {/* Admin Section */}
          <div className="flex items-center space-x-1">
            {navItems.admin.map((item) => (
              <Link 
                key={item.path} 
                to={item.path} 
                className={`flex items-center px-3 py-1.5 rounded-md font-medium text-xs transition duration-150 ${
                  location.pathname === item.path 
                    ? 'bg-purple-600/15 text-purple-400 font-semibold' 
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
                }`}
              >
                <span className="mr-1.5 text-sm">{item.icon}</span>
                {item.name}
              </Link>
            ))}
          </div>
          
          {/* Desktop Settings Link - Placed at the end/right side */}
          <div className="flex-1 flex justify-end">
            <Link 
              to="/settings" 
              className={`flex items-center px-3 py-1.5 rounded-md font-medium text-xs transition duration-150 ${
                location.pathname === '/settings' 
                  ? 'bg-blue-600/15 text-blue-400 font-semibold' 
                  : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900'
              }`}
            >
              <span className="mr-1.5 text-sm">⚙️</span>
              Settings
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Side Drawer Menu (from right) with Blur Backdrop */}
      {/* Backdrop Overlay - blur effect with black tint */}
      <div 
        className={`fixed inset-0 z-50 transition-all duration-300 ease-in-out lg:hidden ${
          isMobileMenuOpen 
            ? 'pointer-events-auto bg-black/60 backdrop-blur-sm' 
            : 'pointer-events-none bg-black/0 backdrop-blur-none'
        }`}
        onClick={() => setIsMobileMenuOpen(false)}
        aria-hidden="true"
      />
      
      {/* Drawer Container */}
      <div 
        className={`fixed top-0 right-0 h-full w-full max-w-sm z-50 bg-slate-950 shadow-2xl border-l border-slate-800 transition-transform duration-300 ease-in-out lg:hidden ${
          isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-950/95">
          <div className="flex items-center space-x-2">
            {/* University Logo in Mobile Drawer */}
            <div className="flex-shrink-0">
              <img 
                src={universityLogo} 
                alt="Federal University Gashua Logo" 
                className="h-8 w-auto object-contain rounded-md"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    const fallback = document.createElement('div');
                    fallback.className = 'bg-blue-600 text-white font-extrabold text-sm tracking-wider py-1 px-2 rounded-md shadow-sm';
                    fallback.textContent = 'FUGA';
                    parent.appendChild(fallback);
                  }
                }}
              />
            </div>
            <span className="text-xs font-medium text-slate-400">Menu</span>
          </div>
          <button 
            onClick={() => setIsMobileMenuOpen(false)} 
            className="p-2 rounded-md text-slate-400 hover:text-slate-100 hover:bg-slate-900 transition"
            aria-label="Close menu"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex flex-col h-full overflow-y-auto pb-24">
          {/* Quick Mobile Secure Login Option - Only visible if not authenticated */}
          {!isAuthenticated && (
            <div className="px-4 pt-4 pb-2">
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full flex justify-center items-center text-center text-xs font-bold uppercase tracking-wider py-3 rounded-md bg-blue-600 text-white shadow-md active:bg-blue-700 transition"
              >
                🔐 Secure Portal Login
              </Link>
            </div>
          )}

          {/* Core Section - Dashboard only (Settings removed from here) */}
          <div className="px-4 pt-4">
            <p className="text-[10px] font-bold text-slate-500 tracking-wider uppercase mb-2">CORE</p>
            <div className="space-y-1">
              <Link 
                to="/" 
                onClick={() => setIsMobileMenuOpen(false)} 
                className={`flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition ${
                  location.pathname === '/' 
                    ? 'bg-blue-600/20 text-blue-400 border-l-2 border-blue-500' 
                    : 'bg-slate-900/50 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span className="mr-3 text-base">📊</span>Dashboard
              </Link>
            </div>
          </div>

          {/* Patient Management Section */}
          <div className="px-4 pt-4">
            <p className="text-[10px] font-bold text-slate-500 tracking-wider uppercase mb-2">PATIENT MANAGEMENT</p>
            <div className="space-y-1">
              {navItems.patients.map((item) => (
                <Link 
                  key={item.path} 
                  to={item.path} 
                  onClick={() => setIsMobileMenuOpen(false)} 
                  className={`flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition ${
                    location.pathname === item.path 
                      ? 'bg-blue-600/20 text-blue-400 border-l-2 border-blue-500' 
                      : 'bg-slate-900/50 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span className="mr-3 text-base">{item.icon}</span>{item.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Hospital Operations Section */}
          <div className="px-4 pt-4">
            <p className="text-[10px] font-bold text-slate-500 tracking-wider uppercase mb-2">HOSPITAL OPERATIONS</p>
            <div className="space-y-1">
              {navItems.operations.map((item) => (
                <Link 
                  key={item.path} 
                  to={item.path} 
                  onClick={() => setIsMobileMenuOpen(false)} 
                  className={`flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition ${
                    location.pathname === item.path 
                      ? 'bg-blue-600/20 text-blue-400 border-l-2 border-blue-500' 
                      : 'bg-slate-900/50 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span className="mr-3 text-base">{item.icon}</span>{item.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Admin Section for Mobile */}
          <div className="px-4 pt-4">
            <p className="text-[10px] font-bold text-purple-500 tracking-wider uppercase mb-2">ADMINISTRATION</p>
            <div className="space-y-1">
              {navItems.admin.map((item) => (
                <Link 
                  key={item.path} 
                  to={item.path} 
                  onClick={() => setIsMobileMenuOpen(false)} 
                  className={`flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition ${
                    location.pathname === item.path 
                      ? 'bg-purple-600/20 text-purple-400 border-l-2 border-purple-500' 
                      : 'bg-slate-900/50 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span className="mr-3 text-base">{item.icon}</span>{item.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Settings Section - Moved to bottom of menu */}
          <div className="px-4 pt-6 mt-2 border-t border-slate-800/50">
            <div className="space-y-1">
              <Link 
                to="/settings" 
                onClick={() => setIsMobileMenuOpen(false)} 
                className={`flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition ${
                  location.pathname === '/settings' 
                    ? 'bg-blue-600/20 text-blue-400 border-l-2 border-blue-500' 
                    : 'bg-slate-900/50 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span className="mr-3 text-base">⚙️</span>Settings
              </Link>
            </div>
          </div>

          {/* Drawer Footer with Status */}
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-800 bg-slate-950/95">
            <div className="flex justify-between items-center text-xs text-slate-400">
              <span>🕐 {currentTime}</span>
              <span className="flex items-center gap-1.5 bg-emerald-950/50 px-2 py-1 rounded border border-emerald-900/40 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>Live System
              </span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}