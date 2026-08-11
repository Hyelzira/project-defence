import { useState } from 'react';
import { Link } from 'react-router-dom';
import {  Phone, Calendar, UserPlus, Edit, Trash2, X, Clock, User, Send, MessageSquare, Eye
} from 'lucide-react';

interface Staff {
  id: number;
  name: string;
  role: string;
  department: string;
  phone: string;
  email: string;
  shift: string;
  status: 'active' | 'off-duty' | 'on-leave';
  joinDate?: string;
  specialization?: string;
  location?: string;
  emergencyContact?: string;
}

export function StaffDirectory() {
  const [staff, setStaff] = useState<Staff[]>([
    { id: 1, name: 'Dr. John Smith', role: 'Senior Physician', department: 'General Medicine', phone: '08012345678', email: 'john.smith@gmail.com', shift: 'Day', status: 'off-duty', joinDate: '2020-01-15', specialization: 'Internal Medicine', location: 'Wing A, Floor 2', emergencyContact: '08098765432' },
    { id: 2, name: 'Dr. Sarah Johnson', role: 'Pediatrician', department: 'Pediatrics', phone: '08023456789', email: 'sarah.johnson@gmail.com', shift: 'Day', status: 'active', joinDate: '2019-06-10', specialization: 'Child Health', location: 'Pediatric Ward', emergencyContact: '08087654321' },
    { id: 3, name: 'Nurse Mary Williams', role: 'Head Nurse', department: 'Nursing', phone: '08034567890', email: 'marywilliams@gmail.com', shift: 'Night', status: 'active', joinDate: '2018-03-20', specialization: 'Critical Care', location: 'ICU', emergencyContact: '08076543210' },
    { id: 4, name: 'Dr. James Brown', role: 'Surgeon', department: 'Surgery', phone: '08045678901', email: 'james1brown@gmail.com', shift: 'Rotating', status: 'active', joinDate: '2021-08-05', specialization: 'Orthopedic Surgery', location: 'Surgical Wing', emergencyContact: '08065432109' },
    { id: 5, name: 'Pharmacist David Lee', role: 'Clinical Pharmacist', department: 'Pharmacy', phone: '08056789012', email: 'davidlee@gmail.com', shift: 'Rotating', status: 'active', joinDate: '2020-11-12', specialization: 'Clinical Pharmacy', location: 'Pharmacy', emergencyContact: '08054321098' },
    { id: 6, name: 'Surgeon Ambruce Emily', role: 'Nuerosurgeon', department: 'Surgery', phone: '08026429018', email: 'ambruceemily21@gmail.com', shift: 'Day', status: 'active', joinDate: '2020-11-12', specialization: 'Neurosurgery', location: 'Surgical Wing', emergencyContact: '08153330011' },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [messageText, setMessageText] = useState('');
  const [newStatus, setNewStatus] = useState<string>('');
  
  const [formData, setFormData] = useState<Partial<Staff>>({
    name: '',
    role: '',
    department: '',
    phone: '',
    email: '',
    shift: 'Day',
    status: 'active',
    joinDate: new Date().toISOString().split('T')[0],
    specialization: '',
    location: '',
    emergencyContact: ''
  });

  const roles = ['all', ...new Set(staff.map(s => s.role))];
  const departments = ['all', ...new Set(staff.map(s => s.department))];
  const shifts = ['Day', 'Night', 'Rotating'];
  const statuses = ['active', 'off-duty', 'on-leave'];

  const filteredStaff = staff.filter(s => 
    (selectedRole === 'all' || s.role === selectedRole) &&
    (selectedDepartment === 'all' || s.department === selectedDepartment) &&
    s.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'active': return 'bg-green-50 text-green-700 border-green-200';
      case 'off-duty': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'on-leave': return 'bg-red-50 text-red-700 border-red-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const handleAddStaff = () => {
    if (!formData.name || !formData.role || !formData.email) {
      alert('Please fill in all required fields');
      return;
    }
    
    const newStaff: Staff = {
      id: staff.length + 1,
      name: formData.name,
      role: formData.role,
      department: formData.department || 'General',
      phone: formData.phone || '',
      email: formData.email,
      shift: formData.shift || 'Day',
      status: 'active',
      joinDate: formData.joinDate,
      specialization: formData.specialization,
      location: formData.location,
      emergencyContact: formData.emergencyContact
    };
    
    setStaff([...staff, newStaff]);
    setShowAddModal(false);
    setFormData({
      name: '',
      role: '',
      department: '',
      phone: '',
      email: '',
      shift: 'Day',
      status: 'active',
      joinDate: new Date().toISOString().split('T')[0],
      specialization: '',
      location: '',
      emergencyContact: ''
    });
    alert('Staff member added successfully');
  };

  const handleEditStaff = () => {
    if (!selectedStaff || !formData.name) return;
    
    const updatedStaff = staff.map(s => 
      s.id === selectedStaff.id 
        ? { ...s, ...formData }
        : s
    );
    setStaff(updatedStaff);
    setShowEditModal(false);
    setSelectedStaff(null);
    alert('Staff information updated');
  };

  const handleDeleteStaff = () => {
    if (!selectedStaff) return;
    const updatedStaff = staff.filter(s => s.id !== selectedStaff.id);
    setStaff(updatedStaff);
    setShowDeleteConfirm(false);
    setSelectedStaff(null);
    alert(`${selectedStaff.name} has been removed from the directory`);
  };

  const handleUpdateStatus = () => {
    if (!selectedStaff || !newStatus) return;
    const updatedStaff = staff.map(s => 
      s.id === selectedStaff.id 
        ? { ...s, status: newStatus as Staff['status'] }
        : s
    );
    setStaff(updatedStaff);
    setShowStatusModal(false);
    setSelectedStaff(null);
    alert(`Status updated to ${newStatus} for ${selectedStaff.name}`);
  };

  const handleSendMessage = () => {
    if (!selectedStaff || !messageText) return;
    alert(`Message sent to ${selectedStaff.name}\n\n"${messageText}"`);
    setShowMessageModal(false);
    setMessageText('');
    setSelectedStaff(null);
  };

  const handleContact = (staffMember: Staff, method: 'call' | 'email') => {
    if (method === 'call') {
      window.location.href = `tel:${staffMember.phone}`;
    } else {
      window.location.href = `mailto:${staffMember.email}`;
    }
  };

  const stats = {
    total: staff.length,
    active: staff.filter(s => s.status === 'active').length,
    departments: new Set(staff.map(s => s.department)).size,
    onLeave: staff.filter(s => s.status === 'on-leave').length,
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        
        {/* Header */}
        <div className="flex justify-between items-center bg-white p-5 rounded-lg border border-slate-200">
          <div>
            <h1 className="text-xl font-semibold text-slate-800">Staff Directory</h1>
            <p className="text-sm text-slate-500 mt-0.5">Healthcare team members and schedules</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2"
            >
              <UserPlus size={16} />
              Add Staff
            </button>
            <Link to="/" className="bg-slate-600 hover:bg-slate-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2">
              ← Back
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border border-slate-200">
            <p className="text-sm text-slate-500">Total Staff</p>
            <p className="text-2xl font-semibold text-slate-800">{stats.total}</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-slate-200">
            <p className="text-sm text-slate-500">Active</p>
            <p className="text-2xl font-semibold text-green-600">{stats.active}</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-slate-200">
            <p className="text-sm text-slate-500">Departments</p>
            <p className="text-2xl font-semibold text-slate-800">{stats.departments}</p>
          </div>
          <div className="bg-white p-4 rounded-lg border border-slate-200">
            <p className="text-sm text-slate-500">On Leave</p>
            <p className="text-2xl font-semibold text-red-600">{stats.onLeave}</p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex gap-3 flex-wrap">
            <input
              type="text"
              placeholder="Search by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 text-sm"
            />
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-blue-500 text-sm bg-white"
            >
              {roles.map(role => (
                <option key={role} value={role}>{role === 'all' ? 'All Roles' : role}</option>
              ))}
            </select>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:border-blue-500 text-sm bg-white"
            >
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept === 'all' ? 'All Departments' : dept}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Staff Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredStaff.map(member => (
            <div key={member.id} className="bg-white rounded-lg border border-slate-200 overflow-hidden">
              <div className="p-5">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-semibold text-base">
                      {member.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">{member.name}</h3>
                      <p className="text-sm text-blue-600">{member.role}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(member.status)}`}>
                      {member.status}
                    </span>
                    <button 
                      onClick={() => {
                        setSelectedStaff(member);
                        setNewStatus(member.status);
                        setShowStatusModal(true);
                      }}
                      className="text-xs text-slate-400 hover:text-slate-600"
                    >
                      Update
                    </button>
                  </div>
                </div>
                
                <div className="space-y-1.5 text-sm border-t border-slate-100 pt-3">
                  <p className="text-slate-600"><span className="font-medium">Dept:</span> {member.department}</p>
                  <p className="text-slate-600"><span className="font-medium">Shift:</span> {member.shift}</p>
                  <p className="text-slate-600"><span className="font-medium">Phone:</span> {member.phone}</p>
                  <p className="text-slate-600 text-sm truncate"><span className="font-medium">Email:</span> {member.email}</p>
                </div>
                
                <div className="mt-4 flex gap-2">
                  <button 
                    onClick={() => {
                      setSelectedStaff(member);
                      setShowContactModal(true);
                    }}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-md text-sm font-medium flex items-center justify-center gap-1"
                  >
                    <Phone size={13} />
                    Contact
                  </button>
                  
                  <button 
                    onClick={() => {
                      setSelectedStaff(member);
                      setShowScheduleModal(true);
                    }}
                    className="flex-1 border border-slate-300 hover:bg-slate-50 text-slate-700 px-3 py-1.5 rounded-md text-sm font-medium flex items-center justify-center gap-1"
                  >
                    <Calendar size={13} />
                    Schedule
                  </button>
                  
                  <button 
                    onClick={() => {
                      setSelectedStaff(member);
                      setShowMessageModal(true);
                    }}
                    className="px-2 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-600 rounded-md text-sm"
                    title="Message"
                  >
                    <MessageSquare size={13} />
                  </button>
                  
                  <button 
                    onClick={() => {
                      setSelectedStaff(member);
                      setFormData(member);
                      setShowEditModal(true);
                    }}
                    className="px-2 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-600 rounded-md text-sm"
                    title="Edit"
                  >
                    <Edit size={13} />
                  </button>
                  
                  <button 
                    onClick={() => {
                      setSelectedStaff(member);
                      setShowDeleteConfirm(true);
                    }}
                    className="px-2 py-1.5 border border-slate-300 hover:bg-red-50 hover:text-red-600 text-slate-600 rounded-md text-sm"
                    title="Delete"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
                
                <button 
                  onClick={() => {
                    setSelectedStaff(member);
                    setShowProfileModal(true);
                  }}
                  className="mt-3 w-full text-center text-xs text-blue-600 hover:text-blue-800 font-medium flex items-center justify-center gap-1"
                >
                  <Eye size={11} />
                  View Full Profile
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Staff Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[85vh] overflow-y-auto">
            <div className="bg-slate-800 px-6 py-4 flex justify-between items-center rounded-t-lg">
              <div className="flex items-center gap-2">
                <UserPlus size={18} className="text-white" />
                <h2 className="text-lg font-semibold text-white">Add New Staff Member</h2>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-white hover:text-slate-300">
                <X size={18} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name *</label>
                  <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Role *</label>
                  <input type="text" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                  <input type="text" value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                  <input type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email *</label>
                  <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Shift</label>
                  <select value={formData.shift} onChange={(e) => setFormData({...formData, shift: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white">
                    {shifts.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Specialization</label>
                  <input type="text" value={formData.specialization} onChange={(e) => setFormData({...formData, specialization: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
                </div>
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t border-slate-200">
              <button onClick={() => setShowAddModal(false)} className="flex-1 px-4 py-2 border border-slate-300 rounded-md text-sm">Cancel</button>
              <button onClick={handleAddStaff} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">Add Staff</button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {showEditModal && selectedStaff && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
            <div className="bg-slate-800 px-6 py-4 flex justify-between items-center rounded-t-lg">
              <div className="flex items-center gap-2">
                <Edit size={18} className="text-white" />
                <h2 className="text-lg font-semibold text-white">Edit Staff Member</h2>
              </div>
              <button onClick={() => setShowEditModal(false)} className="text-white hover:text-slate-300"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                  <input type="text" value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                  <input type="text" value={formData.department} onChange={(e) => setFormData({...formData, department: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Phone</label>
                  <input type="tel" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Shift</label>
                  <select value={formData.shift} onChange={(e) => setFormData({...formData, shift: e.target.value})} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm bg-white">
                    {shifts.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t border-slate-200">
              <button onClick={() => setShowEditModal(false)} className="flex-1 px-4 py-2 border border-slate-300 rounded-md text-sm">Cancel</button>
              <button onClick={handleEditStaff} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {/* Contact Modal */}
      {showContactModal && selectedStaff && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="bg-slate-800 px-6 py-4 flex justify-between items-center rounded-t-lg">
              <div className="flex items-center gap-2">
                <Phone size={18} className="text-white" />
                <h2 className="text-lg font-semibold text-white">Contact {selectedStaff.name}</h2>
              </div>
              <button onClick={() => setShowContactModal(false)} className="text-white hover:text-slate-300"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-slate-50 rounded-md p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">Phone</p>
                    <p className="font-medium text-slate-800">{selectedStaff.phone}</p>
                  </div>
                  <button onClick={() => handleContact(selectedStaff, 'call')} className="px-3 py-1.5 bg-green-600 text-white rounded-md text-sm hover:bg-green-700">Call</button>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">Email</p>
                    <p className="font-medium text-slate-800 text-sm">{selectedStaff.email}</p>
                  </div>
                  <button onClick={() => handleContact(selectedStaff, 'email')} className="px-3 py-1.5 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">Email</button>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-slate-200">
              <button onClick={() => setShowContactModal(false)} className="w-full px-4 py-2 border border-slate-300 rounded-md text-sm">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && selectedStaff && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="bg-slate-800 px-6 py-4 flex justify-between items-center rounded-t-lg">
              <div className="flex items-center gap-2">
                <Calendar size={18} className="text-white" />
                <h2 className="text-lg font-semibold text-white">Schedule - {selectedStaff.name}</h2>
              </div>
              <button onClick={() => setShowScheduleModal(false)} className="text-white hover:text-slate-300"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-slate-50 rounded-md p-4">
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Shift:</span> {selectedStaff.shift}</p>
                  <p><span className="font-medium">Department:</span> {selectedStaff.department}</p>
                  <p><span className="font-medium">Role:</span> {selectedStaff.role}</p>
                  <p><span className="font-medium">Join Date:</span> {selectedStaff.joinDate || 'Not specified'}</p>
                  {selectedStaff.location && <p><span className="font-medium">Location:</span> {selectedStaff.location}</p>}
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-slate-200">
              <button onClick={() => setShowScheduleModal(false)} className="w-full px-4 py-2 border border-slate-300 rounded-md text-sm">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Message Modal */}
      {showMessageModal && selectedStaff && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="bg-slate-800 px-6 py-4 flex justify-between items-center rounded-t-lg">
              <div className="flex items-center gap-2">
                <MessageSquare size={18} className="text-white" />
                <h2 className="text-lg font-semibold text-white">Message {selectedStaff.name}</h2>
              </div>
              <button onClick={() => setShowMessageModal(false)} className="text-white hover:text-slate-300"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              <textarea rows={4} placeholder="Type your message..." value={messageText} onChange={(e) => setMessageText(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm resize-none focus:outline-none focus:border-blue-500"></textarea>
            </div>
            <div className="flex gap-3 p-6 border-t border-slate-200">
              <button onClick={() => setShowMessageModal(false)} className="flex-1 px-4 py-2 border border-slate-300 rounded-md text-sm">Cancel</button>
              <button onClick={handleSendMessage} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700 flex items-center justify-center gap-2">
                <Send size={14} />
                Send
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Update Status Modal */}
      {showStatusModal && selectedStaff && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="bg-slate-800 px-6 py-4 flex justify-between items-center rounded-t-lg">
              <div className="flex items-center gap-2">
                <Clock size={18} className="text-white" />
                <h2 className="text-lg font-semibold text-white">Update Status</h2>
              </div>
              <button onClick={() => setShowStatusModal(false)} className="text-white hover:text-slate-300"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm text-slate-600">Current: <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(selectedStaff.status)}`}>{selectedStaff.status}</span></p>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">New Status</label>
                <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-md text-sm">
                  {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 p-6 border-t border-slate-200">
              <button onClick={() => setShowStatusModal(false)} className="flex-1 px-4 py-2 border border-slate-300 rounded-md text-sm">Cancel</button>
              <button onClick={handleUpdateStatus} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700">Update</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && selectedStaff && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="bg-red-600 px-6 py-4 flex justify-between items-center rounded-t-lg">
              <div className="flex items-center gap-2">
                <Trash2 size={18} className="text-white" />
                <h2 className="text-lg font-semibold text-white">Confirm Delete</h2>
              </div>
              <button onClick={() => setShowDeleteConfirm(false)} className="text-white hover:text-red-200"><X size={18} /></button>
            </div>
            <div className="p-6">
              <p className="text-center text-slate-700">Remove <strong>{selectedStaff.name}</strong> from staff directory?</p>
              <p className="text-center text-sm text-slate-500 mt-2">This action cannot be undone.</p>
            </div>
            <div className="flex gap-3 p-6 border-t border-slate-200">
              <button onClick={() => setShowDeleteConfirm(false)} className="flex-1 px-4 py-2 border border-slate-300 rounded-md text-sm">Cancel</button>
              <button onClick={handleDeleteStaff} className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md text-sm hover:bg-red-700">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* View Full Profile Modal */}
      {showProfileModal && selectedStaff && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto">
            <div className="bg-slate-800 px-6 py-4 flex justify-between items-center rounded-t-lg sticky top-0">
              <div className="flex items-center gap-2">
                <User size={18} className="text-white" />
                <h2 className="text-lg font-semibold text-white">Staff Profile</h2>
              </div>
              <button onClick={() => setShowProfileModal(false)} className="text-white hover:text-slate-300"><X size={18} /></button>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex items-center gap-4 pb-4 border-b border-slate-200">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 font-bold text-2xl">
                  {selectedStaff.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-slate-800">{selectedStaff.name}</h3>
                  <p className="text-blue-600">{selectedStaff.role}</p>
                  <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(selectedStaff.status)} mt-1`}>
                    {selectedStaff.status}
                  </span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-md p-3">
                  <p className="text-xs text-slate-500">Department</p>
                  <p className="font-medium">{selectedStaff.department}</p>
                </div>
                <div className="bg-slate-50 rounded-md p-3">
                  <p className="text-xs text-slate-500">Shift</p>
                  <p className="font-medium">{selectedStaff.shift}</p>
                </div>
                <div className="bg-slate-50 rounded-md p-3">
                  <p className="text-xs text-slate-500">Phone</p>
                  <p className="font-medium">{selectedStaff.phone}</p>
                </div>
                <div className="bg-slate-50 rounded-md p-3">
                  <p className="text-xs text-slate-500">Email</p>
                  <p className="font-medium text-sm">{selectedStaff.email}</p>
                </div>
                {selectedStaff.specialization && (
                  <div className="bg-slate-50 rounded-md p-3 col-span-2">
                    <p className="text-xs text-slate-500">Specialization</p>
                    <p className="font-medium">{selectedStaff.specialization}</p>
                  </div>
                )}
                {selectedStaff.location && (
                  <div className="bg-slate-50 rounded-md p-3">
                    <p className="text-xs text-slate-500">Location</p>
                    <p className="font-medium">{selectedStaff.location}</p>
                  </div>
                )}
                {selectedStaff.joinDate && (
                  <div className="bg-slate-50 rounded-md p-3">
                    <p className="text-xs text-slate-500">Join Date</p>
                    <p className="font-medium">{selectedStaff.joinDate}</p>
                  </div>
                )}
                {selectedStaff.emergencyContact && (
                  <div className="bg-red-50 rounded-md p-3 col-span-2">
                    <p className="text-xs text-red-600 font-medium">Emergency Contact</p>
                    <p className="font-medium">{selectedStaff.emergencyContact}</p>
                  </div>
                )}
              </div>
            </div>
            <div className="p-6 border-t border-slate-200">
              <button onClick={() => setShowProfileModal(false)} className="w-full px-4 py-2 bg-slate-600 text-white rounded-md text-sm hover:bg-slate-700">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}