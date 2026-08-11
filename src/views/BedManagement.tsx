import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Edit, UserPlus, Save, X, Calendar, IdCard, Activity } from 'lucide-react';

// Import the PatientHistory component's data structure
// We'll use a shared interface that matches the HealthRecord from PatientHistory
export interface HealthRecord {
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
}

interface Bed {
  id: number;
  ward: string;
  bedNumber: string;
  status: 'available' | 'occupied' | 'maintenance';
  patientId?: string;
  patientName?: string;
  admissionDate?: string;
  diagnosis?: string;
  contactNumber?: string;
  historyRecordId?: string; // Link to history record
}

interface Ward {
  name: string;
  totalBeds: number;
  icon: string;
}

// Global sync function to be called from App or context
let globalSetHistoryRecords: React.Dispatch<React.SetStateAction<HealthRecord[]>> | null = null;

export function setGlobalHistorySetter(setter: React.Dispatch<React.SetStateAction<HealthRecord[]>>) {
  globalSetHistoryRecords = setter;
}

// Function to add patient to history
export const addPatientToHistory = (patient: {
  patientId: string;
  patientName: string;
  bedNumber: string;
  ward: string;
  diagnosis?: string;
  contactNumber?: string;
  admissionDate?: string;
}) => {
  if (!globalSetHistoryRecords) {
    console.warn('History setter not registered yet');
    return null;
  }

  const newRecord: HealthRecord = {
    id: `HIST-${Date.now()}`,
    patientId: patient.patientId,
    patientName: patient.patientName,
    heartRate: 0,
    temperature: 0,
    condition: patient.diagnosis || 'Under Observation',
    natureOfEmergency: `Admitted to ${patient.ward} - Bed ${patient.bedNumber}`,
    department: patient.ward,
    doctor: 'Assigned',
    notes: `Patient admitted on ${patient.admissionDate || new Date().toISOString().split('T')[0]}. Diagnosis: ${patient.diagnosis || 'Pending'}. Contact: ${patient.contactNumber || 'Not provided'}`,
    timestamp: new Date().toISOString(),
    status: 'active',
    bedNumber: patient.bedNumber,
    ward: patient.ward,
    contactNumber: patient.contactNumber,
    diagnosis: patient.diagnosis,
    admissionDate: patient.admissionDate
  };

  globalSetHistoryRecords(prev => [newRecord, ...prev]);
  return newRecord.id;
};

// Function to update patient in history
export const updatePatientInHistory = (patientId: string, updates: Partial<HealthRecord>) => {
  if (!globalSetHistoryRecords) return;
  
  globalSetHistoryRecords(prev => 
    prev.map(record => 
      record.patientId === patientId 
        ? { ...record, ...updates, timestamp: new Date().toISOString() }
        : record
    )
  );
};

export function BedManagement() {
  const navigate = useNavigate();
  const [beds, setBeds] = useState<Bed[]>([]);
  const [selectedWard, setSelectedWard] = useState<string>('All');
  const [loading, setLoading] = useState(true);
  
  // Assign Patient Modal states
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [selectedBed, setSelectedBed] = useState<Bed | null>(null);
  
  // Edit Patient Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingBed, setEditingBed] = useState<Bed | null>(null);
  
  // Add Patient for Ward Modal
  const [isWardAssignModalOpen, setIsWardAssignModalOpen] = useState(false);
  const [selectedWardForAssign, setSelectedWardForAssign] = useState<string>('');
  
  const [patientForm, setPatientForm] = useState({
    patientId: '',
    patientName: '',
    admissionDate: new Date().toISOString().split('T')[0],
    diagnosis: '',
    contactNumber: ''
  });

  // Mock data - initial bed data
  const initialBeds: Bed[] = [
    { id: 1, ward: 'General Ward', bedNumber: 'G-101', status: 'available' },
    { id: 2, ward: 'General Ward', bedNumber: 'G-102', status: 'occupied', patientId: 'U25/HIS/1011', patientName: 'John Doe', admissionDate: '2026-05-15', diagnosis: 'Hypertension', contactNumber: '+234 801 234 5678' },
    { id: 3, ward: 'General Ward', bedNumber: 'G-103', status: 'maintenance' },
    { id: 4, ward: 'ICU', bedNumber: 'ICU-01', status: 'occupied', patientId: 'U22/GEO/1012', patientName: 'Jane Smith', admissionDate: '2026-05-14', diagnosis: 'Stroke', contactNumber: '+234 802 345 6789' },
    { id: 5, ward: 'ICU', bedNumber: 'ICU-02', status: 'available' },
    { id: 6, ward: 'Pediatric', bedNumber: 'P-101', status: 'available' },
    { id: 7, ward: 'Pediatric', bedNumber: 'P-102', status: 'occupied', patientId: 'U23/PED/1013', patientName: 'Tommy Lee', admissionDate: '2026-05-13', diagnosis: 'Malaria', contactNumber: '+234 803 456 7890' },
    { id: 8, ward: 'Maternity', bedNumber: 'M-101', status: 'occupied', patientId: 'U23/AEE/1014', patientName: 'Mary Johnson', admissionDate: '2026-05-14', diagnosis: 'Pregnancy', contactNumber: '+234 804 567 8901' },
    { id: 9, ward: 'Maternity', bedNumber: 'M-102', status: 'available' },
    { id: 10, ward: 'Emergency', bedNumber: 'E-101', status: 'available' },
    { id: 11, ward: 'Emergency', bedNumber: 'E-102', status: 'occupied', patientId: 'U21/POL/1001', patientName: 'Abraham Paul', admissionDate: '2026-05-15', diagnosis: 'Fracture', contactNumber: '+234 805 678 9012' },
  ];

  // Add initial patients to history on load
  useEffect(() => {
    setBeds(initialBeds);
    setLoading(false);
    
    // Add existing occupied beds to history if they're not already there
    const occupiedPatients = initialBeds.filter(bed => bed.status === 'occupied' && bed.patientId);
    occupiedPatients.forEach(patient => {
      addPatientToHistory({
        patientId: patient.patientId!,
        patientName: patient.patientName!,
        bedNumber: patient.bedNumber,
        ward: patient.ward,
        diagnosis: patient.diagnosis,
        contactNumber: patient.contactNumber,
        admissionDate: patient.admissionDate
      });
    });
  }, []);

  const wards: Ward[] = [
    { name: 'General Ward', totalBeds: 50, icon: '🏥' },
    { name: 'ICU', totalBeds: 10, icon: '🆘' },
    { name: 'Pediatric', totalBeds: 20, icon: '👶' },
    { name: 'Maternity', totalBeds: 15, icon: '🤱' },
    { name: 'Emergency', totalBeds: 12, icon: '🚨' },
  ];

  // Get available beds in a ward
  const getAvailableBedsInWard = (wardName: string) => {
    return beds.filter(bed => bed.ward === wardName && bed.status === 'available');
  };

  // Handle assign patient click for a specific bed
  const handleAssignClick = (bed: Bed) => {
    setSelectedBed(bed);
    setPatientForm({
      patientId: '',
      patientName: '',
      admissionDate: new Date().toISOString().split('T')[0],
      diagnosis: '',
      contactNumber: ''
    });
    setIsAssignModalOpen(true);
  };

  // Handle Add Patient for entire ward
  const handleAddPatientToWard = (wardName: string) => {
    const availableBeds = getAvailableBedsInWard(wardName);
    if (availableBeds.length === 0) {
      alert(`⚠️ No available beds in ${wardName} ward. Please discharge a patient first or check maintenance beds.`);
      return;
    }
    setSelectedWardForAssign(wardName);
    setPatientForm({
      patientId: '',
      patientName: '',
      admissionDate: new Date().toISOString().split('T')[0],
      diagnosis: '',
      contactNumber: ''
    });
    setIsWardAssignModalOpen(true);
  };

  // Handle edit patient click
  const handleEditClick = (bed: Bed) => {
    setEditingBed(bed);
    setPatientForm({
      patientId: bed.patientId || '',
      patientName: bed.patientName || '',
      admissionDate: bed.admissionDate || new Date().toISOString().split('T')[0],
      diagnosis: bed.diagnosis || '',
      contactNumber: bed.contactNumber || ''
    });
    setIsEditModalOpen(true);
  };

  // Handle form input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setPatientForm(prev => ({ ...prev, [name]: value }));
  };

  // Handle assign patient submission for specific bed
  const handleAssignPatient = () => {
    if (!selectedBed) return;
    
    if (!patientForm.patientId || !patientForm.patientName) {
      alert('Please fill in all required fields (Patient ID and Name)');
      return;
    }

    const updatedBeds = beds.map(bed => 
      bed.id === selectedBed.id 
        ? {
            ...bed,
            status: 'occupied' as const,
            patientId: patientForm.patientId,
            patientName: patientForm.patientName,
            admissionDate: patientForm.admissionDate,
            diagnosis: patientForm.diagnosis,
            contactNumber: patientForm.contactNumber
          }
        : bed
    );
    
    setBeds(updatedBeds);
    
    // Add to patient history
    addPatientToHistory({
      patientId: patientForm.patientId,
      patientName: patientForm.patientName,
      bedNumber: selectedBed.bedNumber,
      ward: selectedBed.ward,
      diagnosis: patientForm.diagnosis,
      contactNumber: patientForm.contactNumber,
      admissionDate: patientForm.admissionDate
    });
    
    setIsAssignModalOpen(false);
    setSelectedBed(null);
    alert(`✅ Patient ${patientForm.patientName} assigned to Bed ${selectedBed.bedNumber} successfully!\n\n📋 Patient has been added to Medical History records.`);
  };

  // Handle assign patient to first available bed in ward
  const handleAssignToWard = () => {
    const availableBeds = getAvailableBedsInWard(selectedWardForAssign);
    
    if (availableBeds.length === 0) {
      alert(`⚠️ No available beds in ${selectedWardForAssign} ward.`);
      setIsWardAssignModalOpen(false);
      return;
    }
    
    if (!patientForm.patientId || !patientForm.patientName) {
      alert('Please fill in all required fields (Patient ID and Name)');
      return;
    }
    
    const targetBed = availableBeds[0];
    
    const updatedBeds = beds.map(bed => 
      bed.id === targetBed.id 
        ? {
            ...bed,
            status: 'occupied' as const,
            patientId: patientForm.patientId,
            patientName: patientForm.patientName,
            admissionDate: patientForm.admissionDate,
            diagnosis: patientForm.diagnosis,
            contactNumber: patientForm.contactNumber
          }
        : bed
    );
    
    setBeds(updatedBeds);
    
    // Add to patient history
    addPatientToHistory({
      patientId: patientForm.patientId,
      patientName: patientForm.patientName,
      bedNumber: targetBed.bedNumber,
      ward: selectedWardForAssign,
      diagnosis: patientForm.diagnosis,
      contactNumber: patientForm.contactNumber,
      admissionDate: patientForm.admissionDate
    });
    
    setIsWardAssignModalOpen(false);
    alert(`✅ Patient ${patientForm.patientName} assigned to Bed ${targetBed.bedNumber} (${selectedWardForAssign}) successfully!\n\n📋 Patient has been added to Medical History records.`);
  };

  // Handle edit patient submission - updates both bed and history
  const handleEditPatient = () => {
    if (!editingBed) return;
    
    if (!patientForm.patientName) {
      alert('Please fill in patient name');
      return;
    }

    const updatedBeds = beds.map(bed => 
      bed.id === editingBed.id 
        ? {
            ...bed,
            patientName: patientForm.patientName,
            admissionDate: patientForm.admissionDate,
            diagnosis: patientForm.diagnosis,
            contactNumber: patientForm.contactNumber
          }
        : bed
    );
    
    setBeds(updatedBeds);
    
    // Update in patient history
    updatePatientInHistory(editingBed.patientId || '', {
      patientName: patientForm.patientName,
      diagnosis: patientForm.diagnosis,
      contactNumber: patientForm.contactNumber,
      admissionDate: patientForm.admissionDate,
      notes: `Updated on ${new Date().toLocaleString()}. Diagnosis: ${patientForm.diagnosis}`
    });
    
    setIsEditModalOpen(false);
    setEditingBed(null);
    alert(`✅ Patient information updated successfully!\n\n📋 Changes have been synced to Medical History records.`);
  };

  // Handle discharge patient - also updates history status
  const handleDischarge = (bedId: number) => {
    const bedToDischarge = beds.find(b => b.id === bedId);
    if (confirm(`⚠️ Are you sure you want to discharge ${bedToDischarge?.patientName}? This will free up the bed.`)) {
      const updatedBeds = beds.map(bed => 
        bed.id === bedId 
          ? {
              ...bed,
              status: 'available' as const,
              patientId: undefined,
              patientName: undefined,
              admissionDate: undefined,
              diagnosis: undefined,
              contactNumber: undefined,
              historyRecordId: undefined
            }
          : bed
      );
      setBeds(updatedBeds);
      
      // Update history record status to discharged
      if (bedToDischarge?.patientId) {
        updatePatientInHistory(bedToDischarge.patientId, {
          status: 'discharged',
          notes: `Discharged on ${new Date().toLocaleDateString()} from ${bedToDischarge.ward} - Bed ${bedToDischarge.bedNumber}`
        });
      }
      
      alert(`✅ ${bedToDischarge?.patientName} discharged successfully. Bed is now available.\n\n📋 Patient record has been updated in Medical History.`);
    }
  };

  const filteredBeds = selectedWard === 'All' 
    ? beds 
    : beds.filter(bed => bed.ward === selectedWard);

  // Group beds by ward
  const bedsByWard = selectedWard === 'All'
    ? wards.reduce((acc, ward) => {
        acc[ward.name] = beds.filter(bed => bed.ward === ward.name);
        return acc;
      }, {} as Record<string, Bed[]>)
    : { [selectedWard]: filteredBeds };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'available': return 'bg-green-100 text-green-700 border-green-200';
      case 'occupied': return 'bg-rose-100 text-rose-700 border-rose-200';
      case 'maintenance': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'available': return '🟢';
      case 'occupied': return '🔴';
      case 'maintenance': return '🟡';
      default: return '⚪';
    }
  };

  const stats = {
    total: beds.length,
    available: beds.filter(b => b.status === 'available').length,
    occupied: beds.filter(b => b.status === 'occupied').length,
    maintenance: beds.filter(b => b.status === 'maintenance').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center font-medium text-slate-600">Loading bed directories...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Bed Management</h1>
            <p className="text-sm text-slate-500 mt-0.5">Track bed occupancy and availability across all wards</p>
          </div>
          <div className="flex gap-2">
            <Link to="/history" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition">
              View Medical History →
            </Link>
            <Link to="/" className="bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-semibold transition">
              ← Dashboard
            </Link>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs">
            <p className="text-sm text-slate-500 font-medium">Total System Beds</p>
            <p className="text-3xl font-bold text-slate-800">{stats.total}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs">
            <p className="text-sm text-slate-500 font-medium">Available</p>
            <p className="text-3xl font-bold text-green-600">{stats.available}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs">
            <p className="text-sm text-slate-500 font-medium">Occupied</p>
            <p className="text-3xl font-bold text-rose-600">{stats.occupied}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-xs">
            <p className="text-sm text-slate-500 font-medium">Under Maintenance</p>
            <p className="text-3xl font-bold text-amber-600">{stats.maintenance}</p>
          </div>
        </div>

        {/* Ward Filter */}
        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-xs">
          <div className="flex flex-wrap gap-2 items-center">
            <button
              onClick={() => setSelectedWard('All')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                selectedWard === 'All' 
                  ? 'bg-blue-900 text-white' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Wards
            </button>
            {wards.map(ward => (
              <div key={ward.name} className="relative group">
                <button
                  onClick={() => setSelectedWard(ward.name)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                    selectedWard === ward.name 
                      ? 'bg-blue-900 text-white' 
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {ward.icon} {ward.name} ({beds.filter(b => b.ward === ward.name && b.status === 'available').length} avail)
                </button>
                <button
                  onClick={() => handleAddPatientToWard(ward.name)}
                  className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 hover:bg-green-600 text-white rounded-full flex items-center justify-center shadow-md transition-transform hover:scale-110"
                  title={`Add Patient to ${ward.name}`}
                >
                  <UserPlus size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Beds Grid - Grouped by Ward */}
        {Object.entries(bedsByWard).map(([wardName, wardBeds]) => (
          <div key={wardName} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-700 flex items-center gap-2">
                <span className="text-xl">
                  {wards.find(w => w.name === wardName)?.icon || '🏥'}
                </span>
                {wardName}
                <span className="text-sm font-normal text-slate-400">
                  ({wardBeds.filter(b => b.status === 'available').length} available / {wardBeds.length} total)
                </span>
              </h2>
              <button
                onClick={() => handleAddPatientToWard(wardName)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-medium transition shadow-sm"
              >
                <UserPlus size={14} />
                Add Patient to {wardName}
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {wardBeds.map(bed => (
                <div key={bed.id} className="bg-white rounded-xl border border-slate-100 p-4 hover:shadow-md transition flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h3 className="font-bold text-lg text-slate-800">Bed {bed.bedNumber}</h3>
                        <p className="text-xs text-slate-500">{bed.ward}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${getStatusColor(bed.status)}`}>
                        {getStatusIcon(bed.status)} {bed.status.toUpperCase()}
                      </span>
                    </div>
                    
                    {bed.status === 'occupied' && (
                      <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
                        <div className="flex justify-between items-start">
                          <p className="text-sm font-semibold text-slate-700">{bed.patientName}</p>
                          <button 
                            onClick={() => handleEditClick(bed)}
                            className="text-blue-600 hover:text-blue-800 transition p-1"
                            title="Edit Patient Info"
                          >
                            <Edit size={14} />
                          </button>
                        </div>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <IdCard size={10} /> ID: <span className="font-mono">{bed.patientId}</span>
                        </p>
                        <p className="text-xs text-slate-500 flex items-center gap-1">
                          <Calendar size={10} /> Admitted: {bed.admissionDate}
                        </p>
                        {bed.diagnosis && (
                          <p className="text-xs text-slate-500 flex items-center gap-1">
                            <Activity size={10} /> Diagnosis: {bed.diagnosis}
                          </p>
                        )}
                        {bed.contactNumber && (
                          <p className="text-xs text-slate-500">📞 {bed.contactNumber}</p>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-4">
                    {bed.status === 'occupied' && (
                      <div className="flex gap-2">
                        <button 
                          onClick={() => navigate(`/patient/${bed.patientId}`)}
                          className="flex-1 text-xs bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                        >
                          View Patient
                        </button>
                        <button 
                          onClick={() => handleDischarge(bed.id)}
                          className="flex-1 text-xs bg-rose-600 text-white px-3 py-2 rounded-lg hover:bg-rose-700 transition font-medium"
                        >
                          Discharge
                        </button>
                      </div>
                    )}
                    
                    {bed.status === 'available' && (
                      <button 
                        onClick={() => handleAssignClick(bed)}
                        className="w-full text-xs bg-green-600 text-white px-3 py-2.5 rounded-lg hover:bg-green-700 transition font-semibold flex items-center justify-center gap-1"
                      >
                        <UserPlus size={14} />
                        Assign Patient
                      </button>
                    )}
                    
                    {bed.status === 'maintenance' && (
                      <div className="bg-amber-50 text-center py-2 rounded-lg border border-amber-100">
                        <p className="text-xs font-semibold text-amber-700">🔧 Under Maintenance</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Assign Patient Modal (for specific bed) */}
      {isAssignModalOpen && selectedBed && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full animate-fade-in border border-slate-100">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <UserPlus size={20} className="text-green-600" />
                  Assign Patient
                </h2>
                <p className="text-sm text-slate-500 mt-1">Bed {selectedBed.bedNumber} - {selectedBed.ward}</p>
              </div>
              <button 
                onClick={() => setIsAssignModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Patient ID / Matric Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="patientId"
                  value={patientForm.patientId}
                  onChange={handleInputChange}
                  placeholder="e.g., STU-001 or UG/21/CSC/1001"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-900 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Patient Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="patientName"
                  value={patientForm.patientName}
                  onChange={handleInputChange}
                  placeholder="Surname, First name"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-900 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Contact Number
                </label>
                <input
                  type="tel"
                  name="contactNumber"
                  value={patientForm.contactNumber}
                  onChange={handleInputChange}
                  placeholder="+234 XXX XXX XXXX"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Diagnosis / Condition
                </label>
                <input
                  type="text"
                  name="diagnosis"
                  value={patientForm.diagnosis}
                  onChange={handleInputChange}
                  placeholder="e.g., Malaria, Hypertension, Fracture"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Admission Date
                </label>
                <input
                  type="date"
                  name="admissionDate"
                  value={patientForm.admissionDate}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-900 text-sm"
                />
              </div>
              
              <div className="bg-blue-50 p-3 rounded-lg text-xs text-blue-700">
                ℹ️ Patient will also be added to Medical History records automatically.
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t border-slate-100">
              <button
                onClick={() => setIsAssignModalOpen(false)}
                className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignPatient}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-semibold flex items-center justify-center gap-2"
              >
                <Save size={16} />
                Assign & Add to History
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Patient Modal */}
      {isEditModalOpen && editingBed && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full animate-fade-in border border-slate-100">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <Edit size={20} className="text-blue-600" />
                  Edit Patient Information
                </h2>
                <p className="text-sm text-slate-500 mt-1">Bed {editingBed.bedNumber} - {editingBed.ward}</p>
              </div>
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Patient ID
                </label>
                <input
                  type="text"
                  name="patientId"
                  value={patientForm.patientId}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-900 text-sm bg-slate-50"
                  disabled
                />
                <p className="text-xs text-slate-400 mt-1">Patient ID cannot be changed</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Patient Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="patientName"
                  value={patientForm.patientName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-900 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Contact Number
                </label>
                <input
                  type="tel"
                  name="contactNumber"
                  value={patientForm.contactNumber}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Diagnosis / Condition
                </label>
                <input
                  type="text"
                  name="diagnosis"
                  value={patientForm.diagnosis}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Admission Date
                </label>
                <input
                  type="date"
                  name="admissionDate"
                  value={patientForm.admissionDate}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-900 text-sm"
                />
              </div>
              
              <div className="bg-amber-50 p-3 rounded-lg text-xs text-amber-700">
                ℹ️ Changes will also be synced to Medical History records.
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t border-slate-100">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleEditPatient}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-semibold flex items-center justify-center gap-2"
              >
                <Save size={16} />
                Save & Sync to History
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ward Assign Modal - Add Patient to Ward */}
      {isWardAssignModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full animate-fade-in border border-slate-100">
            <div className="flex justify-between items-center p-6 border-b border-slate-100">
              <div>
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <UserPlus size={20} className="text-green-600" />
                  Add Patient to {selectedWardForAssign}
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Available beds: {getAvailableBedsInWard(selectedWardForAssign).length}
                </p>
              </div>
              <button 
                onClick={() => setIsWardAssignModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-blue-50 p-3 rounded-lg text-xs text-blue-700">
                ℹ️ Patient will be assigned to the first available bed in {selectedWardForAssign} ward and added to Medical History.
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Patient ID / Matric Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="patientId"
                  value={patientForm.patientId}
                  onChange={handleInputChange}
                  placeholder="e.g., STU-001 or UG/21/CSC/1001"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-900 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Patient Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  name="patientName"
                  value={patientForm.patientName}
                  onChange={handleInputChange}
                  placeholder="Surname, First name"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-900 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Contact Number
                </label>
                <input
                  type="tel"
                  name="contactNumber"
                  value={patientForm.contactNumber}
                  onChange={handleInputChange}
                  placeholder="+234 XXX XXX XXXX"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Diagnosis / Condition
                </label>
                <input
                  type="text"
                  name="diagnosis"
                  value={patientForm.diagnosis}
                  onChange={handleInputChange}
                  placeholder="e.g., Malaria, Hypertension, Fracture"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-900 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Admission Date
                </label>
                <input
                  type="date"
                  name="admissionDate"
                  value={patientForm.admissionDate}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-blue-900 text-sm"
                />
              </div>
            </div>

            <div className="flex gap-3 p-6 border-t border-slate-100">
              <button
                onClick={() => setIsWardAssignModalOpen(false)}
                className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 transition text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleAssignToWard}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-semibold flex items-center justify-center gap-2"
              >
                <UserPlus size={16} />
                Assign & Add to History
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: scale(0.96); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in { animation: fade-in 0.15s ease-out forwards; }
      `}</style>
    </div>
  );
}