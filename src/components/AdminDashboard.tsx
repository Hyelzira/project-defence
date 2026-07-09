import { useState } from 'react';
import { LayoutDashboard, Calendar, HeartPulse, History, Activity, LogOut, Menu, X, Settings, Search, Plus, TrendingUp, Sliders, Layers, FileCheck2, ShieldCheck, Filter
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

const MOCK_APPOINTMENTS: Appointment[] = [
  { id: 'APT-902', patientName: 'John Doe', patientId: 'FUGA-091', date: '2026-06-18', time: '09:00 AM', type: 'General Checkup', status: 'scheduled', doctor: 'Dr. Grace Okonkwo', department: 'General Medicine' },
  { id: 'APT-511', patientName: 'Jane Smith', patientId: 'FUGA-402', date: '2026-06-18', time: '10:30 AM', type: 'Cardiology Visit', status: 'in-progress', doctor: 'Dr. Emmanuel Adeyemi', department: 'Cardiology' },
  { id: 'APT-108', patientName: 'Mike Brown', patientId: 'FUGA-771', date: '2026-06-18', time: '11:45 AM', type: 'Pediatrics Evaluation', status: 'scheduled', doctor: 'Dr. Sarah Johnson', department: 'Pediatrics' },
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
  const [selectedTriage, setSelectedTriage] = useState<TriageCase | null>(null);
  const [isTerminateModalOpen, setIsTerminateModalOpen] = useState(false);

  // Handle terminate session - redirect to live dashboard
  const handleTerminateSession = () => {
    // Close any open modals
    setIsTerminateModalOpen(false);
    setSidebarOpen(false);
    
    // Redirect to live dashboard (replace with your actual dashboard URL)
    window.location.href = '/dashboard'; // or your live dashboard route
    
    // If you're using React Router, use:
    // navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex font-sans antialiased selection:bg-cyan-500/30">
      
      {/* LEFT SIDEBAR (Collapsible layout strip) */}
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

      {/* RIGHT WORKSPACE SURFACE CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* RESPONSIVE HEADER BAR */}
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

        {/* WORKSPACE VIEW ROUTER */}
        <main className="flex-1 p-4 lg:p-8 overflow-y-auto max-w-7xl w-full mx-auto space-y-6">
          {activeTab === 'dashboard' && (
            <>
              {/* TOP METRICS GRIDS */}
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

              {/* PROFESSIONAL TELEMETRY VECTOR GRAPH MONITOR */}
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

                {/* Vector Area Path Graph Simulation */}
                <div className="w-full bg-slate-950/40 rounded border border-slate-800/50 p-2">
                  <svg viewBox="0 0 1000 240" className="w-full h-auto overflow-visible">
                    <defs>
                      <linearGradient id="cyanGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.2"/>
                        <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.0"/>
                      </linearGradient>
                    </defs>
                    {/* Grid lines */}
                    <line x1="0" y1="60" x2="1000" y2="60" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="4 4" />
                    <line x1="0" y1="120" x2="1000" y2="120" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="4 4" />
                    <line x1="0" y1="180" x2="1000" y2="180" stroke="#1e293b" strokeWidth="0.5" strokeDasharray="4 4" />
                    
                    {/* Area path */}
                    <path d="M 0 200 Q 150 140 300 170 T 600 70 T 900 120 L 1000 90 L 1000 240 L 0 240 Z" fill="url(#cyanGrad)" />
                    {/* Main Line path */}
                    <path d="M 0 200 Q 150 140 300 170 T 600 70 T 900 120 L 1000 90" fill="none" stroke="#06b6d4" strokeWidth="2.5" strokeLinecap="round" />
                    {/* Warning boundary line */}
                    <line x1="0" y1="50" x2="1000" y2="50" stroke="#ef4444" strokeWidth="1" strokeOpacity="0.4" />
                  </svg>
                  <div className="flex justify-between items-center text-[10px] text-slate-500 px-1 pt-2 font-mono">
                    <span>08:00 AM</span><span>12:00 PM</span><span>04:00 PM</span><span>08:00 PM</span>
                  </div>
                </div>
              </section>

              {/* DATA WORKSPACE GRIDS */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* APPOINTMENTS WRAPPER */}
                <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-4 space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Scheduled Sessions</span>
                    <span className="text-[10px] bg-slate-950 text-slate-400 px-2 py-0.5 rounded border border-slate-800">Today</span>
                  </div>
                  <div className="space-y-2">
                    {MOCK_APPOINTMENTS.map((apt) => (
                      <div key={apt.id} className="p-3 bg-slate-950 rounded border border-slate-800/40 flex justify-between items-center">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-200 truncate">{apt.patientName}</p>
                          <p className="text-[10px] text-slate-500 font-mono mt-0.5 truncate">{apt.id} • {apt.doctor}</p>
                        </div>
                        <div className="text-right flex flex-col items-end flex-shrink-0 ml-2">
                          <span className="text-[11px] font-semibold text-cyan-400 bg-cyan-950/30 border border-cyan-900/40 px-1.5 py-0.5 rounded">{apt.time}</span>
                          <span className="text-[9px] text-slate-500 uppercase font-bold tracking-wider mt-1">{apt.department}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* TRIAGE RADAR TRACKER */}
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

          {activeTab !== 'dashboard' && (
            <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-8 text-center max-w-md mx-auto my-12">
              <FileCheck2 size={32} className="mx-auto text-slate-600 mb-3" />
              <h4 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-1">{activeTab} View Area</h4>
              <p className="text-xs text-slate-500 mb-4">Granular node view under maintenance or database indexing.</p>
              <button onClick={() => setActiveTab('dashboard')} className="text-xs font-semibold text-cyan-400 underline">Return to Metrics Desk</button>
            </div>
          )}
        </main>
      </div>

      {/* MODAL 1: SCHEDULE MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-slate-900 border border-slate-800 w-full max-w-md rounded-xl p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <ShieldCheck size={14} className="text-cyan-400" /> Initialize Patient Manifest
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-200 flex-shrink-0"><X size={16} /></button>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 font-medium mb-1">Patient Name</label>
                <input type="text" placeholder="Full name input" className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Appointment Time</label>
                  <input type="time" className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500" />
                </div>
                <div>
                  <label className="block text-slate-400 font-medium mb-1">Unit Assignment</label>
                  <select className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-300 focus:outline-none focus:border-cyan-500">
                    <option>General Medicine</option>
                    <option>Cardiology</option>
                    <option>Pediatrics</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="pt-2 flex flex-col sm:flex-row justify-end gap-2 text-xs">
              <button onClick={() => setIsModalOpen(false)} className="px-3 py-2 border border-slate-800 text-slate-400 hover:text-slate-200 rounded">Cancel</button>
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-cyan-600 text-white font-semibold rounded hover:bg-cyan-500">Commit Record</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: TRIAGE TELEMETRY DETAIL SUMMARY MODAL */}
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

      {/* MODAL 3: TERMINATE SESSION CONFIRMATION */}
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
              <p className="text-slate-300">
                Are you sure you want to terminate this session? You will be redirected to the live dashboard.
              </p>
              <div className="bg-rose-950/20 border border-rose-900/50 rounded p-3">
                <p className="text-rose-400 font-medium">⚠️ Warning: All unsaved data will be lost.</p>
              </div>
            </div>
            
            <div className="pt-2 flex flex-col sm:flex-row justify-end gap-2 text-xs">
              <button 
                onClick={() => setIsTerminateModalOpen(false)} 
                className="px-3 py-2 border border-slate-800 text-slate-400 hover:text-slate-200 rounded"
              >
                Cancel
              </button>
              <button 
                onClick={handleTerminateSession} 
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded transition-colors"
              >
                Confirm Terminate
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}