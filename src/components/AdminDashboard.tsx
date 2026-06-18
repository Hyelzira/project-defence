import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users, Bed, Activity, Calendar, Clock, AlertTriangle,
  UserPlus, Pill,
  FileText, Settings, LogOut, Bell, CheckCircle
  } from 'lucide-react';

// Types for our dashboard data
interface DashboardStats {
  totalPatients: number;
  availableBeds: number;
  totalBeds: number;
  activeEmergencies: number;
  todayAppointments: number;
  staffOnDuty: number;
  occupancyRate: number;
  avgWaitTime: number;
}

interface RecentActivity {
  id: number;
  type: 'admission' | 'discharge' | 'emergency' | 'appointment';
  patientName: string;
  time: string;
  description: string;
}

interface DepartmentStatus {
  name: string;
  patients: number;
  capacity: number;
  doctors: number;
  status: 'normal' | 'busy' | 'critical';
}

export function AdminDashboard() {
  const [currentTime, setCurrentTime] = useState('');
  const [stats, setStats] = useState<DashboardStats>({
    totalPatients: 47,
    availableBeds: 12,
    totalBeds: 85,
    activeEmergencies: 3,
    todayAppointments: 24,
    staffOnDuty: 18,
    occupancyRate: 73,
    avgWaitTime: 12,
  });

  const [recentActivities] = useState<RecentActivity[]>([
    { id: 1, type: 'admission', patientName: 'John Doe', time: '10:30 AM', description: 'Admitted to General Ward' },
    { id: 2, type: 'emergency', patientName: 'Jane Smith', time: '10:15 AM', description: 'Emergency case - ICU' },
    { id: 3, type: 'appointment', patientName: 'Mike Brown', time: '09:45 AM', description: 'Scheduled follow-up' },
    { id: 4, type: 'discharge', patientName: 'Sarah Wilson', time: '09:30 AM', description: 'Discharged - Recovered' },
    { id: 5, type: 'emergency', patientName: 'Robert Taylor', time: '09:00 AM', description: 'Emergency case - ER' },
  ]);

  const [departments] = useState<DepartmentStatus[]>([
    { name: 'Emergency', patients: 8, capacity: 12, doctors: 4, status: 'busy' },
    { name: 'ICU', patients: 6, capacity: 10, doctors: 3, status: 'critical' },
    { name: 'General Ward', patients: 32, capacity: 50, doctors: 8, status: 'normal' },
    { name: 'Pediatrics', patients: 12, capacity: 20, doctors: 5, status: 'normal' },
    { name: 'Maternity', patients: 9, capacity: 15, doctors: 4, status: 'normal' },
    { name: 'Cardiology', patients: 15, capacity: 25, doctors: 6, status: 'busy' },
  ]);

  // Update time every minute
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Simulate real-time data updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Randomly update wait time and emergencies for realism
      setStats(prev => ({
        ...prev,
        avgWaitTime: Math.max(5, Math.min(30, prev.avgWaitTime + (Math.random() > 0.7 ? 1 : -1))),
        activeEmergencies: Math.max(0, Math.min(8, prev.activeEmergencies + (Math.random() > 0.8 ? 1 : -1))),
      }));
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'normal': return 'bg-green-100 text-green-700';
      case 'busy': return 'bg-yellow-100 text-yellow-700';
      case 'critical': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'normal': return <CheckCircle size={14} className="text-green-600" />;
      case 'busy': return <Clock size={14} className="text-yellow-600" />;
      case 'critical': return <AlertTriangle size={14} className="text-red-600" />;
      default: return null;
    }
  };

  const getActivityIcon = (type: string) => {
    switch(type) {
      case 'admission': return <UserPlus size={14} className="text-blue-600" />;
      case 'discharge': return <CheckCircle size={14} className="text-green-600" />;
      case 'emergency': return <AlertTriangle size={14} className="text-red-600" />;
      case 'appointment': return <Calendar size={14} className="text-purple-600" />;
      default: return <Activity size={14} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Top Navigation Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="px-6 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 w-8 h-8 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">FUGA</span>
            </div>
            <div>
              <h1 className="text-lg font-semibold text-slate-800">Admin Dashboard</h1>
              <p className="text-xs text-slate-500">Healthcare Management System</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg">
              <Clock size={14} className="text-slate-500" />
              <span className="text-sm text-slate-700">{currentTime}</span>
            </div>
            <button className="relative p-2 hover:bg-slate-100 rounded-lg">
              <Bell size={18} className="text-slate-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="flex items-center gap-2 border-l border-slate-200 pl-4">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <span className="text-blue-600 font-semibold text-sm">AD</span>
              </div>
              <span className="text-sm font-medium text-slate-700">Admin User</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Sidebar Navigation */}
        <div className="w-64 bg-white border-r border-slate-200 min-h-screen">
          <nav className="p-4 space-y-1">
            <Link to="/admin" className="flex items-center gap-3 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg">
              <Activity size={18} />
              <span className="text-sm font-medium">Dashboard</span>
            </Link>
            <Link to="/history" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">
              <FileText size={18} />
              <span className="text-sm font-medium">Patient History</span>
            </Link>
            <Link to="/triage" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">
              <AlertTriangle size={18} />
              <span className="text-sm font-medium">Triage</span>
            </Link>
            <Link to="/appointments" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">
              <Calendar size={18} />
              <span className="text-sm font-medium">Appointments</span>
            </Link>
            <Link to="/beds" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">
              <Bed size={18} />
              <span className="text-sm font-medium">Bed Management</span>
            </Link>
            <Link to="/pharmacy" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">
              <Pill size={18} />
              <span className="text-sm font-medium">Pharmacy</span>
            </Link>
            <Link to="/prescriptions" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">
              <FileText size={18} />
              <span className="text-sm font-medium">Prescriptions</span>
            </Link>
            <Link to="/staff" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">
              <Users size={18} />
              <span className="text-sm font-medium">Staff Directory</span>
            </Link>
            <Link to="/settings" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">
              <Settings size={18} />
              <span className="text-sm font-medium">Settings</span>
            </Link>
            <div className="pt-4 mt-4 border-t border-slate-200">
              <Link to="/" className="flex items-center gap-3 px-3 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">
                <LogOut size={18} />
                <span className="text-sm font-medium">Back to Main</span>
              </Link>
            </div>
          </nav>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-6">
          {/* Welcome Section */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-800">Welcome back, Administrator</h2>
            <p className="text-slate-500 text-sm mt-1">Here's what's happening with your healthcare facility today</p>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg border border-slate-200 p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-500">Total Patients</p>
                  <p className="text-2xl font-bold text-slate-800">{stats.totalPatients}</p>
                  <p className="text-xs text-green-600 mt-1">↑ 12% from last month</p>
                </div>
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users size={20} className="text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-slate-200 p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-500">Bed Occupancy</p>
                  <p className="text-2xl font-bold text-slate-800">{stats.occupancyRate}%</p>
                  <p className="text-xs text-slate-500 mt-1">{stats.availableBeds} beds available</p>
                </div>
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Bed size={20} className="text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-slate-200 p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-500">Active Emergencies</p>
                  <p className="text-2xl font-bold text-red-600">{stats.activeEmergencies}</p>
                  <p className="text-xs text-slate-500 mt-1">Requires immediate attention</p>
                </div>
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <AlertTriangle size={20} className="text-red-600" />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg border border-slate-200 p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm text-slate-500">Avg. Wait Time</p>
                  <p className="text-2xl font-bold text-slate-800">{stats.avgWaitTime} min</p>
                  <p className="text-xs text-amber-600 mt-1">↓ 3 min from yesterday</p>
                </div>
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                  <Clock size={20} className="text-amber-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Charts Row - Medical Monitoring */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Bed Occupancy Chart */}
            <div className="bg-white rounded-lg border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-800 mb-4">Bed Occupancy by Ward</h3>
              <div className="space-y-3">
                {departments.map((dept, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600">{dept.name}</span>
                      <span className="text-slate-500">{dept.patients}/{dept.capacity} patients</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          (dept.patients / dept.capacity) > 0.8 ? 'bg-red-500' : 
                          (dept.patients / dept.capacity) > 0.6 ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${(dept.patients / dept.capacity) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Department Status */}
            <div className="bg-white rounded-lg border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-800 mb-4">Department Status</h3>
              <div className="space-y-3">
                {departments.map((dept, idx) => (
                  <div key={idx} className="flex justify-between items-center py-2 border-b border-slate-100">
                    <div>
                      <p className="font-medium text-slate-800">{dept.name}</p>
                      <p className="text-xs text-slate-500">{dept.doctors} doctors on duty</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(dept.status)}`}>
                        {getStatusIcon(dept.status)}
                        {dept.status}
                      </span>
                      <span className="text-sm text-slate-600">{dept.patients} pts</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Second Row - Vital Stats & Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
            {/* Today's Appointments */}
            <div className="bg-white rounded-lg border border-slate-200 p-5">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-slate-800">Today's Appointments</h3>
                <Calendar size={18} className="text-slate-400" />
              </div>
              <p className="text-3xl font-bold text-slate-800">{stats.todayAppointments}</p>
              <p className="text-sm text-slate-500 mt-1">Scheduled for today</p>
              <Link to="/appointments" className="mt-3 inline-block text-sm text-blue-600 hover:text-blue-700">
                View all →
              </Link>
            </div>

            {/* Staff on Duty */}
            <div className="bg-white rounded-lg border border-slate-200 p-5">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-slate-800">Staff on Duty</h3>
                <Users size={18} className="text-slate-400" />
              </div>
              <p className="text-3xl font-bold text-slate-800">{stats.staffOnDuty}</p>
              <p className="text-sm text-slate-500 mt-1">Currently working</p>
              <Link to="/staff" className="mt-3 inline-block text-sm text-blue-600 hover:text-blue-700">
                View schedule →
              </Link>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-800 mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <Link to="/triage" className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle size={14} className="text-red-600" />
                  </div>
                  <span className="text-sm text-slate-700">New Triage Case</span>
                </Link>
                <Link to="/appointments" className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Calendar size={14} className="text-blue-600" />
                  </div>
                  <span className="text-sm text-slate-700">Schedule Appointment</span>
                </Link>
                <Link to="/beds" className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <Bed size={14} className="text-green-600" />
                  </div>
                  <span className="text-sm text-slate-700">Assign Bed</span>
                </Link>
                <Link to="/staff" className="flex items-center gap-2 p-2 hover:bg-slate-50 rounded-lg">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <UserPlus size={14} className="text-purple-600" />
                  </div>
                  <span className="text-sm text-slate-700">Add Staff Member</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Recent Activity & Alerts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Activity Feed */}
            <div className="bg-white rounded-lg border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-800 mb-4">Recent Activity</h3>
              <div className="space-y-3">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-start gap-3 py-2 border-b border-slate-100">
                    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800">{activity.patientName}</p>
                      <p className="text-xs text-slate-500">{activity.description}</p>
                    </div>
                    <span className="text-xs text-slate-400">{activity.time}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Alerts & Notifications */}
            <div className="bg-white rounded-lg border border-slate-200 p-5">
              <h3 className="font-semibold text-slate-800 mb-4">System Alerts</h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <AlertTriangle size={16} className="text-red-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-red-800">ICU at 80% capacity</p>
                    <p className="text-xs text-red-600 mt-1">Only 2 beds remaining in ICU</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <Clock size={16} className="text-yellow-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-yellow-800">High wait time in Emergency</p>
                    <p className="text-xs text-yellow-600 mt-1">Average wait: 45 minutes</p>
                  </div>
                </div>
                <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <Pill size={16} className="text-blue-600 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-blue-800">Low medication stock</p>
                    <p className="text-xs text-blue-600 mt-1">Paracetamol needs reorder</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}