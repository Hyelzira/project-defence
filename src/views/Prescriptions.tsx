import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  ArrowLeft, 
  Eye, 
  X, 
  CheckCircle, 
  Package, 
  Activity,
  Clock,
  User,
  Stethoscope,
  Calendar,
  Pill,
  Trash2,
  MinusCircle
} from 'lucide-react';

interface Drug {
  name: string;
  dosage: string;
  duration: string;
}

interface Prescription {
  id: number;
  patientId: string;
  patientName: string;
  doctor: string;
  date: string;
  drugs: Drug[];
  status: 'active' | 'dispensed' | 'expired' | 'pending';
}

interface PendingItem {
  id: string;
  patient: string;
  drug: string;
  details: string;
  prescriptionId?: number;
  status: 'pending' | 'dispensed' | 'unavailable';
}

export function Prescriptions() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([
    {
      id: 1, patientId: 'STU-001', patientName: 'John Doe', doctor: 'Dr. Smith',
      date: '2024-01-10', status: 'active',
      drugs: [{ name: 'Paracetamol 500mg', dosage: '2x daily', duration: '5 days' }]
    },
    {
      id: 2, patientId: 'STU-002', patientName: 'Jane Smith', doctor: 'Dr. Johnson',
      date: '2024-01-12', status: 'dispensed',
      drugs: [{ name: 'Amoxicillin 250mg', dosage: '3x daily', duration: '7 days' }]
    },
  ]);

  const [pendingItems, setPendingItems] = useState<PendingItem[]>([
    { id: 'P-101', patient: 'Alice Williams', drug: 'Ibuprofen 400mg', details: '1x daily after food', status: 'pending' },
    { id: 'P-102', patient: 'Michael Chang', drug: 'Metformin 500mg', details: '2x daily with meals', status: 'pending' },
    { id: 'P-103', patient: 'Sarah Connor', drug: 'Lisinopril 10mg', details: '1x daily in the morning', status: 'pending' },
    { id: 'P-104', patient: 'David Miller', drug: 'Atorvastatin 20mg', details: '1x daily at bedtime', status: 'pending' },
  ]);

  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);
  const [showPendingModal, setShowPendingModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPrescription, setNewPrescription] = useState<Partial<Prescription>>({
    drugs: [{ name: '', dosage: '', duration: '' }]
  });

  const stats = {
    active: prescriptions.filter(p => p.status === 'active').length,
    dispensed: prescriptions.filter(p => p.status === 'dispensed').length,
    pending: pendingItems.filter(p => p.status === 'pending').length,
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'active': return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      case 'dispensed': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'expired': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'pending': return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      default: return 'bg-slate-500/10 text-slate-400';
    }
  };

  const handleAddDrugField = () => {
    setNewPrescription({
      ...newPrescription,
      drugs: [...(newPrescription.drugs || []), { name: '', dosage: '', duration: '' }]
    });
  };

  const handleDrugChange = (index: number, field: keyof Drug, value: string) => {
    const updatedDrugs = [...(newPrescription.drugs || [])];
    updatedDrugs[index] = { ...updatedDrugs[index], [field]: value };
    setNewPrescription({ ...newPrescription, drugs: updatedDrugs });
  };

  const handleAddPrescription = () => {
    if (newPrescription.patientName && newPrescription.doctor && newPrescription.drugs?.length) {
      const prescription: Prescription = {
        id: prescriptions.length + 1,
        patientId: newPrescription.patientId || `STU-${Math.floor(Math.random() * 1000)}`,
        patientName: newPrescription.patientName,
        doctor: newPrescription.doctor,
        date: new Date().toISOString().split('T')[0],
        drugs: newPrescription.drugs.filter(d => d.name),
        status: 'active'
      };
      setPrescriptions([...prescriptions, prescription]);
      
      // Also add to pending items
      prescription.drugs.forEach(drug => {
        setPendingItems([...pendingItems, {
          id: `P-${Math.floor(Math.random() * 1000)}`,
          patient: prescription.patientName,
          drug: drug.name,
          details: `${drug.dosage} | ${drug.duration}`,
          prescriptionId: prescription.id,
          status: 'pending'
        }]);
      });
      
      setNewPrescription({ drugs: [{ name: '', dosage: '', duration: '' }] });
      setShowAddModal(false);
    }
  };

  const handlePendingAction = (itemId: string, action: 'dispensed' | 'unavailable') => {
    setPendingItems(pendingItems.map(item => 
      item.id === itemId ? { ...item, status: action } : item
    ));
    
    // Update prescription status if linked
    const item = pendingItems.find(i => i.id === itemId);
    if (item?.prescriptionId) {
      setPrescriptions(prescriptions.map(pres => 
        pres.id === item.prescriptionId 
          ? { ...pres, status: action === 'dispensed' ? 'dispensed' : 'expired' }
          : pres
      ));
    }
  };

  const statsCards = [
    { title: 'Active Prescriptions', value: stats.active, icon: Activity, color: 'from-cyan-500 to-cyan-600' },
    { title: 'Dispensed', value: stats.dispensed, icon: CheckCircle, color: 'from-emerald-500 to-emerald-600' },
    { title: 'Pending Pickup', value: stats.pending, icon: Clock, color: 'from-amber-500 to-amber-600', clickable: true },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="max-w-[1600px] mx-auto p-4 md:p-6 space-y-6">
        
        {/* Header */}
        <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl border border-slate-800 p-6 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Prescriptions
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Manage patient prescriptions and medication dispensing
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-500 hover:to-cyan-600 text-white px-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 shadow-lg shadow-cyan-600/20"
              >
                <Plus size={16} />
                New Prescription
              </button>
              <Link 
                to="/" 
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-300 border border-slate-700"
              >
                <ArrowLeft size={16} />
                Back
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {statsCards.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div
                key={idx}
                onClick={() => stat.clickable && setShowPendingModal(true)}
                className={`relative group overflow-hidden bg-slate-900/60 backdrop-blur-sm rounded-xl border border-slate-800 p-4 transition-all duration-300 hover:scale-[1.02] ${stat.clickable ? 'cursor-pointer' : ''}`}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400 font-medium">{stat.title}</p>
                    <p className="text-2xl md:text-2xl font-bold text-white mt-1 tracking-tight">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`p-2 rounded-lg bg-gradient-to-br ${stat.color} bg-opacity-10`}>
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                </div>
                {stat.clickable && (
                  <div className="absolute bottom-3 right-4 text-[10px] text-amber-400/60 group-hover:text-amber-400 transition-colors">
                    Click to view →
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Prescriptions Table */}
        <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
              <thead>
                <tr className="bg-slate-800/50 border-b border-slate-800">
                  <th className="p-2 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Patient</th>
                  <th className="p-2 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Doctor</th>
                  <th className="p-2 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Date</th>
                  <th className="p-2 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="p-2 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {prescriptions.map(pres => (
                  <tr key={pres.id} className="hover:bg-slate-800/30 transition-colors duration-200 group">
                    <td className="p-2">
                      <div className="font-semibold text-slate-200">{pres.patientName}</div>
                      <div className="text-xs text-slate-500 mt-0.3">{pres.patientId}</div>
                    </td>
                    <td className="p-2">
                      <div className="flex items-center gap-2">
                        <Stethoscope size={12} className="text-slate-500" />
                        <span className="text-slate-300">{pres.doctor}</span>
                      </div>
                    </td>
                    <td className="p-2">
                      <div className="flex items-center gap-2">
                        <Calendar size={12} className="text-slate-500" />
                        <span className="text-slate-300 font-mono text-sm">{pres.date}</span>
                      </div>
                    </td>
                    <td className="p-2">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(pres.status)}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          pres.status === 'active' ? 'bg-cyan-400' :
                          pres.status === 'dispensed' ? 'bg-emerald-400' :
                          'bg-rose-400'
                        }`} />
                        {pres.status.charAt(0).toUpperCase() + pres.status.slice(1)}
                      </span>
                    </td>
                    <td className="p-2">
                      <button
                        onClick={() => setSelectedPrescription(pres)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-cyan-600/20 text-slate-300 hover:text-cyan-400 rounded-lg text-sm font-medium transition-all duration-200 border border-slate-700 hover:border-cyan-500/50"
                      >
                        <Eye size={12} />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {prescriptions.length === 0 && (
            <div className="text-center py-14">
              <Package className="w-10 h-10 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">No prescriptions found</p>
            </div>
          )}
        </div>

        {/* View Details Modal */}
        {selectedPrescription && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 rounded-2xl border border-slate-700 max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between p-6 border-b border-slate-800 sticky top-0 bg-slate-900">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Pill size={16} className="text-cyan-400" />
                  Prescription Details
                </h2>
                <button
                  onClick={() => setSelectedPrescription(null)}
                  className="p-1 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X size={16} className="text-slate-400" />
                </button>
              </div>
              <div className="p-4 space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start gap-2 p-2 bg-slate-800/50 rounded-xl">
                    <User size={16} className="text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-400">Patient</p>
                      <p className="text-slate-200 font-medium">{selectedPrescription.patientName}</p>
                      <p className="text-xs text-slate-500">{selectedPrescription.patientId}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 p-2 bg-slate-800/50 rounded-xl">
                    <Stethoscope size={16} className="text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-400">Doctor</p>
                      <p className="text-slate-200 font-medium">{selectedPrescription.doctor}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2 p-2 bg-slate-800/50 rounded-xl">
                    <Calendar size={16} className="text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-400">Date</p>
                      <p className="text-slate-200 font-medium">{selectedPrescription.date}</p>
                    </div>
                  </div>
                  <div className="p-3 bg-slate-800/50 rounded-xl">
                    <p className="text-xs text-slate-400 mb-2">Medications</p>
                    <div className="space-y-2">
                      {selectedPrescription.drugs.map((drug, i) => (
                        <div key={i} className="bg-slate-900/50 rounded-lg p-3">
                          <p className="font-semibold text-cyan-400 text-sm">💊 {drug.name}</p>
                          <div className="flex flex-wrap gap-3 mt-1 text-xs text-slate-400">
                            <span>Dosage: {drug.dosage}</span>
                            <span>Duration: {drug.duration}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 p-6 border-t border-slate-800">
                <button
                  onClick={() => {
                    setPrescriptions(prescriptions.map(p => 
                      p.id === selectedPrescription.id ? { ...p, status: 'dispensed' } : p
                    ));
                    setSelectedPrescription(null);
                  }}
                  className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white py-2.5 rounded-xl font-semibold transition-all"
                >
                  Mark as Dispensed
                </button>
                <button
                  onClick={() => setSelectedPrescription(null)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl font-semibold transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Pending Pickups Modal */}
        {showPendingModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 rounded-2xl border border-slate-700 max-w-md w-full max-h-[85vh] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-gradient-to-r from-amber-900/20 to-slate-900">
                <div className="flex items-center gap-2">
                  <Clock size={20} className="text-amber-400" />
                  <h2 className="text-lg font-bold text-white">Pending Pickups Queue</h2>
                </div>
                <button
                  onClick={() => setShowPendingModal(false)}
                  className="p-1 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X size={20} className="text-slate-400" />
                </button>
              </div>
              
              <div className="p-4 max-h-[400px] overflow-y-auto space-y-3">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Awaiting Collection ({pendingItems.filter(p => p.status === 'pending').length} items)
                </p>
                
                {pendingItems.filter(p => p.status === 'pending').map((item) => (
                  <div key={item.id} className="p-3 bg-slate-800/50 rounded-xl border border-slate-700 hover:border-amber-500/30 transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-semibold text-sm text-slate-200">{item.patient}</h4>
                      <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-2 py-0.5 rounded">
                        {item.id}
                      </span>
                    </div>
                    <p className="text-xs text-amber-400 font-medium bg-amber-500/10 inline-block px-2 py-0.5 rounded">
                      💊 {item.drug}
                    </p>
                    <p className="text-xs text-slate-400 mt-2">{item.details}</p>
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => handlePendingAction(item.id, 'dispensed')}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white px-2 py-1.5 rounded-lg text-xs font-medium transition-all"
                      >
                        <CheckCircle size={12} />
                        Dispensed
                      </button>
                      <button
                        onClick={() => handlePendingAction(item.id, 'unavailable')}
                        className="flex-1 flex items-center justify-center gap-1.5 bg-rose-600/20 hover:bg-rose-600 text-rose-400 hover:text-white px-2 py-1.5 rounded-lg text-xs font-medium transition-all"
                      >
                        <MinusCircle size={12} />
                        Not Available
                      </button>
                    </div>
                  </div>
                ))}
                
                {pendingItems.filter(p => p.status === 'pending').length === 0 && (
                  <div className="text-center py-8">
                    <CheckCircle className="w-12 h-12 text-emerald-500/50 mx-auto mb-2" />
                    <p className="text-slate-400">All caught up! No pending pickups.</p>
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-slate-800 bg-slate-900">
                <button 
                  onClick={() => setShowPendingModal(false)}
                  className="w-full px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-sm font-medium transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Prescription Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 rounded-2xl border border-slate-700 max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between p-6 border-b border-slate-800 sticky top-0 bg-slate-900">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Plus size={18} className="text-cyan-400" />
                  New Prescription
                </h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="p-1 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X size={18} className="text-slate-400" />
                </button>
              </div>
              
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Patient Name</label>
                  <input
                    type="text"
                    placeholder="Enter patient name"
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200 placeholder:text-slate-500"
                    onChange={e => setNewPrescription({...newPrescription, patientName: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Patient ID (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g., STU-001"
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200 placeholder:text-slate-500"
                    onChange={e => setNewPrescription({...newPrescription, patientId: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Doctor</label>
                  <input
                    type="text"
                    placeholder="Doctor's name"
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200 placeholder:text-slate-500"
                    onChange={e => setNewPrescription({...newPrescription, doctor: e.target.value})}
                  />
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-medium text-slate-300">Medications</label>
                    <button
                      type="button"
                      onClick={handleAddDrugField}
                      className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                    >
                      <Plus size={12} /> Add Another Drug
                    </button>
                  </div>
                  <div className="space-y-3">
                    {(newPrescription.drugs || []).map((drug, index) => (
                      <div key={index} className="p-3 bg-slate-800/50 rounded-lg space-y-2">
                        <input
                          type="text"
                          placeholder="Drug name"
                          value={drug.name}
                          onChange={(e) => handleDrugChange(index, 'name', e.target.value)}
                          className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200 text-sm"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="Dosage (e.g., 2x daily)"
                            value={drug.dosage}
                            onChange={(e) => handleDrugChange(index, 'dosage', e.target.value)}
                            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200 text-sm"
                          />
                          <input
                            type="text"
                            placeholder="Duration (e.g., 5 days)"
                            value={drug.duration}
                            onChange={(e) => handleDrugChange(index, 'duration', e.target.value)}
                            className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200 text-sm"
                          />
                        </div>
                        {(newPrescription.drugs?.length || 0) > 1 && (
                          <button
                            type="button"
                            onClick={() => {
                              const newDrugs = [...(newPrescription.drugs || [])];
                              newDrugs.splice(index, 1);
                              setNewPrescription({...newPrescription, drugs: newDrugs});
                            }}
                            className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 mt-1"
                          >
                            <Trash2 size={10} /> Remove
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3 p-6 border-t border-slate-800 sticky bottom-0 bg-slate-900">
                <button
                  onClick={handleAddPrescription}
                  className="flex-1 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-500 hover:to-cyan-600 text-white py-2.5 rounded-xl font-semibold transition-all"
                >
                  Create Prescription
                </button>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl font-semibold transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}