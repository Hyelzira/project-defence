import { useState, useEffect } from 'react';
import type { ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  ArrowLeft, 
  Database, 
  AlertTriangle, 
  Activity, 
  Download,
  Filter,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  User,
  Thermometer,
  Heart,
  Clock,
  FileText,
  Printer,
  Eye,
  Plus,
  X,
  Stethoscope,
  Ambulance,
  Calendar as CalendarIcon,
  MessageSquare,
  Shield,
  Wind
} from 'lucide-react';

// Import the global setter from BedManagement
import { setGlobalHistorySetter } from './BedManagement';

// Extended Health Record interface with additional fields for bed sync
interface HealthRecord {
  id: string;
  patientId: string;
  patientName: string;
  heartRate: number;
  temperature: number;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  condition: string;
  natureOfEmergency?: string;
  doctorNeeded?: string;
  department?: string;
  doctor?: string;
  notes?: string;
  timestamp?: string;
  status?: 'active' | 'treated' | 'discharged';
  bedNumber?: string;
  ward?: string;
  contactNumber?: string;
  diagnosis?: string;
  admissionDate?: string;
  priority?: 'emergency' | 'urgent' | 'standard' | 'low';
  symptoms?: string[];
  oxygenSaturation?: number;
  respiratoryRate?: number;
}

// Global state for triage data sync
let globalTriageData: HealthRecord[] = [];
let globalSetTriageData: ((data: HealthRecord[]) => void) | null = null;

// Export function to update triage data from admin.tsx
export const updateTriageHistory = (newRecords: HealthRecord[]) => {
  globalTriageData = newRecords;
  if (globalSetTriageData) {
    globalSetTriageData(newRecords);
  }
};

// Sample mock data - includes patients from bed management
const MOCK_DATA: HealthRecord[] = [
  // Bed Management Patients
  { 
    id: 'bed1', patientId: "U25/HIS/1011", patientName: "John Doe", heartRate: 72, temperature: 36.5, 
    condition: "Hypertension", department: "General Ward", doctor: "Dr. A. Ibrahim", 
    bloodPressureSystolic: 135, bloodPressureDiastolic: 85,
    natureOfEmergency: "Admitted to General Ward - Bed G-102",
    notes: "Patient admitted on 2026-05-15. Diagnosis: Hypertension. Contact: +234 801 234 5678",
    timestamp: new Date().toISOString(), status: 'active', bedNumber: 'G-102', ward: 'General Ward', contactNumber: '+234 801 234 5678', diagnosis: 'Hypertension', admissionDate: '2026-05-15'
  },
  { 
    id: 'bed2', patientId: "U22/GEO/1012", patientName: "Jane Smith", heartRate: 110, temperature: 37.2, 
    condition: "Stroke", department: "ICU", doctor: "Dr. S. Ahmed", 
    bloodPressureSystolic: 145, bloodPressureDiastolic: 95,
    natureOfEmergency: "Admitted to ICU - Bed ICU-01",
    doctorNeeded: "Neurologist", 
    notes: "Patient admitted on 2026-05-14. Diagnosis: Stroke. Contact: +234 802 345 6789",
    timestamp: new Date().toISOString(), status: 'active', bedNumber: 'ICU-01', ward: 'ICU', contactNumber: '+234 802 345 6789', diagnosis: 'Stroke', admissionDate: '2026-05-14'
  },
  { 
    id: 'bed3', patientId: "U23/PED/1013", patientName: "Tommy Lee", heartRate: 52, temperature: 38.5, 
    condition: "Malaria", department: "Pediatric", doctor: "Dr. M. Bello", 
    bloodPressureSystolic: 105, bloodPressureDiastolic: 65,
    natureOfEmergency: "Admitted to Pediatric - Bed P-102",
    notes: "Patient admitted on 2026-05-13. Diagnosis: Malaria. Contact: +234 803 456 7890",
    timestamp: new Date().toISOString(), status: 'active', bedNumber: 'P-102', ward: 'Pediatric', contactNumber: '+234 803 456 7890', diagnosis: 'Malaria', admissionDate: '2026-05-13'
  },
  { 
    id: 'bed4', patientId: "U23/AEE/1014", patientName: "Mary Johnson", heartRate: 88, temperature: 36.8, 
    condition: "Pregnancy", department: "Maternity", doctor: "Dr. E. Williams", 
    bloodPressureSystolic: 120, bloodPressureDiastolic: 78,
    natureOfEmergency: "Admitted to Maternity - Bed M-101",
    notes: "Patient admitted on 2026-05-14. Diagnosis: Pregnancy. Contact: +234 804 567 8901",
    timestamp: new Date().toISOString(), status: 'active', bedNumber: 'M-101', ward: 'Maternity', contactNumber: '+234 804 567 8901', diagnosis: 'Pregnancy', admissionDate: '2026-05-14'
  },
  { 
    id: 'bed5', patientId: "U21/POL/1001", patientName: "Abraham Paul", heartRate: 95, temperature: 37.0, 
    condition: "Fracture", department: "Emergency", doctor: "Dr. K. Musa", 
    bloodPressureSystolic: 122, bloodPressureDiastolic: 80,
    natureOfEmergency: "Admitted to Emergency - Bed E-102",
    notes: "Patient admitted on 2026-05-15. Diagnosis: Fracture. Contact: +234 805 678 9012",
    timestamp: new Date().toISOString(), status: 'active', bedNumber: 'E-102', ward: 'Emergency', contactNumber: '+234 805 678 9012', diagnosis: 'Fracture', admissionDate: '2026-05-15'
  },
  // Original mock data
  { 
    id: '1', patientId: "U21/BIO/1013", patientName: "John Doe", heartRate: 72, temperature: 36.5, 
    condition: "Normal", department: "General Medicine", doctor: "Dr. A. Ibrahim", 
    bloodPressureSystolic: 118, bloodPressureDiastolic: 76,
    timestamp: new Date().toISOString(), status: 'treated'
  },
  { 
    id: '2', patientId: "U25/AEE/1014", patientName: "Jane Smith", heartRate: 110, temperature: 37.2, 
    condition: "Tachycardia", department: "Cardiology", doctor: "Dr. S. Ahmed", 
    bloodPressureSystolic: 135, bloodPressureDiastolic: 85, natureOfEmergency: "Severe chest pain",
    doctorNeeded: "Cardiologist", notes: "Patient requires immediate ECG",
    timestamp: new Date().toISOString(), status: 'active'
  },
  { 
    id: '3', patientId: "U22/FIS/1015", patientName: "Michael Chen", heartRate: 52, temperature: 36.8, 
    condition: "Bradycardia", department: "Cardiology", doctor: "Dr. S. Ahmed", 
    bloodPressureSystolic: 105, bloodPressureDiastolic: 65,
    timestamp: new Date().toISOString(), status: 'treated'
  },
  { 
    id: '4', patientId: "U20/POL/1016", patientName: "Sarah Williams", heartRate: 88, temperature: 38.5, 
    condition: "Fever", department: "Infectious Diseases", doctor: "Dr. M. Bello",
    natureOfEmergency: "High fever with chills", doctorNeeded: "Infectious Disease Specialist",
    bloodPressureSystolic: 120, bloodPressureDiastolic: 78,
    timestamp: new Date().toISOString(), status: 'active'
  },
  { 
    id: '5', patientId: "U24/PAD/1017", patientName: "David Brown", heartRate: 95, temperature: 37.0, 
    condition: "Normal", department: "General Medicine", doctor: "Dr. A. Ibrahim",
    bloodPressureSystolic: 122, bloodPressureDiastolic: 80,
    timestamp: new Date().toISOString(), status: 'discharged'
  },
  { 
    id: '6', patientId: "U23/ACC/1018", patientName: "Emily Davis", heartRate: 120, temperature: 39.1, 
    condition: "Severe Fever", department: "Emergency", doctor: "Dr. K. Musa",
    natureOfEmergency: "Severe fever with respiratory distress", doctorNeeded: "Emergency Physician",
    bloodPressureSystolic: 140, bloodPressureDiastolic: 90, notes: "Oxygen saturation low",
    timestamp: new Date().toISOString(), status: 'active'
  },
  { 
    id: '7', patientId: "U21/ENG/1019", patientName: "Robert Wilson", heartRate: 68, temperature: 36.2, 
    condition: "Normal", department: "General Medicine", doctor: "Dr. A. Ibrahim",
    bloodPressureSystolic: 115, bloodPressureDiastolic: 75,
    timestamp: new Date().toISOString(), status: 'discharged'
  },
  { 
    id: '8', patientId: "U21/BIO/EDU/1020", patientName: "Lisa Anderson", heartRate: 45, temperature: 35.8, 
    condition: "Hypothermia", department: "Emergency", doctor: "Dr. K. Musa",
    natureOfEmergency: "Exposure to cold, unconscious", doctorNeeded: "Emergency Physician",
    bloodPressureSystolic: 90, bloodPressureDiastolic: 60, notes: "Patient unresponsive",
    timestamp: new Date().toISOString(), status: 'active'
  },
];

// Convert TriageCase to HealthRecord format
const convertTriageToHealthRecord = (triageCase: any): HealthRecord => {
  // Parse blood pressure from string like "150/95"
  let systolic: number | undefined;
  let diastolic: number | undefined;
  if (triageCase.vitals?.bloodPressure) {
    const parts = triageCase.vitals.bloodPressure.split('/');
    if (parts.length === 2) {
      systolic = parseInt(parts[0]);
      diastolic = parseInt(parts[1]);
    }
  }

  return {
    id: triageCase.id,
    patientId: triageCase.patientId,
    patientName: triageCase.patientName,
    heartRate: triageCase.vitals?.heartRate || 0,
    temperature: triageCase.vitals?.temperature || 0,
    bloodPressureSystolic: systolic,
    bloodPressureDiastolic: diastolic,
    condition: triageCase.symptoms?.join(', ') || 'Under Assessment',
    natureOfEmergency: triageCase.symptoms?.join(', ') || '',
    doctorNeeded: triageCase.doctorNeeded || '',
    department: triageCase.department || 'Emergency',
    notes: triageCase.notes || '',
    timestamp: new Date().toISOString(),
    status: triageCase.status === 'discharged' ? 'discharged' : 'active',
    priority: triageCase.priority,
    symptoms: triageCase.symptoms,
    oxygenSaturation: triageCase.vitals?.oxygenSaturation,
    respiratoryRate: triageCase.vitals?.respiratoryRate
  };
};

export function PatientHistory() {
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedDepartment, setSelectedDepartment] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [showViewModal, setShowViewModal] = useState<boolean>(false);
  const [selectedRecord, setSelectedRecord] = useState<HealthRecord | null>(null);
  const [newRecord, setNewRecord] = useState<Partial<HealthRecord>>({
    patientName: '',
    patientId: '',
    heartRate: 0,
    temperature: 0,
    bloodPressureSystolic: 0,
    bloodPressureDiastolic: 0,
    condition: '',
    natureOfEmergency: '',
    doctorNeeded: '',
    department: 'Emergency',
    notes: '',
    status: 'active'
  });
  
  const itemsPerPage = 6;

  // Register the history setter with BedManagement for cross-component sync
  useEffect(() => {
    setGlobalHistorySetter(setRecords);
  }, []);

  // Register the triage data setter
  useEffect(() => {
    globalSetTriageData = setRecords;
    return () => {
      globalSetTriageData = null;
    };
  }, []);

  // Simulate API loading with mock data
  useEffect(() => {
    const timer = setTimeout(() => {
      // Check if we have global triage data from admin.tsx
      if (globalTriageData.length > 0) {
        setRecords([...globalTriageData, ...MOCK_DATA]);
      } else {
        setRecords(MOCK_DATA);
      }
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // Listen for triage updates from admin.tsx
  useEffect(() => {
    const handleTriageUpdate = (event: CustomEvent) => {
      const newTriageRecords = event.detail;
      if (newTriageRecords && Array.isArray(newTriageRecords)) {
        const convertedRecords = newTriageRecords.map(convertTriageToHealthRecord);
        const updatedRecords = [...convertedRecords, ...MOCK_DATA];
        setRecords(updatedRecords);
        globalTriageData = updatedRecords;
      }
    };

    // Add event listener for triage updates
    window.addEventListener('triageUpdate' as any, handleTriageUpdate);
    
    return () => {
      window.removeEventListener('triageUpdate' as any, handleTriageUpdate);
    };
  }, []);

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  // Get unique departments for filter
  const departments = ['All', ...new Set(records.map(r => r.department || 'General'))];
  const statuses = ['All', 'Normal', 'Critical', 'Active Emergency'];

  // Apply filters
  let filteredRecords = records.filter(record =>
    record.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.condition.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (record.doctor && record.doctor.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (record.natureOfEmergency && record.natureOfEmergency.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (selectedDepartment !== 'All') {
    filteredRecords = filteredRecords.filter(r => (r.department || 'General') === selectedDepartment);
  }

  if (selectedStatus !== 'All') {
    filteredRecords = filteredRecords.filter(r => {
      const isCritical = Number(r.temperature) > 38 || Number(r.heartRate) > 100 || Number(r.heartRate) < 55;
      const isActiveEmergency = r.status === 'active';
      if (selectedStatus === 'Critical') return isCritical;
      if (selectedStatus === 'Normal') return !isCritical;
      if (selectedStatus === 'Active Emergency') return isActiveEmergency;
      return true;
    });
  }

  // Pagination
  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage);
  const paginatedRecords = filteredRecords.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Compute stats
  const totalCases = filteredRecords.length;
  const criticalCases = filteredRecords.filter(row => 
    Number(row.temperature) > 38 || Number(row.heartRate) > 100 || Number(row.heartRate) < 55
  ).length;
  const activeEmergencies = filteredRecords.filter(row => row.status === 'active').length;
  const avgHeartRate = filteredRecords.length > 0 
    ? Math.round(filteredRecords.reduce((acc, r) => acc + r.heartRate, 0) / filteredRecords.length)
    : 0;

  const handleAddRecord = () => {
    if (!newRecord.patientName || !newRecord.patientId) {
      alert('Please fill in patient name and ID');
      return;
    }
    
    const record: HealthRecord = {
      id: Date.now().toString(),
      patientId: newRecord.patientId,
      patientName: newRecord.patientName,
      heartRate: newRecord.heartRate || 0,
      temperature: newRecord.temperature || 0,
      bloodPressureSystolic: newRecord.bloodPressureSystolic,
      bloodPressureDiastolic: newRecord.bloodPressureDiastolic,
      condition: newRecord.condition || 'Under Assessment',
      natureOfEmergency: newRecord.natureOfEmergency,
      doctorNeeded: newRecord.doctorNeeded,
      department: newRecord.department || 'Emergency',
      doctor: newRecord.doctorNeeded ? `Specialist assigned` : 'Pending',
      notes: newRecord.notes,
      timestamp: new Date().toISOString(),
      status: 'active'
    };
    
    const updatedRecords = [record, ...records];
    setRecords(updatedRecords);
    globalTriageData = updatedRecords;
    
    setShowAddModal(false);
    setNewRecord({
      patientName: '',
      patientId: '',
      heartRate: 0,
      temperature: 0,
      bloodPressureSystolic: 0,
      bloodPressureDiastolic: 0,
      condition: '',
      natureOfEmergency: '',
      doctorNeeded: '',
      department: 'Emergency',
      notes: '',
      status: 'active'
    });
    alert('✅ Emergency case recorded successfully!');
  };

  const getConditionIcon = (condition: string, isCritical: boolean) => {
    if (isCritical) return <AlertTriangle size={12} className="text-rose-400" />;
    if (condition === 'Normal') return <Activity size={12} className="text-emerald-400" />;
    return <FileText size={12} className="text-amber-400" />;
  };

  const getConditionColor = (isCritical: boolean, status?: string) => {
    if (status === 'active') return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
    if (isCritical) return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
    return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
  };

  // Get priority badge
  const getPriorityBadge = (priority?: 'emergency' | 'urgent' | 'standard' | 'low') => {
    if (!priority) return null;
    const styles = {
      emergency: 'bg-rose-950/60 text-rose-400 border border-rose-900/50',
      urgent: 'bg-amber-950/60 text-amber-400 border border-amber-900/50',
      standard: 'bg-green-950/60 text-green-400 border border-green-900/50',
      low: 'bg-blue-950/60 text-blue-400 border border-blue-900/50'
    };
    return (
      <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${styles[priority]}`}>
        {priority}
      </span>
    );
  };

  const statsCards = [
    { title: 'Total Records', value: totalCases, icon: Database, color: 'from-cyan-500 to-cyan-600', bgGlow: 'rgba(6, 182, 212, 0.15)' },
    { title: 'Active Emergencies', value: activeEmergencies, icon: Ambulance, color: 'from-amber-500 to-amber-600', bgGlow: 'rgba(245, 158, 11, 0.15)' },
    { title: 'Flagged Anomalies', value: criticalCases, icon: AlertTriangle, color: 'from-rose-500 to-rose-600', bgGlow: 'rgba(239, 68, 68, 0.15)' },
    { title: 'Avg Heart Rate', value: `${avgHeartRate} BPM`, icon: Heart, color: 'from-emerald-500 to-emerald-600', bgGlow: 'rgba(16, 185, 129, 0.15)' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <main className="max-w-[1600px] mx-auto p-6">
        <div className="space-y-6">
          
          {/* Header */}
          <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl border border-slate-800 p-6 shadow-xl">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Database size={16} className="text-cyan-400" />
                  <h1 className="text-2xl md:text-2xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                    Medical Archives Database
                  </h1>
                </div>
                <p className="text-sm text-slate-400">
                  Review patient history and clinical records for Federal University Gashua
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button 
                  onClick={() => setShowAddModal(true)}
                  className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50"
                >
                  <Plus size={18} />
                  New Emergency Case
                </button>
                <button className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border border-slate-700">
                  <Printer size={16} />
                  Export
                </button>
                <button className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border border-slate-700">
                  <Download size={16} />
                  Download
                </button>
                <Link to="/beds" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 shadow-lg shadow-blue-600/20">
                  View Bed Management →
                </Link>
                <Link to="/" className="flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-500 hover:to-cyan-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 shadow-lg shadow-cyan-600/20">
                  <ArrowLeft size={16} />
                  Live Dashboard
                </Link>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {statsCards.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="relative group overflow-hidden bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-slate-800 p-5 transition-all duration-300 hover:scale-[1.02]" style={{ boxShadow: `0 0 20px ${stat.bgGlow}` }}>
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                  <div className="relative flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-400 font-medium">{stat.title}</p>
                      <p className="text-2xl md:text-3xl font-bold text-white mt-1 tracking-tight">
                        {loading ? '...' : stat.value}
                      </p>
                    </div>
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} bg-opacity-20`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Search and Filters */}
          <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-slate-800 p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search by Patient Name, ID, Condition, or Emergency..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-slate-200 placeholder:text-slate-500 transition-all"
                />
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl text-slate-300 hover:text-cyan-400 hover:border-cyan-500/50 transition-all"
              >
                <Filter size={16} />
                Filters
                {(selectedDepartment !== 'All' || selectedStatus !== 'All') && (
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                )}
              </button>
            </div>

            {/* Expandable Filters Panel */}
            {showFilters && (
              <div className="mt-4 pt-4 border-t border-slate-700/50 flex flex-wrap gap-4 animate-in slide-in-from-top-2 duration-200">
                <div className="flex-1 min-w-[150px]">
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Department</label>
                  <select
                    value={selectedDepartment}
                    onChange={(e) => setSelectedDepartment(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200 text-sm"
                  >
                    {departments.map(dept => (
                      <option key={dept} value={dept}>{dept}</option>
                    ))}
                  </select>
                </div>
                <div className="flex-1 min-w-[150px]">
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Status</label>
                  <select
                    value={selectedStatus}
                    onChange={(e) => setSelectedStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-800/50 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200 text-sm"
                  >
                    {statuses.map(status => (
                      <option key={status} value={status}>{status}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    onClick={() => {
                      setSelectedDepartment('All');
                      setSelectedStatus('All');
                    }}
                    className="px-4 py-2 text-sm text-slate-400 hover:text-cyan-400 transition-colors"
                  >
                    Clear Filters
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Records Table */}
          <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-16 text-center">
                  <div className="inline-flex items-center gap-3 text-slate-400">
                    <div className="w-5 h-5 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                    <span>Loading medical records...</span>
                  </div>
                </div>
              ) : paginatedRecords.length === 0 ? (
                <div className="p-16 text-center">
                  <Database className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                  <p className="text-slate-400">No records found matching your search criteria</p>
                </div>
              ) : (
                <table className="w-full min-w-[900px]">
                  <thead>
                    <tr className="bg-slate-800/50 border-b border-slate-800">
                      <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Patient</th>
                      <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Vitals</th>
                      <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Diagnosis/Emergency</th>
                      <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Priority</th>
                      <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Department</th>
                      <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                      <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {paginatedRecords.map((row, idx) => {
                      const isCritical = Number(row.temperature) > 38 || Number(row.heartRate) > 100 || Number(row.heartRate) < 55;
                      const isHighHeartRate = row.heartRate > 100;
                      const isLowHeartRate = row.heartRate < 55;
                      const isHighTemp = row.temperature > 38;
                      
                      return (
                        <tr key={idx} className="hover:bg-slate-800/30 transition-colors duration-200 group">
                          <td className="p-4">
                            <div>
                              <div className="flex items-center gap-2">
                                <User size={12} className="text-slate-500" />
                                <span className="font-semibold text-slate-200">{row.patientName}</span>
                              </div>
                              <div className="text-xs text-slate-500 font-mono mt-0.5">{row.patientId}</div>
                              {row.symptoms && row.symptoms.length > 0 && (
                                <div className="text-[10px] text-slate-500 mt-0.5 truncate max-w-[150px]">
                                  {row.symptoms.join(', ')}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Heart size={12} className={isCritical ? 'text-rose-400' : 'text-emerald-400'} />
                                <span className={`text-sm font-mono ${isCritical ? 'text-rose-400 font-bold' : 'text-slate-300'}`}>
                                  {row.heartRate} BPM
                                </span>
                                {isHighHeartRate && <TrendingUp size={10} className="text-rose-400" />}
                                {isLowHeartRate && <TrendingDown size={10} className="text-amber-400" />}
                              </div>
                              <div className="flex items-center gap-2">
                                <Thermometer size={12} className={isHighTemp ? 'text-rose-400' : 'text-cyan-400'} />
                                <span className={`text-sm font-mono ${isHighTemp ? 'text-rose-400 font-bold' : 'text-slate-300'}`}>
                                  {row.temperature}°C
                                </span>
                              </div>
                              {row.bloodPressureSystolic && (
                                <div className="flex items-center gap-2">
                                  <Activity size={12} className="text-slate-500" />
                                  <span className="text-xs font-mono text-slate-400">
                                    {row.bloodPressureSystolic}/{row.bloodPressureDiastolic} mmHg
                                  </span>
                                </div>
                              )}
                              {row.oxygenSaturation && (
                                <div className="flex items-center gap-2">
                                  <Shield size={12} className="text-slate-500" />
                                  <span className="text-xs font-mono text-slate-400">
                                    SpO₂: {row.oxygenSaturation}%
                                  </span>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5">
                                {getConditionIcon(row.condition, isCritical)}
                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getConditionColor(isCritical, row.status)}`}>
                                  {row.condition}
                                </span>
                              </div>
                              {row.natureOfEmergency && (
                                <div className="flex items-center gap-1.5 mt-1">
                                  <Ambulance size={10} className="text-amber-400" />
                                  <span className="text-xs text-amber-400 line-clamp-1">{row.natureOfEmergency}</span>
                                </div>
                              )}
                              {row.bedNumber && (
                                <div className="flex items-center gap-1.5 mt-1">
                                  <span className="text-xs text-cyan-400">🛏️ Bed: {row.bedNumber}</span>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            {getPriorityBadge(row.priority) || (
                              <span className="text-xs text-slate-500">—</span>
                            )}
                            {row.doctorNeeded && (
                              <div className="text-[10px] text-slate-500 mt-1">Needs: {row.doctorNeeded}</div>
                            )}
                          </td>
                          <td className="p-4">
                            <span className="text-xs text-slate-400">{row.department || 'General'}</span>
                            {row.ward && (
                              <div className="text-xs text-slate-500 mt-0.5">Ward: {row.ward}</div>
                            )}
                          </td>
                          <td className="p-4">
                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium ${
                              row.status === 'active' 
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 animate-pulse'
                                : row.status === 'discharged'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-slate-500/20 text-slate-400 border border-slate-500/30'
                            }`}>
                              {row.status === 'active' && <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />}
                              {row.status === 'active' ? 'Active' : row.status === 'discharged' ? 'Discharged' : 'Treated'}
                            </span>
                          </td>
                          <td className="p-4">
                            <button 
                              onClick={() => {
                                setSelectedRecord(row);
                                setShowViewModal(true);
                              }}
                              className="flex items-center gap-1.5 px-2.2 py-1.3 bg-slate-800 hover:bg-cyan-600/20 text-slate-300 hover:text-cyan-400 rounded-lg text-xs font-medium transition-all duration-200 border border-slate-700 hover:border-cyan-500/50"
                            >
                              <Eye size={12} />
                              View Case
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {/* Pagination */}
            {!loading && filteredRecords.length > 0 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-800/30">
                <div className="text-xs text-slate-400">
                  Showing <span className="font-semibold text-cyan-400">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                  <span className="font-semibold text-cyan-400">{Math.min(currentPage * itemsPerPage, filteredRecords.length)}</span> of{' '}
                  <span className="font-semibold text-white">{filteredRecords.length}</span> records
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <div className="flex gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`w-8 h-8 rounded-lg text-sm font-medium transition-all ${
                            currentPage === pageNum
                              ? 'bg-gradient-to-r from-cyan-600 to-cyan-700 text-white shadow-lg shadow-cyan-600/20'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer Note */}
          <div className="text-center">
            <span className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900/40 rounded-full text-xs text-slate-500">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              📡 Backend API integration ready — secure sync active
            </span>
          </div>

        </div>
      </main>

      {/* Add Emergency Case Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 rounded-xl border border-slate-700 max-w-xl w-full max-h-[85vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-4 border-b border-slate-800 sticky top-0 bg-slate-900">
              <div className="flex items-center gap-2">
                <Ambulance size={18} className="text-amber-400" />
                <h2 className="text-lg font-bold text-white">New Emergency Case</h2>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 hover:bg-slate-800 rounded-lg transition-colors"
              >
                <X size={18} className="text-slate-400" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              {/* Patient Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Patient Full Name *</label>
                  <input
                    type="text"
                    placeholder="Enter patient name"
                    value={newRecord.patientName}
                    onChange={(e) => setNewRecord({...newRecord, patientName: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Student/Staff ID *</label>
                  <input
                    type="text"
                    placeholder="e.g., U21/BIO/1013"
                    value={newRecord.patientId}
                    onChange={(e) => setNewRecord({...newRecord, patientId: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 text-slate-200"
                  />
                </div>
              </div>

              {/* Emergency Details */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Nature of Emergency *</label>
                <textarea
                  placeholder="Describe the emergency situation..."
                  rows={2}
                  value={newRecord.natureOfEmergency}
                  onChange={(e) => setNewRecord({...newRecord, natureOfEmergency: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 text-slate-200 resize-none"
                />
              </div>

              {/* Vitals */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Heart Rate (BPM)</label>
                  <input
                    type="number"
                    placeholder="72"
                    value={newRecord.heartRate || ''}
                    onChange={(e) => setNewRecord({...newRecord, heartRate: parseInt(e.target.value)})}
                    className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Temperature (°C)</label>
                  <input
                    type="number" step="0.1"
                    placeholder="36.8"
                    value={newRecord.temperature || ''}
                    onChange={(e) => setNewRecord({...newRecord, temperature: parseFloat(e.target.value)})}
                    className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">BP (Systolic)</label>
                  <input
                    type="number"
                    placeholder="120"
                    value={newRecord.bloodPressureSystolic || ''}
                    onChange={(e) => setNewRecord({...newRecord, bloodPressureSystolic: parseInt(e.target.value)})}
                    className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">BP (Diastolic)</label>
                  <input
                    type="number"
                    placeholder="80"
                    value={newRecord.bloodPressureDiastolic || ''}
                    onChange={(e) => setNewRecord({...newRecord, bloodPressureDiastolic: parseInt(e.target.value)})}
                    className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 text-slate-200"
                  />
                </div>
              </div>

              {/* Medical Staff */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Doctor/Specialist Needed</label>
                  <input
                    type="text"
                    placeholder="e.g., Cardiologist, Neurologist"
                    value={newRecord.doctorNeeded}
                    onChange={(e) => setNewRecord({...newRecord, doctorNeeded: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Department</label>
                  <select
                    value={newRecord.department}
                    onChange={(e) => setNewRecord({...newRecord, department: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 text-slate-200"
                  >
                    <option value="Emergency">Emergency</option>
                    <option value="Cardiology">Cardiology</option>
                    <option value="Neurology">Neurology</option>
                    <option value="Pediatrics">Pediatrics</option>
                    <option value="General Medicine">General Medicine</option>
                    <option value="Infectious Diseases">Infectious Diseases</option>
                    <option value="General Ward">General Ward</option>
                    <option value="ICU">ICU</option>
                    <option value="Maternity">Maternity</option>
                  </select>
                </div>
              </div>

              {/* Initial Diagnosis & Notes */}
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Initial Diagnosis/Condition</label>
                <input
                  type="text"
                  placeholder="e.g., Severe Fever, Chest Pain, Trauma"
                  value={newRecord.condition}
                  onChange={(e) => setNewRecord({...newRecord, condition: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 text-slate-200"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Additional Notes</label>
                <textarea
                  placeholder="Any additional information, symptoms, or observations..."
                  rows={2}
                  value={newRecord.notes}
                  onChange={(e) => setNewRecord({...newRecord, notes: e.target.value})}
                  className="w-full px-2 py-2.3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 text-slate-200 resize-none"
                />
              </div>
            </div>
            
            <div className="flex gap-2 p-4 border-t border-slate-800 sticky bottom-0 bg-slate-900">
              <button
                onClick={handleAddRecord}
                className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white py-2.5 rounded-xl font-semibold transition-all"
              >
                Record Emergency Case
              </button>
              <button
                onClick={() => setShowAddModal(false)}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.2 rounded-lg font-semibold transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Case Modal */}
      {showViewModal && selectedRecord && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 rounded-2xl border border-slate-700 max-w-3xl w-full max-h-[85vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-800 sticky top-0 bg-slate-900">
              <div className="flex items-center gap-2">
                <FileText size={20} className="text-cyan-400" />
                <h2 className="text-xl font-bold text-white">Patient Case Details</h2>
              </div>
              <button
                onClick={() => setShowViewModal(false)}
                className="p-1 hover:bg-slate-800 rounded-lg transition-colors"
              >
                <X size={20} className="text-slate-400" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Header with Status Badge */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <User size={24} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{selectedRecord.patientName}</h3>
                    <p className="text-sm text-slate-400 font-mono">{selectedRecord.patientId}</p>
                    {selectedRecord.bedNumber && (
                      <p className="text-xs text-cyan-400 mt-1">🛏️ Bed: {selectedRecord.bedNumber} | Ward: {selectedRecord.ward}</p>
                    )}
                    {selectedRecord.priority && (
                      <div className="mt-1">{getPriorityBadge(selectedRecord.priority)}</div>
                    )}
                  </div>
                </div>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
                  selectedRecord.status === 'active' 
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    : selectedRecord.status === 'discharged'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-slate-500/20 text-slate-400 border border-slate-500/30'
                }`}>
                  {selectedRecord.status === 'active' && <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />}
                  {selectedRecord.status === 'active' ? 'Active Emergency' : selectedRecord.status === 'discharged' ? 'Discharged' : 'Treated'}
                </span>
              </div>

              {/* Symptoms */}
              {selectedRecord.symptoms && selectedRecord.symptoms.length > 0 && (
                <div className="bg-blue-500/10 border border-blue-500/30 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <Shield size={18} className="text-blue-400 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Symptoms</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedRecord.symptoms.map((symptom, idx) => (
                          <span key={idx} className="text-xs bg-blue-950/30 text-blue-300 px-2 py-0.5 rounded border border-blue-800/30">
                            {symptom}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Emergency Alert */}
              {selectedRecord.natureOfEmergency && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <Ambulance size={18} className="text-amber-400 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Nature of Emergency</p>
                      <p className="text-slate-200 mt-1">{selectedRecord.natureOfEmergency}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Vitals Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-800/50 rounded-xl p-3 text-center">
                  <Heart size={16} className="text-rose-400 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-white">{selectedRecord.heartRate}</p>
                  <p className="text-xs text-slate-400">Heart Rate (BPM)</p>
                </div>
                <div className="bg-slate-800/50 rounded-xl p-3 text-center">
                  <Thermometer size={16} className="text-cyan-400 mx-auto mb-1" />
                  <p className="text-2xl font-bold text-white">{selectedRecord.temperature}°</p>
                  <p className="text-xs text-slate-400">Temperature</p>
                </div>
                {selectedRecord.bloodPressureSystolic && (
                  <div className="bg-slate-800/50 rounded-xl p-3 text-center">
                    <Activity size={16} className="text-emerald-400 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-white">{selectedRecord.bloodPressureSystolic}/{selectedRecord.bloodPressureDiastolic}</p>
                    <p className="text-xs text-slate-400">Blood Pressure (mmHg)</p>
                  </div>
                )}
                {selectedRecord.oxygenSaturation && (
                  <div className="bg-slate-800/50 rounded-xl p-3 text-center">
                    <Shield size={16} className="text-blue-400 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-white">{selectedRecord.oxygenSaturation}%</p>
                    <p className="text-xs text-slate-400">O₂ Saturation</p>
                  </div>
                )}
                {selectedRecord.respiratoryRate && (
                  <div className="bg-slate-800/50 rounded-xl p-3 text-center">
                    <Wind size={16} className="text-purple-400 mx-auto mb-1" />
                    <p className="text-2xl font-bold text-white">{selectedRecord.respiratoryRate}</p>
                    <p className="text-xs text-slate-400">Respiratory Rate</p>
                  </div>
                )}
                <div className="bg-slate-800/50 rounded-xl p-3 text-center">
                  <CalendarIcon size={16} className="text-slate-400 mx-auto mb-1" />
                  <p className="text-sm font-mono text-white">
                    {selectedRecord.timestamp ? new Date(selectedRecord.timestamp).toLocaleDateString() : 'N/A'}
                  </p>
                  <p className="text-xs text-slate-400">Date Recorded</p>
                </div>
              </div>

              {/* Medical Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-800/30 rounded-xl p-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Diagnosis / Condition</p>
                  <p className="text-slate-200">{selectedRecord.condition}</p>
                  {selectedRecord.diagnosis && (
                    <p className="text-xs text-slate-400 mt-1">Primary: {selectedRecord.diagnosis}</p>
                  )}
                </div>
                <div className="bg-slate-800/30 rounded-xl p-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Department / Ward</p>
                  <p className="text-slate-200">{selectedRecord.department || 'General'}</p>
                  {selectedRecord.ward && (
                    <p className="text-xs text-cyan-400 mt-1">Ward: {selectedRecord.ward}</p>
                  )}
                </div>
                <div className="bg-slate-800/30 rounded-xl p-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Assigned Doctor</p>
                  <div className="flex items-center gap-2">
                    <Stethoscope size={14} className="text-slate-500" />
                    <p className="text-slate-200">{selectedRecord.doctor || 'Pending'}</p>
                  </div>
                </div>
                {selectedRecord.doctorNeeded && (
                  <div className="bg-slate-800/30 rounded-xl p-4">
                    <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Specialist Needed</p>
                    <p className="text-slate-200">{selectedRecord.doctorNeeded}</p>
                  </div>
                )}
                {selectedRecord.contactNumber && (
                  <div className="bg-slate-800/30 rounded-xl p-4">
                    <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Contact Number</p>
                    <p className="text-slate-200">{selectedRecord.contactNumber}</p>
                  </div>
                )}
              </div>

              {/* Notes */}
              {selectedRecord.notes && (
                <div className="bg-slate-800/30 rounded-xl p-4">
                  <div className="flex items-start gap-2">
                    <MessageSquare size={14} className="text-slate-500 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Clinical Notes</p>
                      <p className="text-slate-300 text-sm">{selectedRecord.notes}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Timestamp */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <Clock size={12} className="text-slate-500" />
                  <span className="text-xs text-slate-500">
                    Recorded: {selectedRecord.timestamp ? new Date(selectedRecord.timestamp).toLocaleString() : 'N/A'}
                  </span>
                </div>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-medium transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}