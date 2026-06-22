import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  Calendar,
  HeartPulse,
  History,
  FileText,
  UserPlus,
  Bed,
  Clock,
  Search,
  ChevronDown,
  MoreVertical,
  Plus,
  Activity,
  Building2,
  Ambulance,
  User,
  LogOut,
  Menu,
  X,
  Bell,
  Settings,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Circle,
  Hospital,
  Zap
} from 'lucide-react';

// Types
interface Appointment {
  id: string;
  patientName: string;
  patientId: string;
  date: string;
  time: string;
  type: string;
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  doctor: string;
  department: string;
}

interface TriageCase {
  id: string;
  patientName: string;
  patientId: string;
  timestamp: string;
  priority: 'emergency' | 'urgent' | 'standard' | 'low';
  symptoms: string[];
  vitals: {
    heartRate: number;
    temperature: number;
    bloodPressure: string;
    oxygenSaturation: number;
  };
  status: 'waiting' | 'in-assessment' | 'treatment' | 'discharged';
  assignedTo?: string;
}

interface HistoryRecord {
  id: string;
  patientName: string;
  patientId: string;
  date: string;
  type: 'admission' | 'discharge' | 'consultation' | 'emergency' | 'surgery';
  diagnosis: string;
  treatment: string;
  doctor: string;
  outcome: string;
}

// Mock Data
const MOCK_APPOINTMENTS: Appointment[] = [
  { id: 'A001', patientName: 'John Doe', patientId: 'P001', date: '2026-06-18', time: '09:00 AM', type: 'General Checkup', status: 'scheduled', doctor: 'Dr. Grace Okonkwo', department: 'General Medicine' },
  { id: 'A002', patientName: 'Jane Smith', patientId: 'P002', date: '2026-06-18', time: '10:30 AM', type: 'Cardiology', status: 'in-progress', doctor: 'Dr. Emmanuel Adeyemi', department: 'Cardiology' },
  { id: 'A003', patientName: 'Mike Brown', patientId: 'P003', date: '2026-06-18', time: '11:45 AM', type: 'Pediatrics', status: 'scheduled', doctor: 'Dr. Sarah Johnson', department: 'Pediatrics' },
  { id: 'A004', patientName: 'Sarah Wilson', patientId: 'P004', date: '2026-06-18', time: '02:00 PM', type: 'Follow-up', status: 'completed', doctor: 'Dr. Grace Okonkwo', department: 'General Medicine' },
  { id: 'A005', patientName: 'Robert Taylor', patientId: 'P005', date: '2026-06-18', time: '03:30 PM', type: 'Emergency', status: 'cancelled', doctor: 'Dr. Emmanuel Adeyemi', department: 'Emergency' },
];

const MOCK_TRIAGE: TriageCase[] = [
  { 
    id: 'T001', 
    patientName: 'John Doe', 
    patientId: 'P001', 
    timestamp: '2026-06-18 08:45 AM', 
    priority: 'urgent', 
    symptoms: ['Chest pain', 'Shortness of breath', 'Dizziness'],
    vitals: { heartRate: 95, temperature: 37.2, bloodPressure: '140/90', oxygenSaturation: 96 },
    status: 'in-assessment',
    assignedTo: 'Dr. Grace Okonkwo'
  },
  { 
    id: 'T002', 
    patientName: 'Jane Smith', 
    patientId: 'P002', 
    timestamp: '2026-06-18 09:15 AM', 
    priority: 'emergency', 
    symptoms: ['Severe headache', 'Nausea', 'Blurred vision'],
    vitals: { heartRate: 110, temperature: 38.5, bloodPressure: '160/95', oxygenSaturation: 92 },
    status: 'treatment',
    assignedTo: 'Dr. Emmanuel Adeyemi'
  },
  { 
    id: 'T003', 
    patientName: 'Mike Brown', 
    patientId: 'P003', 
    timestamp: '2026-06-18 10:00 AM', 
    priority: 'standard', 
    symptoms: ['Fever', 'Cough', 'Fatigue'],
    vitals: { heartRate: 78, temperature: 38.0, bloodPressure: '120/80', oxygenSaturation: 98 },
    status: 'waiting'
  },
  { 
    id: 'T004', 
    patientName: 'Sarah Wilson', 
    patientId: 'P004', 
    timestamp: '2026-06-18 11:30 AM', 
    priority: 'low', 
    symptoms: ['Mild headache', 'Sore throat'],
    vitals: { heartRate: 72, temperature: 36.8, bloodPressure: '118/75', oxygenSaturation: 99 },
    status: 'discharged',
    assignedTo: 'Dr. Sarah Johnson'
  },
];

const MOCK_HISTORY: HistoryRecord[] = [
  { id: 'H001', patientName: 'John Doe', patientId: 'P001', date: '2026-06-15', type: 'admission', diagnosis: 'Hypertension', treatment: 'Lisinopril 10mg', doctor: 'Dr. Grace Okonkwo', outcome: 'Stable' },
  { id: 'H002', patientName: 'Jane Smith', patientId: 'P002', date: '2026-06-14', type: 'emergency', diagnosis: 'Severe Migraine', treatment: 'Sumatriptan', doctor: 'Dr. Emmanuel Adeyemi', outcome: 'Recovering' },
  { id: 'H003', patientName: 'Mike Brown', patientId: 'P003', date: '2026-06-13', type: 'consultation', diagnosis: 'Malaria', treatment: 'Artemisinin-based therapy', doctor: 'Dr. Sarah Johnson', outcome: 'Improving' },
  { id: 'H004', patientName: 'Sarah Wilson', patientId: 'P004', date: '2026-06-12', type: 'discharge', diagnosis: 'Pneumonia', treatment: 'Antibiotics', doctor: 'Dr. Grace Okonkwo', outcome: 'Recovered' },
  { id: 'H005', patientName: 'Robert Taylor', patientId: 'P005', date: '2026-06-11', type: 'surgery', diagnosis: 'Appendicitis', treatment: 'Appendectomy', doctor: 'Dr. Emmanuel Adeyemi', outcome: 'Successful' },
];

// Sidebar Component with Hamburger Menu
const Sidebar = ({ 
  activeTab, 
  setActiveTab,
  isOpen,
  setIsOpen
}: { 
  activeTab: string; 
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreen = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkScreen();
    window.addEventListener('resize', checkScreen);
    return () => window.removeEventListener('resize', checkScreen);
  }, []);

  const handleMenuClick = (tabId: string) => {
    setActiveTab(tabId);
    if (isMobile) {
      setIsOpen(false);
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'appointments', label: 'Appointments', icon: Calendar },
    { id: 'triage', label: 'Triage Cases', icon: HeartPulse },
    { id: 'history', label: 'History', icon: History },
  ];

  // Desktop Sidebar
  if (!isMobile) {
    return (
      <div className={`
        bg-slate-900/95 backdrop-blur-xl border-r border-slate-800/50 h-screen sticky top-0 transition-all duration-300 flex flex-col
        ${isCollapsed ? 'w-20' : 'w-64'}
        hidden lg:flex
      `}>
        {/* Logo */}
        <div className="p-5 border-b border-slate-800/50 flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-cyan-500/25">
            <Activity className="w-5 h-5 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex-1">
              <h1 className="text-sm font-bold text-white leading-tight">HealthHub</h1>
              <p className="text-[10px] text-slate-400">Admin Portal</p>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-slate-400 hover:text-white transition-colors"
          >
            {isCollapsed ? <Menu className="w-4 h-4" /> : <X className="w-4 h-4" />}
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                  ${isActive 
                    ? 'bg-gradient-to-r from-cyan-500/20 to-cyan-600/10 text-cyan-400 shadow-lg shadow-cyan-500/10 border border-cyan-500/20' 
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                  }
                  ${isCollapsed ? 'justify-center' : ''}
                `}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-cyan-400' : ''}`} />
                {!isCollapsed && <span className="text-sm font-medium">{item.label}</span>}
                {isActive && !isCollapsed && (
                  <div className="ml-auto w-1.5 h-8 bg-gradient-to-b from-cyan-400 to-cyan-600 rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Settings & Logout */}
        <div className="p-4 space-y-1 border-t border-slate-800/50">
          {/* Settings */}
          <button 
            onClick={() => {/* Handle settings */}}
            className={`
              w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800/50 hover:text-white transition-all duration-200
              ${isCollapsed ? 'justify-center' : ''}
            `}
          >
            <Settings className="w-5 h-5" />
            {!isCollapsed && <span className="text-sm font-medium">Settings</span>}
          </button>

          {/* Logout */}
          <button 
            onClick={() => {/* Handle logout */}}
            className={`
              w-full flex items-center gap-3 px-4 py-3 rounded-xl text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all duration-200
              ${isCollapsed ? 'justify-center' : ''}
            `}
          >
            <LogOut className="w-5 h-5" />
            {!isCollapsed && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </div>
    );
  }

  // Mobile Sidebar (Overlay with Hamburger)
  return (
    <>
      {/* Hamburger Menu Button - Fixed position */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed top-4 left-4 z-30 lg:hidden bg-slate-900/80 backdrop-blur-xl border border-slate-800/50 p-2.5 rounded-xl text-white hover:bg-slate-800/80 transition-colors shadow-lg shadow-black/20"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Mobile Sidebar */}
      <div className={`
        fixed top-0 left-0 h-full bg-slate-900/95 backdrop-blur-xl border-r border-slate-800/50 z-50 transition-transform duration-300
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        w-72
      `}>
        {/* Header */}
        <div className="p-5 border-b border-slate-800/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/25">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-sm font-bold text-white leading-tight">HealthHub</h1>
              <p className="text-[10px] text-slate-400">Admin Portal</p>
            </div>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto h-[calc(100%-180px)]">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleMenuClick(item.id)}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                  ${isActive 
                    ? 'bg-gradient-to-r from-cyan-500/20 to-cyan-600/10 text-cyan-400 shadow-lg shadow-cyan-500/10 border border-cyan-500/20' 
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-white'
                  }
                `}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-cyan-400' : ''}`} />
                <span className="text-sm font-medium">{item.label}</span>
                {isActive && (
                  <div className="ml-auto w-1.5 h-8 bg-gradient-to-b from-cyan-400 to-cyan-600 rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Settings & Logout at bottom */}
        <div className="p-4 space-y-1 border-t border-slate-800/50">
          {/* Settings */}
          <button 
            onClick={() => {/* Handle settings */}}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-slate-800/50 hover:text-white transition-all duration-200"
          >
            <Settings className="w-5 h-5" />
            <span className="text-sm font-medium">Settings</span>
          </button>

          {/* Logout */}
          <button 
            onClick={() => {/* Handle logout */}}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition-all duration-200"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium">Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

// User Profile Header Component
const UserProfileHeader = () => {
  return (
    <div className="bg-gradient-to-r from-slate-900/95 to-slate-800/95 backdrop-blur-xl rounded-2xl border border-slate-800/50 p-6 shadow-xl shadow-black/20">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {/* Profile Picture */}
          <div className="relative">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-2xl bg-gradient-to-br from-cyan-500 to-cyan-600 p-0.5 shadow-lg shadow-cyan-500/25">
              <div className="w-full h-full rounded-2xl bg-slate-900 flex items-center justify-center overflow-hidden">
                <img 
                  src="https://ui-avatars.com/api/?name=Admin+User&background=0D9488&color=fff&size=100&font-size=0.5&rounded=true" 
                  alt="Admin"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-slate-900 animate-pulse" />
          </div>
          
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
              Welcome back, Administrator
              <span className="text-xs bg-cyan-500/20 text-cyan-400 px-2 py-0.5 rounded-full border border-cyan-500/30">Admin</span>
            </h2>
            <p className="text-sm text-slate-400 mt-0.5">Here's what's happening with your healthcare facility today</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Notification Bell */}
          <button className="relative p-2.5 bg-slate-800/50 border border-slate-700/50 rounded-xl hover:bg-slate-700/50 transition-colors">
            <Bell className="w-5 h-5 text-slate-400" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full text-[8px] font-bold text-white flex items-center justify-center">3</span>
          </button>
          
          {/* Settings - Desktop */}
          <button className="hidden md:flex p-2.5 bg-slate-800/50 border border-slate-700/50 rounded-xl hover:bg-slate-700/50 transition-colors">
            <Settings className="w-5 h-5 text-slate-400" />
          </button>

          {/* Quick Actions Dropdown */}
          <button className="hidden md:flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 rounded-xl text-white text-sm font-medium transition-all shadow-lg shadow-cyan-500/25">
            <Plus className="w-4 h-4" />
            Quick Actions
            <ChevronDown className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Modern Stat Card Component
const StatCard = ({ icon: Icon, label, value, change, color, subtitle }: any) => {
  const isPositive = change?.includes('+') || change?.includes('↓');
  const isNegative = change?.includes('-') || change?.includes('↑');
  
  return (
    <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl border border-slate-800/50 p-5 hover:border-cyan-500/30 transition-all group hover:shadow-lg hover:shadow-cyan-500/5">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <div className={`p-2 rounded-lg bg-gradient-to-br ${color} bg-opacity-20 group-hover:scale-110 transition-transform`}>
              <Icon className="w-4 h-4 text-white" />
            </div>
            <span className="text-xs font-medium text-slate-400">{label}</span>
          </div>
          <p className="text-2xl font-bold text-white">{value}</p>
          {change && (
            <div className={`flex items-center gap-1 mt-1 text-xs font-medium ${
              isPositive ? 'text-emerald-400' : 
              isNegative ? 'text-rose-400' : 
              'text-slate-400'
            }`}>
              {isPositive ? <TrendingUp className="w-3 h-3" /> : isNegative ? <TrendingDown className="w-3 h-3" /> : null}
              {change}
            </div>
          )}
          {subtitle && (
            <p className="text-[10px] text-slate-500 mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
    </div>
  );
};

// Main Dashboard Content
const DashboardContent = () => {
  const stats = [
    { label: 'Total Patients', value: '47', change: '+12% from last month', icon: Users, color: 'from-cyan-500 to-cyan-600' },
    { label: 'Bed Occupancy', value: '73%', subtitle: '12 beds available', icon: Building2, color: 'from-emerald-500 to-emerald-600' },
    { label: 'Active Emergencies', value: '3', subtitle: 'Requires immediate attention', icon: Ambulance, color: 'from-rose-500 to-rose-600' },
    { label: 'Avg. Wait Time', value: '12 min', change: '↓ 3 min from yesterday', icon: Clock, color: 'from-amber-500 to-amber-600' },
  ];

  const departments = [
    { name: 'Emergency', doctors: 4, patients: 8, capacity: 12, status: 'critical', color: 'rose' },
    { name: 'ICU', doctors: 3, patients: 6, capacity: 10, status: 'warning', color: 'amber' },
    { name: 'General Ward', doctors: 8, patients: 32, capacity: 50, status: 'normal', color: 'emerald' },
    { name: 'Maternity', doctors: 5, patients: 12, capacity: 20, status: 'normal', color: 'cyan' },
    { name: 'Cardiology', doctors: 4, patients: 9, capacity: 15, status: 'normal', color: 'blue' },
  ];

  const recentActivity = [
    { patient: 'John Doe', action: 'Admitted to General Ward', time: '2 min ago', color: 'cyan' },
    { patient: 'Jane Smith', action: 'Emergency case - ICU', time: '15 min ago', color: 'rose' },
    { patient: 'Mike Brown', action: 'Scheduled follow-up', time: '1 hour ago', color: 'amber' },
    { patient: 'Sarah Wilson', action: 'Discharged - Recovered', time: '2 hours ago', color: 'emerald' },
    { patient: 'Robert Taylor', action: 'Emergency case - ER', time: '3 hours ago', color: 'rose' },
  ];

  const getStatusColor = (status: string) => {
    const colors = {
      critical: 'border-rose-500/30 bg-rose-500/10 text-rose-400',
      warning: 'border-amber-500/30 bg-amber-500/10 text-amber-400',
      normal: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
    };
    return colors[status as keyof typeof colors] || colors.normal;
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      {/* User Profile Header */}
      <UserProfileHeader />

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Status */}
        <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl border border-slate-800/50 p-5 hover:border-cyan-500/30 transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Hospital className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-semibold text-white">Department Status</h3>
            </div>
            <span className="text-xs text-slate-400">Updated now</span>
          </div>
          <div className="space-y-3">
            {departments.map((dept, idx) => (
              <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-slate-800/30 rounded-xl hover:bg-slate-800/50 transition-colors border border-slate-700/30 hover:border-slate-600/30">
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    dept.status === 'critical' ? 'bg-rose-500 animate-pulse' :
                    dept.status === 'warning' ? 'bg-amber-500' :
                    'bg-emerald-500'
                  }`} />
                  <div>
                    <p className="text-sm font-medium text-white">{dept.name}</p>
                    <p className="text-xs text-slate-400">{dept.doctors} doctors on duty</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-white">{dept.patients}</span>
                    <span className="text-xs text-slate-500">/ {dept.capacity}</span>
                  </div>
                  <div className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(dept.status)}`}>
                    {dept.status.charAt(0).toUpperCase() + dept.status.slice(1)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl border border-slate-800/50 p-5 hover:border-cyan-500/30 transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              <h3 className="text-lg font-semibold text-white">Recent Activity</h3>
            </div>
            <button className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1">
              View all <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-3">
            {recentActivity.map((activity, idx) => (
              <div key={idx} className="flex items-center gap-3 p-3 hover:bg-slate-800/30 rounded-xl transition-colors border border-transparent hover:border-slate-700/30">
                <div className={`w-10 h-10 rounded-xl bg-${activity.color}-500/10 border border-${activity.color}-500/20 flex items-center justify-center flex-shrink-0`}>
                  <User className={`w-4 h-4 text-${activity.color}-400`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-white truncate">{activity.patient}</p>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-600" />
                    <span className="text-xs text-slate-500">{activity.time}</span>
                  </div>
                  <p className="text-xs text-slate-400 truncate">{activity.action}</p>
                </div>
                <Circle className={`w-2 h-2 fill-${activity.color}-400 text-${activity.color}-400 flex-shrink-0`} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl border border-slate-800/50 p-5 hover:border-cyan-500/30 transition-all">
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-5 h-5 text-cyan-400" />
          <h3 className="text-lg font-semibold text-white">Quick Actions</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { icon: HeartPulse, label: 'New Triage Case', color: 'rose' },
            { icon: Calendar, label: 'Schedule Appointment', color: 'cyan' },
            { icon: Bed, label: 'Assign Bed', color: 'emerald' },
            { icon: UserPlus, label: 'Add Staff Member', color: 'amber' }
          ].map((action, idx) => {
            const Icon = action.icon;
            return (
              <button key={idx} className={`group p-4 bg-slate-800/50 border border-slate-700/50 rounded-xl hover:bg-slate-700/50 hover:border-${action.color}-500/30 transition-all text-sm font-medium text-slate-300 flex items-center justify-center gap-2`}>
                <Icon className={`w-4 h-4 text-${action.color}-400 group-hover:scale-110 transition-transform`} />
                <span className="hidden sm:inline">{action.label}</span>
                <span className="sm:hidden text-xs">{action.label.split(' ').slice(0, 2).join(' ')}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// Appointments Tab Content
const AppointmentsContent = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredAppointments = MOCK_APPOINTMENTS.filter(app => {
    const matchesSearch = app.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          app.patientId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    const colors = {
      'scheduled': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
      'in-progress': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      'completed': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      'cancelled': 'bg-rose-500/20 text-rose-400 border-rose-500/30'
    };
    return colors[status as keyof typeof colors] || 'bg-slate-500/20 text-slate-400';
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <UserProfileHeader />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-white">Appointments</h2>
          <p className="text-sm text-slate-400">Manage and monitor patient appointments</p>
        </div>
        <button className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 rounded-xl text-white text-sm font-medium transition-all shadow-lg shadow-cyan-500/25 flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Appointment
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by patient name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-slate-900/60 border border-slate-800/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 bg-slate-900/60 border border-slate-800/50 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-colors text-sm"
        >
          <option value="all">All Status</option>
          <option value="scheduled">Scheduled</option>
          <option value="in-progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl border border-slate-800/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-800/30 border-b border-slate-800/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Patient</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider hidden sm:table-cell">Date & Time</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider hidden md:table-cell">Type</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider hidden lg:table-cell">Doctor</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredAppointments.map((app) => (
                <tr key={app.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-white">{app.patientName}</p>
                      <p className="text-xs text-slate-400">{app.patientId}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <p className="text-sm text-slate-300">{app.date}</p>
                    <p className="text-xs text-slate-400">{app.time}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-300 hidden md:table-cell">{app.type}</td>
                  <td className="px-4 py-3 text-sm text-slate-300 hidden lg:table-cell">{app.doctor}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(app.status)}`}>
                      {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button className="text-slate-400 hover:text-white transition-colors">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-slate-400">Showing {filteredAppointments.length} appointments</p>
          <div className="flex gap-2">
            <button className="px-3 py-1 bg-slate-800/50 border border-slate-700/50 rounded-lg text-xs text-slate-300 hover:bg-slate-700/50 transition-colors">Previous</button>
            <button className="px-3 py-1 bg-cyan-500/20 border border-cyan-500/50 rounded-lg text-xs text-cyan-400">1</button>
            <button className="px-3 py-1 bg-slate-800/50 border border-slate-700/50 rounded-lg text-xs text-slate-300 hover:bg-slate-700/50 transition-colors">2</button>
            <button className="px-3 py-1 bg-slate-800/50 border border-slate-700/50 rounded-lg text-xs text-slate-300 hover:bg-slate-700/50 transition-colors">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Triage Content
const TriageContent = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const filteredCases = MOCK_TRIAGE.filter(tc => {
    const matchesSearch = tc.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          tc.patientId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = priorityFilter === 'all' || tc.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  const getPriorityColor = (priority: string) => {
    const colors = {
      'emergency': 'border-rose-500/30 bg-rose-500/10 text-rose-400',
      'urgent': 'border-amber-500/30 bg-amber-500/10 text-amber-400',
      'standard': 'border-cyan-500/30 bg-cyan-500/10 text-cyan-400',
      'low': 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
    };
    return colors[priority as keyof typeof colors] || 'border-slate-500/30 bg-slate-500/10 text-slate-400';
  };

  const getStatusColor = (status: string) => {
    const colors = {
      'waiting': 'bg-slate-500/20 text-slate-400 border-slate-500/30',
      'in-assessment': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
      'treatment': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
      'discharged': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
    };
    return colors[status as keyof typeof colors] || 'bg-slate-500/20 text-slate-400';
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <UserProfileHeader />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-white">Triage Cases</h2>
          <p className="text-sm text-slate-400">Monitor and manage incoming triage cases</p>
        </div>
        <button className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 rounded-xl text-white text-sm font-medium transition-all shadow-lg shadow-cyan-500/25 flex items-center gap-2">
          <Plus className="w-4 h-4" /> New Triage
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by patient name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-slate-900/60 border border-slate-800/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors text-sm"
          />
        </div>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-4 py-2.5 bg-slate-900/60 border border-slate-800/50 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-colors text-sm"
        >
          <option value="all">All Priorities</option>
          <option value="emergency">Emergency</option>
          <option value="urgent">Urgent</option>
          <option value="standard">Standard</option>
          <option value="low">Low</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredCases.map((tc) => (
          <div key={tc.id} className="bg-slate-900/60 backdrop-blur-sm rounded-xl border border-slate-800/50 p-4 hover:border-cyan-500/30 transition-all">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
              <div>
                <p className="text-sm font-medium text-white">{tc.patientName}</p>
                <p className="text-xs text-slate-400">{tc.patientId} • {tc.timestamp}</p>
              </div>
              <div className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getPriorityColor(tc.priority)} self-start`}>
                {tc.priority.charAt(0).toUpperCase() + tc.priority.slice(1)}
              </div>
            </div>
            
            <div className="flex flex-wrap gap-1.5 mb-3">
              {tc.symptoms.map((symptom, idx) => (
                <span key={idx} className="px-2.5 py-1 bg-slate-800/50 rounded-full text-xs text-slate-300 border border-slate-700/30">{symptom}</span>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
              <div className="text-center p-2 bg-slate-800/30 rounded-lg border border-slate-700/30">
                <p className="text-[10px] text-slate-400">HR</p>
                <p className="text-sm font-semibold text-white">{tc.vitals.heartRate}</p>
              </div>
              <div className="text-center p-2 bg-slate-800/30 rounded-lg border border-slate-700/30">
                <p className="text-[10px] text-slate-400">Temp</p>
                <p className="text-sm font-semibold text-white">{tc.vitals.temperature}°C</p>
              </div>
              <div className="text-center p-2 bg-slate-800/30 rounded-lg border border-slate-700/30">
                <p className="text-[10px] text-slate-400">BP</p>
                <p className="text-sm font-semibold text-white">{tc.vitals.bloodPressure}</p>
              </div>
              <div className="text-center p-2 bg-slate-800/30 rounded-lg border border-slate-700/30">
                <p className="text-[10px] text-slate-400">SpO₂</p>
                <p className="text-sm font-semibold text-white">{tc.vitals.oxygenSaturation}%</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(tc.status)}`}>
                  {tc.status.replace('-', ' ').charAt(0).toUpperCase() + tc.status.slice(1)}
                </span>
                {tc.assignedTo && (
                  <span className="text-xs text-slate-400">Dr. {tc.assignedTo.split(' ').slice(1).join(' ')}</span>
                )}
              </div>
              <button className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors font-medium">
                Update Status
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// History Content
const HistoryContent = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const filteredHistory = MOCK_HISTORY.filter(record => {
    const matchesSearch = record.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          record.patientId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' || record.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const getTypeColor = (type: string) => {
    const colors = {
      'admission': 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
      'discharge': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
      'consultation': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      'emergency': 'bg-rose-500/20 text-rose-400 border-rose-500/30',
      'surgery': 'bg-purple-500/20 text-purple-400 border-purple-500/30'
    };
    return colors[type as keyof typeof colors] || 'bg-slate-500/20 text-slate-400';
  };

  return (
    <div className="p-4 md:p-6 space-y-6">
      <UserProfileHeader />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-white">Patient History</h2>
          <p className="text-sm text-slate-400">Complete medical history of all patients</p>
        </div>
        <button className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 rounded-xl text-white text-sm font-medium transition-all shadow-lg shadow-cyan-500/25 flex items-center gap-2">
          <FileText className="w-4 h-4" /> Generate Report
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by patient name or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-slate-900/60 border border-slate-800/50 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors text-sm"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="px-4 py-2.5 bg-slate-900/60 border border-slate-800/50 rounded-xl text-white focus:outline-none focus:border-cyan-500 transition-colors text-sm"
        >
          <option value="all">All Types</option>
          <option value="admission">Admission</option>
          <option value="discharge">Discharge</option>
          <option value="consultation">Consultation</option>
          <option value="emergency">Emergency</option>
          <option value="surgery">Surgery</option>
        </select>
      </div>

      <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl border border-slate-800/50 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-800/30 border-b border-slate-800/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Patient</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider hidden sm:table-cell">Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider hidden md:table-cell">Type</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider hidden lg:table-cell">Diagnosis</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider hidden xl:table-cell">Treatment</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {filteredHistory.map((record) => (
                <tr key={record.id} className="hover:bg-slate-800/20 transition-colors">
                  <td className="px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-white">{record.patientName}</p>
                      <p className="text-xs text-slate-400">{record.patientId}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-300 hidden sm:table-cell">{record.date}</td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${getTypeColor(record.type)}`}>
                      {record.type.charAt(0).toUpperCase() + record.type.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-300 max-w-[150px] truncate hidden lg:table-cell">{record.diagnosis}</td>
                  <td className="px-4 py-3 text-sm text-slate-300 max-w-[150px] truncate hidden xl:table-cell">{record.treatment}</td>
                  <td className="px-4 py-3">
                    <span className={`text-sm font-medium ${
                      record.outcome === 'Recovered' || record.outcome === 'Successful' ? 'text-emerald-400' :
                      record.outcome === 'Improving' ? 'text-cyan-400' :
                      record.outcome === 'Stable' ? 'text-amber-400' :
                      'text-rose-400'
                    }`}>
                      {record.outcome}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-slate-400">Showing {filteredHistory.length} records</p>
          <div className="flex gap-2">
            <button className="px-3 py-1 bg-slate-800/50 border border-slate-700/50 rounded-lg text-xs text-slate-300 hover:bg-slate-700/50 transition-colors">Previous</button>
            <button className="px-3 py-1 bg-cyan-500/20 border border-cyan-500/50 rounded-lg text-xs text-cyan-400">1</button>
            <button className="px-3 py-1 bg-slate-800/50 border border-slate-700/50 rounded-lg text-xs text-slate-300 hover:bg-slate-700/50 transition-colors">Next</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main Admin Dashboard Component
export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [, setIsMobile] = useState(false);

  useEffect(() => {
    const checkScreen = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      if (!mobile) {
        setSidebarOpen(false);
      }
    };
    checkScreen();
    window.addEventListener('resize', checkScreen);
    return () => window.removeEventListener('resize', checkScreen);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardContent />;
      case 'appointments':
        return <AppointmentsContent />;
      case 'triage':
        return <TriageContent />;
      case 'history':
        return <HistoryContent />;
      default:
        return <DashboardContent />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 flex">
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      <div className="flex-1 overflow-y-auto">
        {renderContent()}
      </div>
    </div>
  );
}