import { useState } from 'react';
import { 
  LayoutDashboard, Calendar, HeartPulse, History, Activity, LogOut, 
  Menu, X, Settings, Search, Plus, TrendingUp, Sliders, Layers, 
  FileCheck2, ShieldCheck, Filter, Clock, User, Edit, Trash2,
  ChevronRight, CheckCircle, XCircle, Eye
} from 'lucide-react';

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
  queueNumber: number;
  arrivalTime: string;
}

interface TriageCase {
  id: string;
  patientName: string;
  patientId: string;
  timestamp: string;
  priority: 'emergency' | 'urgent' | 'standard' | 'low';
  symptoms: string[];
  vitals: { heartRate: number; temperature: number; bloodPressure: string; oxygenSaturation: number };
  status: 'waiting' | 'in-assessment' | 'treatment' | 'discharged';
  assignedTo?: string;
}

// MOCK APPOINTMENTS WITH QUEUE NUMBERS (FCFS)
const INITIAL_APPOINTMENTS: Appointment[] = [
  { id: 'APT-902', patientName: 'John Doe', patientId: 'FUGA-091', date: '2026-06-18', time: '09:00 AM', type: 'General Checkup', status: 'scheduled', doctor: 'Dr. Grace Okonkwo', department: 'General Medicine', queueNumber: 1, arrivalTime: '08:45 AM' },
  { id: 'APT-511', patientName: 'Jane Smith', patientId: 'FUGA-402', date: '2026-06-18', time: '10:30 AM', type: 'Cardiology Visit', status: 'in-progress', doctor: 'Dr. Emmanuel Adeyemi', department: 'Cardiology', queueNumber: 2, arrivalTime: '10:15 AM' },
  { id: 'APT-108', patientName: 'Mike Brown', patientId: 'FUGA-771', date: '2026-06-18', time: '11:45 AM', type: 'Pediatrics Evaluation', status: 'scheduled', doctor: 'Dr. Sarah Johnson', department: 'Pediatrics', queueNumber: 3, arrivalTime: '11:30 AM' },
  { id: 'APT-205', patientName: 'Aisha Abdullahi', patientId: 'FUGA-334', date: '2026-06-18', time: '12:15 PM', type: 'Antenatal Care', status: 'scheduled', doctor: 'Dr. Fatima Bello', department: 'Obstetrics', queueNumber: 4, arrivalTime: '12:00 PM' },
  { id: 'APT-673', patientName: 'Oluwaseun Ogunleye', patientId: 'FUGA-557', date: '2026-06-18', time: '02:00 PM', type: 'Physiotherapy', status: 'scheduled', doctor: 'Dr. Chidi Okonkwo', department: 'Physiotherapy', queueNumber: 5, arrivalTime: '01:45 PM' },
];

const MOCK_TRIAGE: TriageCase[] = [
  { id: 'TRG-881', patientName: 'Aliyu Umar', patientId: 'FUGA-882', timestamp: '08:45 AM', priority: 'emergency', symptoms: ['Acute Chest pain', 'Dyspnea'], vitals: { heartRate: 104, temperature: 37.8, bloodPressure: '150/95', oxygenSaturation: 91 }, status: 'in-assessment' },
  { id: 'TRG-402', patientName: 'Chidi Okafor', patientId: 'FUGA-119', timestamp: '09:15 AM', priority: 'urgent', symptoms: ['High Fever', 'Migraine'], vitals: { heartRate: 92, temperature: 39.1, bloodPressure: '130/85', oxygenSaturation: 97 }, status: 'waiting' },
];

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedTriage, setSelectedTriage] = useState<TriageCase | null>(null);
  const [isTerminateModalOpen, setIsTerminateModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // State for appointments with FCFS queue management
  const [appointments, setAppointments] = useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [viewingAppointment, setViewingAppointment] = useState<Appointment | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    patientName: '',
    patientId: '',
    date: '',
    time: '',
    type: '',
    doctor: '',
    department: 'General Medicine',
  });

  // FCFS: Generate next queue number
  const getNextQueueNumber = (): number => {
    if (appointments.length === 0) return 1;
    const maxQueue = Math.max(...appointments.map(a => a.queueNumber));
    return maxQueue + 1;
  };

  // FCFS: Get current queue position
  const getQueuePosition = (patientId: string): number => {
    const sorted = [...appointments]
      .filter(a => a.status !== 'completed' && a.status !== 'cancelled')
      .sort((a, b) => a.queueNumber - b.queueNumber);
    const index = sorted.findIndex(a => a.patientId === patientId);
    return index + 1;
  };

  // Add new appointment (FCFS - auto assigns queue number)
  const handleAddAppointment = () => {
    if (!formData.patientName || !formData.patientId || !formData.time) {
      alert('Please fill in all required fields');
      return;
    }

    const newAppointment: Appointment = {
      id: `APT-${String(appointments.length + 1).padStart(3, '0')}`,
      patientName: formData.patientName,
      patientId: formData.patientId,
      date: formData.date || new Date().toISOString().split('T')[0],
      time: formData.time,
      type: formData.type || 'General Checkup',
      status: 'scheduled',
      doctor: formData.doctor || 'Dr. TBD',
      department: formData.department,
      queueNumber: getNextQueueNumber(),
      arrivalTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };

    setAppointments(prev => [...prev, newAppointment]);
    setIsModalOpen(false);
    setFormData({
      patientName: '',
      patientId: '',
      date: '',
      time: '',
      type: '',
      doctor: '',
      department: 'General Medicine',
    });
  };

  // Edit appointment
  const handleEditAppointment = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    setFormData({
      patientName: appointment.patientName,
      patientId: appointment.patientId,
      date: appointment.date,
      time: appointment.time,
      type: appointment.type,
      doctor: appointment.doctor,
      department: appointment.department,
    });
    setIsEditModalOpen(true);
  };

  // Update appointment
  const handleUpdateAppointment = () => {
    if (!editingAppointment) return;
    
    setAppointments(prev => prev.map(app => 
      app.id === editingAppointment.id 
        ? {
            ...app,
            patientName: formData.patientName,
            patientId: formData.patientId,
            date: formData.date,
            time: formData.time,
            type: formData.type,
            doctor: formData.doctor,
            department: formData.department,
          }
        : app
    ));
    setIsEditModalOpen(false);
    setEditingAppointment(null);
  };

  // Update appointment status
  const updateStatus = (id: string, newStatus: Appointment['status']) => {
    setAppointments(prev => prev.map(app =>
      app.id === id ? { ...app, status: newStatus } : app
    ));
  };

  // Delete/cancel appointment
  const deleteAppointment = (id: string) => {
    if (window.confirm('Are you sure you want to cancel this appointment?')) {
      setAppointments(prev => prev.filter(app => app.id !== id));
    }
  };

  // Get status badge color
  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'scheduled': return 'bg-blue-950/50 text-blue-400 border border-blue-900/50';
      case 'in-progress': return 'bg-amber-950/50 text-amber-400 border border-amber-900/50';
      case 'completed': return 'bg-emerald-950/50 text-emerald-400 border border-emerald-900/50';
      case 'cancelled': return 'bg-rose-950/50 text-rose-400 border border-rose-900/50';
      default: return 'bg-slate-800 text-slate-400 border border-slate-700';
    }
  };

  // Get status icon
  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'scheduled': return <Clock size={12} className="text-blue-400" />;
      case 'in-progress': return <Clock size={12} className="text-amber-400" />;
      case 'completed': return <CheckCircle size={12} className="text-emerald-400" />;
      case 'cancelled': return <XCircle size={12} className="text-rose-400" />;
      default: return null;
    }
  };

  // Filter appointments
  const filteredAppointments = appointments.filter(app => {
    const matchesSearch = app.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          app.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          app.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || app.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  // Sort by queue number (FCFS)
  const sortedAppointments = [...filteredAppointments].sort((a, b) => a.queueNumber - b.queueNumber);

  // FCFS: Next in queue
  const nextInQueue = appointments
    .filter(a => a.status === 'scheduled')
    .sort((a, b) => a.queueNumber - b.queueNumber)[0];

  // FCFS: Counts
  const waitingCount = appointments.filter(a => a.status === 'scheduled').length;
  const inProgressCount = appointments.filter(a => a.status === 'in-progress').length;
  const completedToday = appointments.filter(a => a.status === 'completed').length;

  const handleTerminateSession = () => {
    setIsTerminateModalOpen(false);
    setSidebarOpen(false);
    window.location.href = '/dashboard';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans antialiased selection:bg-cyan-500/30">
      
      {/* LEFT SIDEBAR */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 bg-slate-900 border-r border-slate-800/60 transition-all duration-300
        lg:sticky lg:h-screen
        ${sidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'}
        ${sidebarCollapsed ? 'lg:w-20' : 'lg:w-64'}
      `}>
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800/60">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="p-2 bg-cyan-950 border border-cyan-800/50 rounded-lg text-cyan-400 flex-shrink-0">
              <Activity size={18} />
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-200 truncate">Terminal</span>
                <span className="text-[10px] text-slate-500 font-semibold tracking-tight truncate">System Administrator</span>
              </div>
            )}
          </div>
          <button 
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden lg:block text-slate-500 hover:text-slate-300 p-1 flex-shrink-0"
          >
            <Sliders size={14} />
          </button>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-slate-400 p-1 flex-shrink-0"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="p-3 space-y-1">
          {[
            { id: 'dashboard', label: 'Overview Metrics', icon: LayoutDashboard },
            { id: 'appointments', label: 'Appointments', icon: Calendar },
            { id: 'triage', label: 'Triage Control', icon: HeartPulse },
            { id: 'history', label: 'Logs & History', icon: History }
          ].map((item) => {
            const Icon = item.icon;
            const isSelected = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-xs font-medium transition-all ${
                  isSelected 
                    ? 'bg-slate-950 border border-slate-800 text-cyan-400 shadow-sm' 
                    : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                } ${sidebarCollapsed && !sidebarOpen ? 'justify-center' : ''}`}
              >
                <Icon size={15} className={`${isSelected ? 'text-cyan-400' : 'text-slate-500'} flex-shrink-0`} />
                {(!sidebarCollapsed || sidebarOpen) && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-4 left-0 w-full px-3 space-y-1">
          <button className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs text-slate-400 hover:bg-slate-800/40 rounded ${sidebarCollapsed && !sidebarOpen ? 'justify-center' : ''}`}>
            <Settings size={15} className="flex-shrink-0" />
            {(!sidebarCollapsed || sidebarOpen) && <span className="truncate">System Config</span>}
          </button>
          <button 
            onClick={() => setIsTerminateModalOpen(true)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs text-rose-400 hover:bg-rose-950/20 rounded transition-colors ${sidebarCollapsed && !sidebarOpen ? 'justify-center' : ''}`}
          >
            <LogOut size={15} className="flex-shrink-0" />
            {(!sidebarCollapsed || sidebarOpen) && <span className="truncate">Terminate Session</span>}
          </button>
        </div>
      </aside>

      {/* RIGHT WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* HEADER */}
        <header className="h-16 border-b border-slate-900 bg-slate-950 flex items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-4 min-w-0">
            <button 
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 bg-slate-900 border border-slate-800 rounded text-slate-300 hover:bg-slate-800 flex-shrink-0"
            >
              <Menu size={16} />
            </button>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-200 uppercase tracking-wider truncate">Clinical Telemetry Desk</h2>
              <p className="text-[11px] text-slate-500 font-medium truncate">Real-time status monitor Node</p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search patient, records ID..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded px-3 py-1.5 pl-9 text-xs focus:outline-none focus:border-cyan-500 text-slate-300 w-48 lg:w-56"
              />
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs px-3 py-2 rounded flex items-center gap-1.5 transition-colors shadow-sm whitespace-nowrap"
            >
              <Plus size={14} /> <span className="hidden xs:inline">Schedule Patient</span>
              <span className="xs:hidden">Add</span>
            </button>
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto max-w-7xl w-full mx-auto space-y-6">
          
          {/* ============================================================ */}
          {/* DASHBOARD VIEW - COMPLETELY UNTOUCHED */}
          {/* ============================================================ */}
          {activeTab === 'dashboard' && (
            <>
              {/* TOP METRICS GRIDS - UNTOUCHED */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Active Admitted Load', val: '42 / 60 Beds', change: '+3.4% capacity shift', up: true },
                  { label: 'Pending Triage Line', val: '14 Patients', change: '-12% delay index', up: false },
                  { label: 'Completed Consults', val: '188 records', change: 'Optimal throughput', up: true },
                  { label: 'Live Core Nodes', val: '99.98% Status', change: 'Operational sync', up: true },
                ].map((stat, i) => (
                  <div key={i} className="bg-slate-900 border border-slate-800/70 rounded-xl p-4 flex flex-col justify-between shadow-sm">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">{stat.label}</span>
                    <div className="my-2 flex items-baseline gap-2">
                      <span className="text-xl font-bold tracking-tight text-slate-200">{stat.val}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-medium text-slate-400">
                      <TrendingUp size={11} className={stat.up ? 'text-emerald-500' : 'text-slate-500'} />
                      <span>{stat.change}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* PROFESSIONAL TELEMETRY VECTOR GRAPH MONITOR - UNTOUCHED */}
              <section className="bg-slate-900 border border-slate-800/80 rounded-xl p-5">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                      <Layers size={13} className="text-cyan-400" /> Hourly Patient Flow Analytics
                    </h3>
                    <p className="text-[11px] text-slate-500">Live ingestion index comparing current triage against baseline thresholds</p>
                  </div>
                  <div className="flex items-center gap-3 text-[10px] font-semibold text-slate-400 bg-slate-950 p-1.5 rounded border border-slate-800 flex-wrap">
                    <span className="flex items-center gap-1"><span className="w-2 h-0.5 bg-cyan-400 inline-block" /> Current Load</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-0.5 bg-slate-700 inline-block" /> Capacity Limits</span>
                  </div>
                </div>

                <div className="w-full bg-slate-950/40 rounded border border-slate-800/50 p-2">
                  <svg viewBox="0 0 1000 240" className="w-full h-auto overflow-visible">
                    <defs>
                      <linearGradient id="cyanGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.2"/>
                        <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.0"/>
                      </linearGradient>
                    </defs>
                    <line x1="0" y1="60" x2="1000" y2="60" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="4 4" />
                    <line x1="0" y1="120" x2="1000" y2="120" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="4 4" />
                    <line x1="0" y1="180" x2="1000" y2="180" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="4 4" />
                    <path d="M 0 200 Q 150 140 300 170 T 600 70 T 900 120 L 1000 90 L 1000 240 L 0 240 Z" fill="url(#cyanGrad)" />
                    <path d="M 0 200 Q 150 140 300 170 T 600 70 T 900 120 L 1000 90" fill="none" stroke="#06b6d4" strokeWidth="2.5" strokeLinecap="round" />
                    <line x1="0" y1="50" x2="1000" y2="50" stroke="#ef4444" strokeWidth="1" strokeOpacity="0.4" />
                  </svg>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 px-1 pt-2 font-mono">
                    <span>08:00 AM</span><span>12:00 PM</span><span>04:00 PM</span><span>08:00 PM</span>
                  </div>
                </div>
              </section>

              {/* DATA WORKSPACE GRIDS - UNTOUCHED */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* APPOINTMENTS WRAPPER - NOW SHOWS REAL DATA FROM STATE */}
                <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Scheduled Sessions</span>
                    <button 
                      onClick={() => setActiveTab('appointments')}
                      className="text-[10px] text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                    >
                      View All <ChevronRight size={12} />
                    </button>
                  </div>
                  <div className="space-y-2 max-h-56 overflow-y-auto">
                    {appointments.filter(a => a.status !== 'completed' && a.status !== 'cancelled').slice(0, 5).map((apt) => (
                      <div key={apt.id} className="p-3 bg-slate-950 rounded border border-slate-800/40 flex justify-between items-center">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-xs font-bold text-slate-200 truncate">{apt.patientName}</p>
                            <span className="text-[9px] text-slate-500 font-mono">#{apt.queueNumber}</span>
                          </div>
                          <p className="text-[10px] text-slate-500 font-mono mt-0.5 truncate">{apt.id} • {apt.doctor}</p>
                        </div>
                        <div className="text-right flex flex-col items-end flex-shrink-0 ml-2">
                          <span className="text-[11px] font-semibold text-cyan-400 bg-cyan-950/30 border border-cyan-900/40 px-1.5 py-0.5 rounded">{apt.time}</span>
                          <span className={`text-[8px] font-bold uppercase tracking-wider mt-1 ${apt.status === 'scheduled' ? 'text-blue-400' : 'text-amber-400'}`}>
                            {apt.status}
                          </span>
                        </div>
                      </div>
                    ))}
                    {appointments.filter(a => a.status !== 'completed' && a.status !== 'cancelled').length === 0 && (
                      <p className="text-center text-slate-500 text-xs py-4">No active appointments</p>
                    )}
                  </div>
                </div>

                {/* TRIAGE RADAR TRACKER - UNTOUCHED */}
                <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Triage Intake Line</span>
                    <Filter size={12} className="text-slate-500 flex-shrink-0" />
                  </div>
                  <div className="space-y-2">
                    {MOCK_TRIAGE.map((trg) => (
                      <div 
                        key={trg.id} 
                        onClick={() => setSelectedTriage(trg)}
                        className="p-3 bg-slate-950 rounded border border-slate-800/40 hover:border-slate-700/80 transition-all cursor-pointer flex justify-between items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-xs font-bold text-slate-200 truncate">{trg.patientName}</p>
                            <span className={`text-[9px] font-bold uppercase px-1.5 rounded flex-shrink-0 ${
                              trg.priority === 'emergency' ? 'bg-rose-950/50 text-rose-400 border border-rose-900/50' : 'bg-amber-950/50 text-amber-400 border border-amber-900/50'
                            }`}>
                              {trg.priority}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 font-medium mt-1 truncate">Symptoms: {trg.symptoms.join(', ')}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono bg-slate-900 px-2 py-1 rounded border border-slate-800 flex-shrink-0 ml-2">Vitals Check</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </>
          )}

          {/* ============================================================ */}
          {/* APPOINTMENTS VIEW - NEW DEDICATED FULL PAGE */}
          {/* ============================================================ */}
          {activeTab === 'appointments' && (
            <div className="space-y-6">
              {/* FCFS Queue Header */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-200 flex items-center gap-2">
                    <Calendar className="text-cyan-400" size={20} />
                    Appointment Queue Manager (FCFS)
                  </h2>
                  <p className="text-sm text-slate-500">First Come First Serve • {appointments.length} total appointments</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <select 
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="bg-slate-900 border border-slate-800 rounded px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="all">All Status</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <button 
                    onClick={() => setIsModalOpen(true)}
                    className="bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-xs px-3 py-1.5 rounded flex items-center gap-1.5 transition-colors"
                  >
                    <Plus size={14} /> Add Appointment
                  </button>
                </div>
              </div>

              {/* FCFS Queue Statistics Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-slate-900 border border-slate-800/70 rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold text-blue-400">{waitingCount}</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">Waiting (FCFS)</p>
                </div>
                <div className="bg-slate-900 border border-slate-800/70 rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold text-amber-400">{inProgressCount}</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">In Progress</p>
                </div>
                <div className="bg-slate-900 border border-slate-800/70 rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold text-emerald-400">{completedToday}</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">Completed Today</p>
                </div>
                <div className="bg-slate-900 border border-slate-800/70 rounded-xl p-3 text-center">
                  <p className="text-2xl font-bold text-cyan-400">
                    {nextInQueue ? `#${nextInQueue.queueNumber}` : '—'}
                  </p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-wider">Next in Queue</p>
                </div>
              </div>

              {/* Appointment Table */}
              <div className="bg-slate-900 border border-slate-800/80 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-950/50">
                        <th className="text-left px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider"># Queue</th>
                        <th className="text-left px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Patient</th>
                        <th className="text-left px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">ID</th>
                        <th className="text-left px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Time</th>
                        <th className="text-left px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Department</th>
                        <th className="text-left px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Doctor</th>
                        <th className="text-left px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Status</th>
                        <th className="text-left px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sortedAppointments.map((app) => (
                        <tr key={app.id} className="border-b border-slate-800/40 hover:bg-slate-800/30 transition-colors">
                          <td className="px-4 py-3 text-sm font-bold text-slate-400">#{app.queueNumber}</td>
                          <td className="px-4 py-3 text-sm font-medium text-slate-200">{app.patientName}</td>
                          <td className="px-4 py-3 text-xs text-slate-500 font-mono">{app.patientId}</td>
                          <td className="px-4 py-3 text-xs text-slate-400">{app.time}</td>
                          <td className="px-4 py-3 text-xs text-slate-400">{app.department}</td>
                          <td className="px-4 py-3 text-xs text-slate-400">{app.doctor}</td>
                          <td className="px-4 py-3">
                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${getStatusBadge(app.status)} flex items-center gap-1 w-fit`}>
                              {getStatusIcon(app.status)} {app.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-1">
                              <button 
                                onClick={() => { setViewingAppointment(app); setIsViewModalOpen(true); }}
                                className="p-1 text-slate-500 hover:text-slate-300 transition-colors"
                                title="View"
                              >
                                <Eye size={14} />
                              </button>
                              <button 
                                onClick={() => handleEditAppointment(app)}
                                className="p-1 text-slate-500 hover:text-blue-400 transition-colors"
                                disabled={app.status === 'completed' || app.status === 'cancelled'}
                                title="Edit"
                              >
                                <Edit size={14} />
                              </button>
                              {app.status === 'scheduled' && (
                                <button 
                                  onClick={() => updateStatus(app.id, 'in-progress')}
                                  className="p-1 text-amber-500 hover:text-amber-400 transition-colors"
                                  title="Start appointment"
                                >
                                  <ChevronRight size={14} />
                                </button>
                              )}
                              {app.status === 'in-progress' && (
                                <button 
                                  onClick={() => updateStatus(app.id, 'completed')}
                                  className="p-1 text-emerald-500 hover:text-emerald-400 transition-colors"
                                  title="Complete appointment"
                                >
                                  <CheckCircle size={14} />
                                </button>
                              )}
                              {app.status !== 'completed' && app.status !== 'cancelled' && (
                                <button 
                                  onClick={() => deleteAppointment(app.id)}
                                  className="p-1 text-slate-500 hover:text-rose-400 transition-colors"
                                  title="Cancel"
                                >
                                  <XCircle size={14} />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {sortedAppointments.length === 0 && (
                  <div className="text-center py-12 text-slate-500">
                    <Calendar className="mx-auto mb-3 text-slate-700" size={40} />
                    <p className="text-sm">No appointments found matching your criteria.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* OTHER TABS - UNTOUCHED */}
          {activeTab !== 'dashboard' && activeTab !== 'appointments' && (
            <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-8 text-center max-w-md mx-auto my-12">
              <FileCheck2 size={32} className="mx-auto text-slate-600 mb-3" />
              <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-1">{activeTab} View Area</h4>
              <p className="text-xs text-slate-500 mb-4">Granular node view under maintenance or database indexing.</p>
              <button onClick={() => setActiveTab('dashboard')} className="text-xs font-semibold text-cyan-400 underline">Return to Metrics Desk</button>
            </div>
          )}
        </main>
      </div>

      {/* ============================================================ */}
      {/* MODAL 1: SCHEDULE NEW APPOINTMENT (FCFS) */}
      {/* ============================================================ */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-slate-900 border border-slate-800 w-full max-w-md rounded-xl p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck size={14} className="text-cyan-400" /> Schedule Patient (FCFS)
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-200 flex-shrink-0"><X size={16} /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Patient Full Name *</label>
                <input 
                  type="text" 
                  placeholder="Full name input" 
                  value={formData.patientName}
                  onChange={(e) => setFormData({...formData, patientName: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500" 
                />
              </div>
              <div>
                <label className="block text-slate-400 font-medium mb-1">Patient ID *</label>
                <input 
                  type="text" 
                  placeholder="FUGA-XXX" 
                  value={formData.patientId}
                  onChange={(e) => setFormData({...formData, patientId: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500" 
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Date</label>
                  <input 
                    type="date" 
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500" 
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Time *</label>
                  <input 
                    type="time" 
                    value={formData.time}
                    onChange={(e) => setFormData({...formData, time: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500" 
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 font-medium mb-1">Appointment Type</label>
                <input 
                  type="text" 
                  placeholder="e.g., General Checkup" 
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500" 
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Doctor</label>
                  <input 
                    type="text" 
                    placeholder="Dr. Name" 
                    value={formData.doctor}
                    onChange={(e) => setFormData({...formData, doctor: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500" 
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Department</label>
                  <select 
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500"
                  >
                    <option>General Medicine</option>
                    <option>Cardiology</option>
                    <option>Pediatrics</option>
                    <option>Obstetrics</option>
                    <option>Physiotherapy</option>
                  </select>
                </div>
              </div>
              <p className="text-[10px] text-slate-500 italic">Queue number will be auto-assigned based on arrival (FCFS).</p>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row justify-end gap-2 text-xs">
              <button onClick={() => setIsModalOpen(false)} className="px-3 py-2 border border-slate-800 text-slate-400 hover:text-slate-200 rounded">Cancel</button>
              <button onClick={handleAddAppointment} className="px-4 py-2 bg-cyan-600 text-white font-semibold rounded hover:bg-cyan-500">Add to Queue (FCFS)</button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 2: EDIT APPOINTMENT */}
      {/* ============================================================ */}
      {isEditModalOpen && editingAppointment && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setIsEditModalOpen(false)} />
          <div className="relative bg-slate-900 border border-slate-800 w-full max-w-md rounded-xl p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Edit size={14} className="text-blue-400" /> Edit Appointment
              </h3>
              <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-200 flex-shrink-0"><X size={16} /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Patient Full Name *</label>
                <input 
                  type="text" 
                  value={formData.patientName}
                  onChange={(e) => setFormData({...formData, patientName: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500" 
                />
              </div>
              <div>
                <label className="block text-slate-400 font-medium mb-1">Patient ID *</label>
                <input 
                  type="text" 
                  value={formData.patientId}
                  onChange={(e) => setFormData({...formData, patientId: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500" 
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Date</label>
                  <input 
                    type="date" 
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500" 
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Time *</label>
                  <input 
                    type="time" 
                    value={formData.time}
                    onChange={(e) => setFormData({...formData, time: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500" 
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-400 font-medium mb-1">Appointment Type</label>
                <input 
                  type="text" 
                  value={formData.type}
                  onChange={(e) => setFormData({...formData, type: e.target.value})}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500" 
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Doctor</label>
                  <input 
                    type="text" 
                    value={formData.doctor}
                    onChange={(e) => setFormData({...formData, doctor: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500" 
                  />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Department</label>
                  <select 
                    value={formData.department}
                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500"
                  >
                    <option>General Medicine</option>
                    <option>Cardiology</option>
                    <option>Pediatrics</option>
                    <option>Obstetrics</option>
                    <option>Physiotherapy</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row justify-end gap-2 text-xs">
              <button onClick={() => setIsEditModalOpen(false)} className="px-3 py-2 border border-slate-800 text-slate-400 hover:text-slate-200 rounded">Cancel</button>
              <button onClick={handleUpdateAppointment} className="px-4 py-2 bg-blue-600 text-white font-semibold rounded hover:bg-blue-500">Update Record</button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 3: VIEW APPOINTMENT DETAILS */}
      {/* ============================================================ */}
      {isViewModalOpen && viewingAppointment && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setIsViewModalOpen(false)} />
          <div className="relative bg-slate-900 border border-slate-800 w-full max-w-md rounded-xl p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider truncate flex items-center gap-2">
                  <User size={14} className="text-cyan-400" />
                  {viewingAppointment.patientName}
                </h3>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">#{viewingAppointment.queueNumber} • {viewingAppointment.id}</p>
              </div>
              <button onClick={() => setIsViewModalOpen(false)} className="text-slate-400 hover:text-slate-200 flex-shrink-0"><X size={16} /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="bg-slate-950 p-3 rounded border border-slate-800 space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Patient ID</p>
                    <p className="text-slate-300 font-mono">{viewingAppointment.patientId}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Queue #</p>
                    <p className="text-cyan-400 font-bold">#{viewingAppointment.queueNumber}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Date & Time</p>
                    <p className="text-slate-300">{viewingAppointment.date} at {viewingAppointment.time}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Status</p>
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${getStatusBadge(viewingAppointment.status)} flex items-center gap-1 w-fit`}>
                      {getStatusIcon(viewingAppointment.status)} {viewingAppointment.status}
                    </span>
                  </div>
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Department</p>
                    <p className="text-slate-300">{viewingAppointment.department}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Doctor</p>
                    <p className="text-slate-300">{viewingAppointment.doctor}</p>
                  </div>
                </div>
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Arrival Time (FCFS)</p>
                  <p className="text-slate-300">{viewingAppointment.arrivalTime || 'Not recorded'}</p>
                </div>
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px]">Appointment Type</p>
                  <p className="text-slate-300">{viewingAppointment.type}</p>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 text-xs">
              <button 
                onClick={() => {
                  setIsViewModalOpen(false);
                  handleEditAppointment(viewingAppointment);
                }}
                className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded transition-colors flex items-center gap-1"
                disabled={viewingAppointment.status === 'completed' || viewingAppointment.status === 'cancelled'}
              >
                <Edit size={12} /> Edit
              </button>
              <button onClick={() => setIsViewModalOpen(false)} className="px-3 py-2 border border-slate-800 text-slate-400 hover:text-slate-200 rounded">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 4: TRIAGE DETAIL - UNTOUCHED */}
      {/* ============================================================ */}
      {selectedTriage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setSelectedTriage(null)} />
          <div className="relative bg-slate-900 border border-slate-800 w-full max-w-md rounded-xl p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider truncate">{selectedTriage.patientName}</h3>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5 truncate">ID: {selectedTriage.patientId} • Intake time: {selectedTriage.timestamp}</p>
              </div>
              <button onClick={() => setSelectedTriage(null)} className="text-slate-400 hover:text-slate-200 flex-shrink-0"><X size={16} /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="bg-slate-950 p-3 rounded border border-slate-800 space-y-2">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block">Vital Telemetry Signatures</span>
                <div className="grid grid-cols-2 gap-2 text-slate-300 font-mono text-[11px]">
                  <div>Heart Rate: <span className="text-cyan-400 font-bold">{selectedTriage.vitals.heartRate} bpm</span></div>
                  <div>Temperature: <span className="text-cyan-400 font-bold">{selectedTriage.vitals.temperature} °C</span></div>
                  <div>Blood Pressure: <span className="text-cyan-400 font-bold">{selectedTriage.vitals.bloodPressure}</span></div>
                  <div>Oxygen Sat: <span className="text-emerald-400 font-bold">{selectedTriage.vitals.oxygenSaturation}%</span></div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 text-xs">
              <button onClick={() => setSelectedTriage(null)} className="w-full py-2 bg-slate-800 hover:bg-slate-700 font-semibold text-slate-200 rounded">Close Summary</button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL 5: TERMINATE SESSION - UNTOUCHED */}
      {/* ============================================================ */}
      {isTerminateModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setIsTerminateModalOpen(false)} />
          <div className="relative bg-slate-900 border border-slate-800 w-full max-w-md rounded-xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-2">
                <LogOut size={14} /> Terminate Session
              </h3>
              <button onClick={() => setIsTerminateModalOpen(false)} className="text-slate-400 hover:text-slate-200 flex-shrink-0"><X size={16} /></button>
            </div>
            <div className="space-y-3 text-xs">
              <p className="text-slate-300">Are you sure you want to terminate this session? You will be redirected to the live dashboard.</p>
              <div className="bg-rose-950/20 border border-rose-900/50 rounded p-3">
                <p className="text-rose-400 font-medium">⚠️ Warning: All unsaved data will be lost.</p>
              </div>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row justify-end gap-2 text-xs">
              <button onClick={() => setIsTerminateModalOpen(false)} className="px-3 py-2 border border-slate-800 text-slate-400 hover:text-slate-200 rounded">Cancel</button>
              <button onClick={handleTerminateSession} className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded transition-colors">Confirm Terminate</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}