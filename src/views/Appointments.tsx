import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, Clock, User, Stethoscope, Plus, ArrowLeft, CheckCircle, XCircle, Clock as ClockIcon, 
  Filter, Search, Phone, Mail, AlertCircle, Calendar as CalendarIcon, Users, Activity, Bell, Edit, Save, RefreshCw
} from 'lucide-react';

interface Appointment {
  id: number;
  patientId: string;
  patientName: string;
  patientPhone?: string;
  patientEmail?: string;
  doctor: string;
  doctorSpecialty?: string;
  date: string;
  time: string;
  type: string;
  duration?: number;
  notes?: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'waiting';
  originalDate?: string;  // Track original appointment date
  originalTime?: string;  // Track original appointment time
  rescheduledAt?: string;  // When it was rescheduled
}

interface RescheduledAppointment {
  id: number;
  patientName: string;
  patientId: string;
  originalDate: string;
  originalTime: string;
  newDate: string;
  newTime: string;
  doctor: string;
  type: string;
  rescheduledAt: string;
  status: 'rescheduled';
}

export function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([
    { id: 1, patientId: 'STU-001', patientName: 'John Doe', patientPhone: '+234 801 234 5678', patientEmail: 'john.doe@fug.edu.ng', doctor: 'Dr. Sarah Smith', doctorSpecialty: 'Cardiology', date: '2026-06-09', time: '09:00', type: 'General Checkup', duration: 30, notes: 'Routine heart check', status: 'scheduled' },
    { id: 2, patientId: 'STU-002', patientName: 'Jane Smith', patientPhone: '+234 802 345 6789', patientEmail: 'jane.smith@fug.edu.ng', doctor: 'Dr. Michael Johnson', doctorSpecialty: 'Neurology', date: '2026-06-09', time: '10:30', type: 'Follow-up', duration: 45, notes: 'Migraine follow-up', status: 'scheduled' },
    { id: 3, patientId: 'STU-003', patientName: 'Mike Brown', patientPhone: '+234 803 456 7890', patientEmail: 'mike.brown@fug.edu.ng', doctor: 'Dr. Sarah Smith', doctorSpecialty: 'Cardiology', date: '2026-06-08', time: '14:00', type: 'Emergency', duration: 60, notes: 'Chest pain evaluation', status: 'completed' },
    { id: 4, patientId: 'STU-004', patientName: 'Sarah Wilson', patientPhone: '+234 804 567 8901', patientEmail: 'sarah.wilson@fug.edu.ng', doctor: 'Dr. Emily Chen', doctorSpecialty: 'Pediatrics', date: '2026-06-10', time: '11:00', type: 'Vaccination', duration: 20, status: 'scheduled' },
    { id: 5, patientId: 'STU-005', patientName: 'Robert Taylor', patientPhone: '+234 805 678 9012', patientEmail: 'robert.taylor@fug.edu.ng', doctor: 'Dr. Michael Johnson', doctorSpecialty: 'Neurology', date: '2026-06-09', time: '13:00', type: 'Consultation', duration: 30, status: 'waiting' },
  ]);

  const [rescheduledAppointments, setRescheduledAppointments] = useState<RescheduledAppointment[]>([]);
  const [showRescheduledList, setShowRescheduledList] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showModal, setShowModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [rescheduleData, setRescheduleData] = useState({
    date: '',
    time: '',
    doctor: '',
    type: '',
    notes: ''
  });

  const [formData, setFormData] = useState({
    patientName: '',
    patientPhone: '',
    patientEmail: '',
    doctor: '',
    doctorSpecialty: '',
    date: new Date().toISOString().split('T')[0],
    time: '',
    type: 'General Checkup',
    duration: 30,
    notes: '',
  });

  const filteredAppointments = appointments.filter(apt => {
    const matchesSearch = apt.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          apt.patientId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          apt.doctor.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || apt.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const todayAppointments = appointments.filter(apt => apt.date === selectedDate);
  const upcomingAppointments = appointments.filter(apt => apt.date > new Date().toISOString().split('T')[0] && apt.status === 'scheduled');
  const waitingCount = appointments.filter(apt => apt.status === 'waiting').length;
  const rescheduledCount = rescheduledAppointments.length;

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'scheduled': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'completed': return 'bg-green-100 text-green-700 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
      case 'waiting': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'scheduled': return <Calendar size={12} className="mr-1" />;
      case 'completed': return <CheckCircle size={12} className="mr-1" />;
      case 'cancelled': return <XCircle size={12} className="mr-1" />;
      case 'waiting': return <ClockIcon size={12} className="mr-1" />;
      default: return null;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.patientName || !formData.doctor || !formData.time) {
      alert("Please fill in all required fields.");
      return;
    }

    const newAppointment: Appointment = {
      id: appointments.length + 1,
      patientId: `STU-00${appointments.length + 1}`,
      patientName: formData.patientName,
      patientPhone: formData.patientPhone,
      patientEmail: formData.patientEmail,
      doctor: formData.doctor.startsWith('Dr. ') ? formData.doctor : `Dr. ${formData.doctor}`,
      doctorSpecialty: formData.doctorSpecialty,
      date: formData.date,
      time: formData.time,
      type: formData.type,
      duration: formData.duration,
      notes: formData.notes,
      status: 'scheduled',
    };

    setAppointments([...appointments, newAppointment]);
    setShowModal(false);
    setFormData({
      patientName: '',
      patientPhone: '',
      patientEmail: '',
      doctor: '',
      doctorSpecialty: '',
      date: new Date().toISOString().split('T')[0],
      time: '',
      type: 'General Checkup',
      duration: 30,
      notes: '',
    });
  };

  // Handle reschedule button click
  const handleRescheduleClick = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setRescheduleData({
      date: appointment.date,
      time: appointment.time,
      doctor: appointment.doctor,
      type: appointment.type,
      notes: appointment.notes || ''
    });
    setShowRescheduleModal(true);
  };

  // Handle reschedule confirmation - adds to rescheduled list
  const handleRescheduleConfirm = () => {
    if (selectedAppointment && rescheduleData.date && rescheduleData.time) {
      // Create rescheduled record
      const rescheduledRecord: RescheduledAppointment = {
        id: Date.now(),
        patientName: selectedAppointment.patientName,
        patientId: selectedAppointment.patientId,
        originalDate: selectedAppointment.date,
        originalTime: selectedAppointment.time,
        newDate: rescheduleData.date,
        newTime: rescheduleData.time,
        doctor: rescheduleData.doctor,
        type: rescheduleData.type,
        rescheduledAt: new Date().toLocaleString(),
        status: 'rescheduled'
      };
      
      setRescheduledAppointments([rescheduledRecord, ...rescheduledAppointments]);
      
      // Update the appointment
      const updatedAppointments = appointments.map(apt => 
        apt.id === selectedAppointment.id 
          ? { 
              ...apt, 
              date: rescheduleData.date,
              time: rescheduleData.time,
              doctor: rescheduleData.doctor,
              type: rescheduleData.type,
              notes: rescheduleData.notes,
              originalDate: selectedAppointment.date,
              originalTime: selectedAppointment.time,
              rescheduledAt: new Date().toLocaleString(),
              status: 'scheduled' as const
            } 
          : apt
      );
      setAppointments(updatedAppointments);
      setShowRescheduleModal(false);
      setSelectedAppointment(null);
      
      // Show success message with notification
      alert(`✅ Appointment rescheduled!\n\nPatient: ${selectedAppointment.patientName}\nOriginal: ${selectedAppointment.date} at ${selectedAppointment.time}\nNew: ${rescheduleData.date} at ${rescheduleData.time}`);
    } else {
      alert("Please select a new date and time for rescheduling.");
    }
  };

  const updateAppointmentStatus = (id: number, newStatus: Appointment['status']) => {
    setAppointments(appointments.map(apt => 
      apt.id === id ? { ...apt, status: newStatus } : apt
    ));
    setSelectedAppointment(null);
  };

  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
    '15:00', '15:30', '16:00', '16:30'
  ];

  const specialties = [
    'Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 
    'Dermatology', 'Ophthalmology', 'Dentistry', 'Psychiatry',
    'General Medicine', 'Emergency Medicine'
  ];

  const appointmentTypes = [
    'General Checkup', 'Follow-up', 'Consultation', 'Emergency',
    'Vaccination', 'Surgery Consultation', 'Lab Results', 'Physical Therapy'
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="max-w-[1400px] mx-auto p-5">
        <div className="space-y-6">
          
          {/* Header */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <div className="w-7 h-7 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                    <CalendarIcon size={13} className="text-white" />
                  </div>
                  <h1 className="text-2xl font-bold text-gray-800">APPOINTMENTS</h1>
                </div>
                <p className="text-sm text-gray-500 ml-12">Schedule and manage patient appointments</p>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowModal(true)} 
                  className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 shadow-md shadow-emerald-500/20"
                >
                  <Plus size={15} />
                  New Appointment
                </button>
                <Link to="/" className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300">
                  <ArrowLeft size={15} />
                  Back
                </Link>
              </div>
            </div>
          </div>

          {/* Stats Cards with Rescheduled Notification */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-3 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium">Today's Appointments</p>
                  <p className="text-2xl font-bold mt-1">{todayAppointments.length}</p>
                </div>
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <Calendar size={18} className="text-white" />
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-xl p-3 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-emerald-100 text-sm font-medium">Upcoming</p>
                  <p className="text-2xl font-bold mt-1">{upcomingAppointments.length}</p>
                </div>
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <Clock size={18} className="text-white" />
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-xl p-3 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-amber-100 text-sm font-medium">Waiting</p>
                  <p className="text-2xl font-bold mt-1">{waitingCount}</p>
                </div>
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <Users size={18} className="text-white" />
                </div>
              </div>
            </div>
            
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-3 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium">Total Patients</p>
                  <p className="text-2xl font-bold mt-1">{appointments.length}</p>
                </div>
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <Activity size={18} className="text-white" />
                </div>
              </div>
            </div>

            {/* Rescheduled Notification Card - Clickable */}
            <button 
              onClick={() => setShowRescheduledList(true)}
              className={`relative bg-gradient-to-r from-orange-500 to-red-500 rounded-xl p-3 text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-xl ${
                rescheduledCount > 0 ? 'animate-pulse' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm font-medium">Rescheduled</p>
                  <p className="text-2xl font-bold mt-1">{rescheduledCount}</p>
                </div>
                <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                  <RefreshCw size={18} className="text-white" />
                </div>
              </div>
              {rescheduledCount > 0 && (
                <div className="absolute -top-2 -right-2 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center">
                  <Bell size={10} className="text-orange-900" />
                </div>
              )}
            </button>
          </div>

          {/* Search and Filter Bar */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by patient name, ID, or doctor..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                />
              </div>
              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="pl-10 pr-8 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 bg-white text-gray-700 text-sm appearance-none cursor-pointer"
                >
                  <option value="all">All Status</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="waiting">Waiting</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:border-blue-400 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Appointments List */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-white border-b border-gray-100 flex justify-between items-center">
              <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                <Calendar size={18} className="text-blue-500" />
                Appointments for {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </h2>
              {rescheduledCount > 0 && (
                <button 
                  onClick={() => setShowRescheduledList(true)}
                  className="flex items-center gap-2 text-xs bg-orange-50 hover:bg-orange-100 text-orange-600 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <RefreshCw size={12} />
                  {rescheduledCount} Rescheduled
                </button>
              )}
            </div>
            
            <div className="divide-y divide-gray-100">
              {filteredAppointments.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Calendar size={24} className="text-gray-400" />
                  </div>
                  <p className="text-gray-500">No appointments found</p>
                  <p className="text-sm text-gray-400 mt-1">Try adjusting your search or date filter</p>
                </div>
              ) : (
                filteredAppointments.map(apt => (
                  <div key={apt.id} className="p-5 hover:bg-gray-50 transition-all duration-200">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2 flex-wrap">
                          <h3 className="font-semibold text-gray-800 text-lg">{apt.patientName}</h3>
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(apt.status)}`}>
                            {getStatusIcon(apt.status)}
                            {apt.status.charAt(0).toUpperCase() + apt.status.slice(1)}
                          </span>
                          {apt.status === 'waiting' && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-amber-100 text-amber-700">
                              <Bell size={10} />
                              Ready for consultation
                            </span>
                          )}
                          {(apt.originalDate || apt.rescheduledAt) && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-orange-100 text-orange-700">
                              <RefreshCw size={10} />
                              Rescheduled
                            </span>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                          <div className="flex items-center gap-2 text-gray-600">
                            <User size={14} className="text-gray-400" />
                            <span>ID: {apt.patientId}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Stethoscope size={14} className="text-gray-400" />
                            <span>{apt.doctor}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Clock size={14} className="text-gray-400" />
                            <span>{apt.time} ({apt.duration} min)</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Activity size={14} className="text-gray-400" />
                            <span>{apt.type}</span>
                          </div>
                        </div>
                        
                        {apt.originalDate && (
                          <p className="text-xs text-orange-500 mt-2 flex items-center gap-1">
                            <RefreshCw size={10} />
                            Originally: {apt.originalDate} at {apt.originalTime}
                          </p>
                        )}
                        
                        {apt.notes && (
                          <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                            <AlertCircle size={10} />
                            {apt.notes}
                          </p>
                        )}
                      </div>
                      
                      <div className="flex gap-2">
                        <button 
                          onClick={() => setSelectedAppointment(apt)}
                          className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-sm font-medium transition-colors"
                        >
                          View Details
                        </button>
                        <button 
                          onClick={() => handleRescheduleClick(apt)}
                          className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-700 rounded-lg text-sm font-medium transition-colors flex items-center gap-1"
                          disabled={apt.status === 'completed' || apt.status === 'cancelled'}
                        >
                          <Edit size={14} />
                          Reschedule
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Rescheduled Appointments List Modal */}
      {showRescheduledList && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto">
            <div className="sticky top-0 bg-gradient-to-r from-orange-500 to-red-500 rounded-t-2xl px-6 py-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <RefreshCw size={18} className="text-white" />
                <h2 className="text-xl font-bold text-white">Rescheduled Appointments</h2>
              </div>
              <button 
                onClick={() => setShowRescheduledList(false)}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              >
                <XCircle size={18} className="text-white" />
              </button>
            </div>
            
            {rescheduledAppointments.length === 0 ? (
              <div className="p-12 text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <RefreshCw size={24} className="text-gray-400" />
                </div>
                <p className="text-gray-500">No rescheduled appointments</p>
                <p className="text-sm text-gray-400 mt-1">Rescheduled appointments will appear here</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {rescheduledAppointments.map(resApt => (
                  <div key={resApt.id} className="p-5 hover:bg-orange-50/30 transition-all duration-200">
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div>
                          <h3 className="font-semibold text-gray-800 text-lg">{resApt.patientName}</h3>
                          <p className="text-xs text-gray-500">ID: {resApt.patientId}</p>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700 border border-orange-200">
                          <RefreshCw size={12} />
                          Rescheduled
                        </span>
                      </div>
                      
                      <div className="bg-gray-50 rounded-xl p-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="flex items-start gap-2">
                            <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                              <XCircle size={12} className="text-red-500" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">Original Date & Time</p>
                              <p className="text-sm font-medium text-gray-700">{resApt.originalDate} at {resApt.originalTime}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                              <CheckCircle size={12} className="text-green-500" />
                            </div>
                            <div>
                              <p className="text-xs text-gray-500">New Date & Time</p>
                              <p className="text-sm font-medium text-green-700">{resApt.newDate} at {resApt.newTime}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-xs text-gray-500">Doctor</p>
                          <p className="font-medium text-gray-800">{resApt.doctor}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Type</p>
                          <p className="font-medium text-gray-800">{resApt.type}</p>
                        </div>
                      </div>
                      
                      <p className="text-xs text-gray-400 border-t border-gray-100 pt-2 mt-1">
                        Rescheduled on: {resApt.rescheduledAt}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <div className="sticky bottom-0 bg-gray-50 px-6 py-3 border-t border-gray-100 flex justify-between items-center">
              <span className="text-xs text-gray-500">Total: {rescheduledAppointments.length} rescheduled appointment(s)</span>
              <button
                onClick={() => setShowRescheduledList(false)}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-xl text-sm font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Appointment Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-r from-emerald-500 to-green-600 rounded-lg flex items-center justify-center">
                  <Plus size={16} className="text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-800">Schedule New Appointment</h2>
              </div>
              <button 
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors"
              >
                <XCircle size={18} className="text-gray-500" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Patient Information */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <User size={14} className="text-blue-500" />
                  Patient Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., John Doe"
                      value={formData.patientName}
                      onChange={(e) => setFormData({...formData, patientName: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      placeholder="+234 XXX XXX XXXX"
                      value={formData.patientPhone}
                      onChange={(e) => setFormData({...formData, patientPhone: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                    <input
                      type="email"
                      placeholder="patient@fug.edu.ng"
                      value={formData.patientEmail}
                      onChange={(e) => setFormData({...formData, patientEmail: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                    />
                  </div>
                </div>
              </div>

              {/* Appointment Details */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <Stethoscope size={14} className="text-blue-500" />
                  Appointment Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Doctor *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g., Dr. Sarah Smith"
                      value={formData.doctor}
                      onChange={(e) => setFormData({...formData, doctor: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Specialty</label>
                    <select
                      value={formData.doctorSpecialty}
                      onChange={(e) => setFormData({...formData, doctorSpecialty: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 bg-white"
                    >
                      <option value="">Select Specialty</option>
                      {specialties.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Date *</label>
                    <input
                      type="date"
                      required
                      value={formData.date}
                      onChange={(e) => setFormData({...formData, date: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Time *</label>
                    <select
                      required
                      value={formData.time}
                      onChange={(e) => setFormData({...formData, time: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 bg-white"
                    >
                      <option value="">Select Time</option>
                      {timeSlots.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Appointment Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({...formData, type: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 bg-white"
                    >
                      {appointmentTypes.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Duration (minutes)</label>
                    <select
                      value={formData.duration}
                      onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value)})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 bg-white"
                    >
                      <option value={15}>15 min</option>
                      <option value={30}>30 min</option>
                      <option value={45}>45 min</option>
                      <option value={60}>60 min</option>
                      <option value={90}>90 min</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Additional Notes</label>
                <textarea
                  rows={3}
                  placeholder="Any additional information or special requests..."
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-blue-400 resize-none"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-3 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-3 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white rounded-xl text-sm font-semibold hover:from-emerald-600 hover:to-green-700 transition-all shadow-md"
                >
                  Schedule Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {showRescheduleModal && selectedAppointment && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full">
            <div className="bg-gradient-to-r from-amber-500 to-orange-600 rounded-t-xl px-6 py-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Edit size={18} className="text-white" />
                  <h2 className="text-xl font-bold text-white">Reschedule Appointment</h2>
                </div>
                <button 
                  onClick={() => setShowRescheduleModal(false)}
                  className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  <XCircle size={15} className="text-white" />
                </button>
              </div>
              <p className="text-amber-100 text-sm mt-1">Patient: {selectedAppointment.patientName}</p>
            </div>
            
            <div className="p-6 space-y-5">
              {/* Current Appointment Info */}
              <div className="bg-gray-50 rounded-xl p-4 mb-2">
                <p className="text-xs text-gray-500 mb-2">Current Appointment</p>
                <div className="flex flex-wrap gap-4 text-sm">
                  <span className="flex items-center gap-1 text-gray-600">
                    <Calendar size={12} /> {selectedAppointment.date}
                  </span>
                  <span className="flex items-center gap-1 text-gray-600">
                    <Clock size={12} /> {selectedAppointment.time}
                  </span>
                  <span className="flex items-center gap-1 text-gray-600">
                    <Stethoscope size={12} /> {selectedAppointment.doctor}
                  </span>
                </div>
              </div>

              {/* New Appointment Details */}
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <Calendar size={12} className="text-amber-500" />
                  New Appointment Details
                </h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">New Date *</label>
                      <input
                        type="date"
                        required
                        value={rescheduleData.date}
                        onChange={(e) => setRescheduleData({...rescheduleData, date: e.target.value})}
                        min={new Date().toISOString().split('T')[0]}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-400 focus:ring-2 focus:ring-amber-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-600 mb-1">New Time *</label>
                      <select
                        required
                        value={rescheduleData.time}
                        onChange={(e) => setRescheduleData({...rescheduleData, time: e.target.value})}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-400 bg-white"
                      >
                        <option value="">Select Time</option>
                        {timeSlots.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Doctor</label>
                    <input
                      type="text"
                      value={rescheduleData.doctor}
                      onChange={(e) => setRescheduleData({...rescheduleData, doctor: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Appointment Type</label>
                    <select
                      value={rescheduleData.type}
                      onChange={(e) => setRescheduleData({...rescheduleData, type: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-400 bg-white"
                    >
                      {appointmentTypes.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
                    <textarea
                      rows={2}
                      placeholder="Add any notes for the rescheduled appointment..."
                      value={rescheduleData.notes}
                      onChange={(e) => setRescheduleData({...rescheduleData, notes: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:border-amber-400 resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowRescheduleModal(false)}
                  className="flex-1 px-3 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleRescheduleConfirm}
                  className="flex-1 px-3 py-2.5 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white rounded-xl text-sm font-semibold transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <Save size={12} />
                  Confirm Reschedule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Appointment Details Modal */}
      {selectedAppointment && !showRescheduleModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-2xl px-6 py-4">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-white">Appointment Details</h2>
                <button 
                  onClick={() => setSelectedAppointment(null)}
                  className="w-5 h-5 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                >
                  <XCircle size={18} className="text-white" />
                </button>
              </div>
              <p className="text-blue-100 text-sm mt-1">Patient ID: {selectedAppointment.patientId}</p>
            </div>
            
            <div className="p-5 space-y-4">
              {/* Patient Info */}
              <div className="flex items-start gap-4 pb-4 border-b border-gray-100">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center">
                  <User size={18} className="text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 text-lg">{selectedAppointment.patientName}</h3>
                  <div className="flex flex-col gap-1 mt-1">
                    {selectedAppointment.patientPhone && (
                      <p className="text-sm text-gray-500 flex items-center gap-2">
                        <Phone size={12} /> {selectedAppointment.patientPhone}
                      </p>
                    )}
                    {selectedAppointment.patientEmail && (
                      <p className="text-sm text-gray-500 flex items-center gap-2">
                        <Mail size={12} /> {selectedAppointment.patientEmail}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Appointment Info Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Doctor</p>
                  <p className="font-medium text-gray-800">{selectedAppointment.doctor}</p>
                  {selectedAppointment.doctorSpecialty && (
                    <p className="text-xs text-gray-400 mt-0.5">{selectedAppointment.doctorSpecialty}</p>
                  )}
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Date & Time</p>
                  <p className="font-medium text-gray-800">{selectedAppointment.date}</p>
                  <p className="text-sm text-gray-600">{selectedAppointment.time} ({selectedAppointment.duration} min)</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Appointment Type</p>
                  <p className="font-medium text-gray-800">{selectedAppointment.type}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-500">Status</p>
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedAppointment.status)}`}>
                    {getStatusIcon(selectedAppointment.status)}
                    {selectedAppointment.status.charAt(0).toUpperCase() + selectedAppointment.status.slice(1)}
                  </span>
                </div>
              </div>

              {/* Reschedule Info if applicable */}
              {selectedAppointment.originalDate && (
                <div className="bg-orange-50 rounded-lg p-3 border border-orange-100">
                  <p className="text-xs text-orange-600 font-medium mb-1 flex items-center gap-1">
                    <RefreshCw size={10} />
                    Reschedule Information
                  </p>
                  <p className="text-sm text-gray-700">
                    Originally scheduled for {selectedAppointment.originalDate} at {selectedAppointment.originalTime}
                  </p>
                  {selectedAppointment.rescheduledAt && (
                    <p className="text-xs text-gray-500 mt-1">Rescheduled on: {selectedAppointment.rescheduledAt}</p>
                  )}
                </div>
              )}

              {/* Notes */}
              {selectedAppointment.notes && (
                <div className="bg-amber-50 rounded-lg p-3 border border-amber-100">
                  <p className="text-xs text-amber-600 font-medium mb-1">Clinical Notes</p>
                  <p className="text-sm text-gray-700">{selectedAppointment.notes}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                {selectedAppointment.status === 'scheduled' && (
                  <>
                    <button 
                      onClick={() => updateAppointmentStatus(selectedAppointment.id, 'completed')}
                      className="flex-1 px-3 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-medium transition-colors"
                    >
                      Mark as Completed
                    </button>
                    <button 
                      onClick={() => updateAppointmentStatus(selectedAppointment.id, 'cancelled')}
                      className="flex-1 px-4 py-2.5 border border-red-200 text-red-600 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors"
                    >
                      Cancel Appointment
                    </button>
                  </>
                )}
                {selectedAppointment.status === 'waiting' && (
                  <button 
                    onClick={() => updateAppointmentStatus(selectedAppointment.id, 'completed')}
                    className="flex-1 px-3 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-medium transition-colors"
                  >
                    Complete Appointment
                  </button>
                )}
                <button 
                  onClick={() => {
                    setSelectedAppointment(null);
                    handleRescheduleClick(selectedAppointment);
                  }}
                  className="flex-1 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-medium transition-colors flex items-center justify-center gap-2"
                  disabled={selectedAppointment.status === 'completed' || selectedAppointment.status === 'cancelled'}
                >
                  <Edit size={12} />
                  Reschedule
                </button>
                <button 
                  onClick={() => setSelectedAppointment(null)}
                  className="px-3 py-2.5 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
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