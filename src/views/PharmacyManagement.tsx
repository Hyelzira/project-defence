import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus,  ArrowLeft, Search, Filter, Package,   AlertTriangle,   Calendar,   DollarSign,  Edit,  X,  TrendingDown,  Clock
} from 'lucide-react';

interface Drug {
  id: number;
  name: string;
  category: string;
  stock: number;
  unit: string;
  price: number;
  expiryDate: string;
  reorderLevel: number;
  manufacturer: string;
}

export function PharmacyManagement() {
  const [drugs, setDrugs] = useState<Drug[]>([
    { id: 1, name: 'Paracetamol 500mg', category: 'Analgesic', stock: 450, unit: 'tablets', price: 500, expiryDate: '2025-12-31', reorderLevel: 100, manufacturer: 'GSK' },
    { id: 2, name: 'Amoxicillin 250mg', category: 'Antibiotic', stock: 120, unit: 'capsules', price: 15, expiryDate: '2025-06-30', reorderLevel: 50, manufacturer: 'Pfizer' },
    { id: 3, name: 'Artemether/Lumefantrine', category: 'Antimalarial', stock: 190, unit: 'tablets', price: 2500, expiryDate: '2028-05-01', reorderLevel: 200, manufacturer: 'Cipla' },
    { id: 4, name: 'Vitamin C 100mg', category: 'Vitamin', stock: 300, unit: 'tablets', price: 5, expiryDate: '2028-10-31', reorderLevel: 50, manufacturer: 'Bayer' },
    { id: 5, name: 'ORS Sachet', category: 'Rehydration', stock: 280, unit: 'sachets', price: 200, expiryDate: '2028-03-31', reorderLevel: 40, manufacturer: 'Novartis' },
    { id: 6, name: 'Ibuprofen 400mg', category: 'Anti-inflammatory', stock: 200, unit: 'tablets', price: 12, expiryDate: '2025-08-31', reorderLevel: 60, manufacturer: 'GSK' },
    { id: 7, name: 'Fluoxetine 20mg', category: 'Antidepressants', stock: 150, unit: 'tablets', price: 3000, expiryDate: '2028-11-30', reorderLevel: 50, manufacturer: 'Emzor' },
    { id: 8, name: 'Gabapentin 300mg', category: 'Anticonvulsants', stock: 200, unit: 'tablets', price: 1500, expiryDate: '2028-08-31', reorderLevel: 60, manufacturer: 'Pfizer' },
    { id: 9, name: 'Amlodipine 5mg', category: 'Antihypertensives', stock: 180, unit: 'tablets', price: 20, expiryDate: '2028-06-30', reorderLevel: 50, manufacturer: 'Pfizer' },
    { id: 10, name: 'Warfarin 5mg', category: 'Anticoagulants', stock: 100, unit: 'tablets', price: 4000, expiryDate: '2028-09-30', reorderLevel: 30, manufacturer: 'Bayer' },
    { id: 11, name: 'Oseltamivir 75mg', category: 'Antivirals', stock: 150, unit: 'tablets', price: 800, expiryDate: '2028-12-31', reorderLevel: 50, manufacturer: 'Roche' },
    { id: 12, name: 'ORS Sachet', category: 'Rehydration', stock: 280, unit: 'sachets', price: 100, expiryDate: '2028-03-31', reorderLevel: 400, manufacturer: 'Roche' },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingDrug, setEditingDrug] = useState<Drug | null>(null);
  const [newDrug, setNewDrug] = useState<Partial<Drug>>({});

  const categories = ['All', 'Analgesic','Antivirals', 'Antibiotic', 'Antimalarial', 'Anticonvulsants', 'Antidepressants', 'Antipyretics', 'Vitamin', 'Anti-inflammatory','Antihypertensives' , 'Anticoagulants','Rehydration', 'Lubricants', 'Birth Control'];

  const filteredDrugs = drugs.filter(drug => 
    (selectedCategory === 'All' || drug.category === selectedCategory) &&
    (drug.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
     drug.manufacturer.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const lowStockDrugs = drugs.filter(drug => drug.stock <= drug.reorderLevel);
  
  const expiringSoon = drugs.filter(drug => {
    const expiry = new Date(drug.expiryDate);
    const today = new Date();
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 3600 * 24));
    return daysUntilExpiry <= 90 && daysUntilExpiry > 0;
  });

  const totalValue = drugs.reduce((sum, drug) => sum + (drug.stock * drug.price), 0);

  const getStockPercentage = (stock: number, reorderLevel: number) => {
    const max = reorderLevel * 3;
    const percentage = (stock / max) * 100;
    return Math.min(percentage, 100);
  };

  const getExpiryStatus = (expiryDate: string) => {
    const expiry = new Date(expiryDate);
    const today = new Date();
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 3600 * 24));
    
    if (daysUntilExpiry < 0) return { text: 'Expired', color: 'text-rose-400 bg-rose-500/10' };
    if (daysUntilExpiry <= 30) return { text: 'Expiring Soon', color: 'text-amber-400 bg-amber-500/10' };
    if (daysUntilExpiry <= 90) return { text: 'Valid', color: 'text-emerald-400 bg-emerald-500/10' };
    return { text: 'Long Term', color: 'text-cyan-400 bg-cyan-500/10' };
  };

  const handleAddDrug = () => {
    if (newDrug.name && newDrug.stock && newDrug.price) {
      const drug: Drug = {
        id: drugs.length + 1,
        name: newDrug.name,
        category: newDrug.category || 'Other',
        stock: newDrug.stock,
        unit: newDrug.unit || 'units',
        price: newDrug.price,
        expiryDate: newDrug.expiryDate || '2025-12-31',
        reorderLevel: newDrug.reorderLevel || 50,
        manufacturer: newDrug.manufacturer || 'Unknown',
      };
      setDrugs([...drugs, drug]);
      setNewDrug({});
      setShowAddForm(false);
    }
  };

  const handleEditDrug = () => {
    if (editingDrug) {
      setDrugs(drugs.map(drug => drug.id === editingDrug.id ? editingDrug : drug));
      setEditingDrug(null);
    }
  };

  // Stats cards data
  const statsCards = [
    { 
      title: 'Total Drugs', 
      value: drugs.length, 
      icon: Package, 
      color: 'from-cyan-500 to-cyan-600',
      bgGlow: 'rgba(6, 182, 212, 0.1)'
    },
    { 
      title: 'Low Stock Items', 
      value: lowStockDrugs.length, 
      icon: AlertTriangle, 
      color: 'from-amber-500 to-amber-600',
      bgGlow: 'rgba(245, 158, 11, 0.1)'
    },
    { 
      title: 'Expiring Soon (90d)', 
      value: expiringSoon.length, 
      icon: Calendar, 
      color: 'from-rose-500 to-rose-600',
      bgGlow: 'rgba(239, 68, 68, 0.1)'
    },
    { 
      title: 'Inventory Value', 
      value: `₦${totalValue.toLocaleString()}`, 
      icon: DollarSign, 
      color: 'from-emerald-500 to-emerald-600',
      bgGlow: 'rgba(16, 185, 129, 0.1)'
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="max-w-[1600px] mx-auto p-4 md:p-6 space-y-6">
        
        {/* Header - Professional Dark Theme */}
        <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl border border-slate-800 p-6 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                Pharmacy Management
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Manage drug inventory, track stock levels, and monitor expiry dates
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-500 hover:to-cyan-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 shadow-lg shadow-cyan-600/20"
              >
                <Plus size={18} />
                Add New Drug
              </button>
              <Link 
                to="/" 
                className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 border border-slate-700"
              >
                <ArrowLeft size={18} />
                Back
              </Link>
            </div>
          </div>
        </div>

        {/* Statistics Cards - Animated */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statsCards.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div 
                key={idx}
                className="relative group overflow-hidden bg-slate-900/60 backdrop-blur-sm rounded-xl border border-slate-800 p-4 hover:border-slate-700 transition-all duration-300 hover:scale-[1.02]"
                style={{ boxShadow: `0 0 20px ${stat.bgGlow}` }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                <div className="relative flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-400 font-medium">{stat.title}</p>
                    <p className="text-2xl md:text-3xl font-bold text-white mt-1 tracking-tight">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} bg-opacity-10`}>
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                </div>
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-current to-transparent opacity-0 group-hover:opacity-30 transition-opacity duration-300" />
              </div>
            );
          })}
        </div>

        {/* Search and Filter Bar */}
        <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-slate-800 p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search by drug name or manufacturer..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-slate-200 placeholder:text-slate-500 transition-all"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="pl-10 pr-8 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-slate-200 appearance-none cursor-pointer"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Low Stock Alert Banner */}
        {lowStockDrugs.length > 0 && (
          <div className="bg-gradient-to-r from-amber-950/40 to-amber-900/20 border border-amber-500/30 rounded-2xl p-4 backdrop-blur-sm">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <h3 className="font-semibold text-amber-400 mb-2"> Low Stock Alert</h3>
                <div className="flex flex-wrap gap-2">
                  {lowStockDrugs.map(drug => (
                    <span key={drug.id} className="bg-amber-500/10 text-amber-300 px-3 py-1.5 rounded-xl text-sm font-mono">
                      {drug.name}: <span className="font-bold">{drug.stock}</span> {drug.unit} left
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Drugs Table - Responsive with horizontal scroll on mobile */}
        <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl border border-slate-800 overflow-hidden">
          {/* Desktop Table View - Horizontal scroll on small screens */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
              <thead>
                <tr className="bg-slate-800/50 border-b border-slate-800">
                  <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Drug Name</th>
                  <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Category</th>
                  <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Stock</th>
                  <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Price</th>
                  <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Expiry Date</th>
                  <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                  <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredDrugs.map(drug => {
                  const expiryStatus = getExpiryStatus(drug.expiryDate);
                  const stockPercentage = getStockPercentage(drug.stock, drug.reorderLevel);
                  const isLowStock = drug.stock <= drug.reorderLevel;
                  
                  return (
                    <tr key={drug.id} className="hover:bg-slate-800/30 transition-colors duration-200 group">
                      <td className="p-4">
                        <div className="font-semibold text-slate-200">{drug.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{drug.manufacturer}</div>
                      </td>
                      <td className="p-4">
                        <span className="text-sm text-slate-300">{drug.category}</span>
                      </td>
                      <td className="p-4">
                        <div className="space-y-1.5 min-w-[120px]">
                          <div className="flex items-center justify-between text-xs">
                            <span className={`font-mono font-semibold ${isLowStock ? 'text-amber-400' : 'text-emerald-400'}`}>
                              {drug.stock} {drug.unit}
                            </span>
                            {isLowStock && <TrendingDown size={12} className="text-amber-400" />}
                          </div>
                          <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${isLowStock ? 'bg-gradient-to-r from-amber-500 to-amber-600' : 'bg-gradient-to-r from-emerald-500 to-cyan-500'}`}
                              style={{ width: `${stockPercentage}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-sm font-mono text-slate-300">₦{drug.price.toLocaleString()}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Clock size={12} className="text-slate-500" />
                          <span className="text-sm font-mono text-slate-300">{drug.expiryDate}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${expiryStatus.color}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${expiryStatus.text === 'Expired' ? 'bg-rose-400' : expiryStatus.text === 'Expiring Soon' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                          {isLowStock ? 'Low Stock' : expiryStatus.text}
                        </span>
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => setEditingDrug(drug)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-cyan-600/20 text-slate-300 hover:text-cyan-400 rounded-lg text-sm font-medium transition-all duration-200 border border-slate-700 hover:border-cyan-500/50"
                        >
                          <Edit size={14} />
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          {filteredDrugs.length === 0 && (
            <div className="text-center py-16">
              <Package className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">No drugs found matching your criteria</p>
            </div>
          )}
        </div>

        {/* Edit Drug Modal */}
        {editingDrug && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 rounded-2xl border border-slate-700 max-w-lg w-full shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between p-6 border-b border-slate-800">
                <h2 className="text-xl font-bold text-white">Edit Drug</h2>
                <button
                  onClick={() => setEditingDrug(null)}
                  className="p-1 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X size={20} className="text-slate-400" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Drug Name</label>
                  <input
                    type="text"
                    value={editingDrug.name}
                    onChange={(e) => setEditingDrug({...editingDrug, name: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Stock</label>
                    <input
                      type="number"
                      value={editingDrug.stock}
                      onChange={(e) => setEditingDrug({...editingDrug, stock: parseInt(e.target.value)})}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Price (₦)</label>
                    <input
                      type="number"
                      value={editingDrug.price}
                      onChange={(e) => setEditingDrug({...editingDrug, price: parseInt(e.target.value)})}
                      className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Expiry Date</label>
                  <input
                    type="date"
                    value={editingDrug.expiryDate}
                    onChange={(e) => setEditingDrug({...editingDrug, expiryDate: e.target.value})}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Reorder Level</label>
                  <input
                    type="number"
                    value={editingDrug.reorderLevel}
                    onChange={(e) => setEditingDrug({...editingDrug, reorderLevel: parseInt(e.target.value)})}
                    className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200"
                  />
                </div>
              </div>
              <div className="flex gap-3 p-6 border-t border-slate-800">
                <button
                  onClick={handleEditDrug}
                  className="flex-1 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-500 hover:to-cyan-600 text-white py-2.5 rounded-xl font-semibold transition-all"
                >
                  Save Changes
                </button>
                <button
                  onClick={() => setEditingDrug(null)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 rounded-xl font-semibold transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add Drug Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
            <div className="bg-slate-900 rounded-2xl border border-slate-700 max-w-lg w-full max-h-[85vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between p-6 border-b border-slate-800 sticky top-0 bg-slate-900">
                <h2 className="text-xl font-bold text-white">Add New Drug</h2>
                <button
                  onClick={() => setShowAddForm(false)}
                  className="p-1 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X size={20} className="text-slate-400" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <input
                  type="text"
                  placeholder="Drug Name"
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200 placeholder:text-slate-500"
                  onChange={e => setNewDrug({...newDrug, name: e.target.value})}
                />
                <select
                  className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200"
                  onChange={e => setNewDrug({...newDrug, category: e.target.value})}
                >
                  <option value="">Select Category</option>
                  {categories.filter(c => c !== 'All').map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="number"
                    placeholder="Stock Quantity"
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200 placeholder:text-slate-500"
                    onChange={e => setNewDrug({...newDrug, stock: parseInt(e.target.value)})}
                  />
                  <input
                    type="text"
                    placeholder="Unit (tablets, etc)"
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200 placeholder:text-slate-500"
                    onChange={e => setNewDrug({...newDrug, unit: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="number"
                    placeholder="Price (₦)"
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200 placeholder:text-slate-500"
                    onChange={e => setNewDrug({...newDrug, price: parseInt(e.target.value)})}
                  />
                  <input
                    type="date"
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200"
                    onChange={e => setNewDrug({...newDrug, expiryDate: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input
                    type="number"
                    placeholder="Reorder Level"
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200 placeholder:text-slate-500"
                    onChange={e => setNewDrug({...newDrug, reorderLevel: parseInt(e.target.value)})}
                  />
                  <input
                    type="text"
                    placeholder="Manufacturer"
                    className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-lg focus:outline-none focus:border-cyan-500 text-slate-200 placeholder:text-slate-500"
                    onChange={e => setNewDrug({...newDrug, manufacturer: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex gap-3 p-6 border-t border-slate-800 sticky bottom-0 bg-slate-900">
                <button
                  onClick={handleAddDrug}
                  className="flex-1 bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-500 hover:to-cyan-600 text-white py-2.5 rounded-xl font-semibold transition-all"
                >
                  Add Drug
                </button>
                <button
                  onClick={() => setShowAddForm(false)}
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