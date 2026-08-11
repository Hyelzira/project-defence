import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';

interface HealthRecord {
  patientId: string;
  heartRate: number;
  temperature: number;
  condition: string;
  timestamp?: string;
}

// Mock data - replace with your API call later
const MOCK_DATA: HealthRecord[] = [
  { patientId: "STU-001", heartRate: 72, temperature: 36.5, condition: "Normal", timestamp: new Date().toISOString() },
  { patientId: "STU-002", heartRate: 110, temperature: 37.2, condition: "Tachycardia", timestamp: new Date().toISOString() },
  { patientId: "STU-003", heartRate: 52, temperature: 36.8, condition: "Bradycardia", timestamp: new Date().toISOString() },
  { patientId: "STU-004", heartRate: 88, temperature: 38.5, condition: "Fever", timestamp: new Date().toISOString() },
  { patientId: "STU-005", heartRate: 95, temperature: 37.0, condition: "Normal", timestamp: new Date().toISOString() },
];

export function PatientDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<HealthRecord | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [allVisits, setAllVisits] = useState<HealthRecord[]>([]);

  useEffect(() => {
    // Simulate API fetch for patient data
    const fetchPatientData = async () => {
      setLoading(true);
      try {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Find the patient by ID
        const foundPatient = MOCK_DATA.find(p => p.patientId === id);
        setPatient(foundPatient || null);
        
        // In a real app, you'd fetch all visits for this patient
        setAllVisits(foundPatient ? [foundPatient] : []);
      } catch (error) {
        console.error("Error fetching patient details:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPatientData();
    }
  }, [id]);

  const getStatusColor = (condition: string) => {
    const normalConditions = ["Normal", "Stable", "Healthy"];
    if (normalConditions.includes(condition)) {
      return "text-green-600 bg-green-50 border-green-200";
    }
    return "text-rose-600 bg-rose-50 border-rose-200";
  };

  const getHeartRateStatus = (rate: number) => {
    if (rate > 100) return { text: "High", color: "text-rose-600" };
    if (rate < 60) return { text: "Low", color: "text-amber-600" };
    return { text: "Normal", color: "text-green-600" };
  };

  const getTemperatureStatus = (temp: number) => {
    if (temp > 37.5) return { text: "Fever", color: "text-rose-600" };
    if (temp < 36.0) return { text: "Low", color: "text-amber-600" };
    return { text: "Normal", color: "text-green-600" };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-900 mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading patient data...</p>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="max-w-4xl mx-auto text-center py-12">
          <div className="bg-white rounded-xl p-8 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-800 mb-4">Patient Not Found</h2>
            <p className="text-slate-600 mb-6">No patient found with ID: {id}</p>
            <Link 
              to="/history" 
              className="inline-block bg-blue-900 text-white px-6 py-2 rounded-lg hover:bg-blue-800 transition"
            >
              Back to Patient History
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const heartRateStatus = getHeartRateStatus(patient.heartRate);
  const tempStatus = getTemperatureStatus(patient.temperature);
  const isCritical = patient.temperature > 38 || patient.heartRate > 100 || patient.heartRate < 55;

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header with navigation */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Patient Details</h1>
            <p className="text-sm text-slate-500 mt-1">Complete medical record and vitals information</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => navigate(-1)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition"
            >
              ← Go Back
            </button>
            <Link 
              to="/history" 
              className="bg-blue-900 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 transition"
            >
              View All Patients
            </Link>
          </div>
        </div>

        {/* Patient Basic Info Card */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-blue-900 to-blue-800 px-6 py-4">
            <h2 className="text-white text-xl font-bold">Patient Information</h2>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <label className="text-xs text-slate-500 uppercase font-bold">Patient ID</label>
                <p className="text-lg font-mono font-semibold text-slate-800 mt-1">{patient.patientId}</p>
              </div>
              <div>
                <label className="text-xs text-slate-500 uppercase font-bold">Primary Diagnosis</label>
                <p className="mt-1">
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(patient.condition)}`}>
                    {patient.condition}
                  </span>
                </p>
              </div>
              <div>
                <label className="text-xs text-slate-500 uppercase font-bold">Last Visit</label>
                <p className="text-sm text-slate-700 mt-1">
                  {patient.timestamp ? new Date(patient.timestamp).toLocaleDateString() : 'N/A'}
                </p>
              </div>
              <div>
                <label className="text-xs text-slate-500 uppercase font-bold">Status</label>
                <p className="mt-1">
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${isCritical ? 'bg-rose-100 text-rose-700' : 'bg-green-100 text-green-700'}`}>
                    {isCritical ? '⚠️ Critical Attention Needed' : '✅ Stable Condition'}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Vitals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Heart Rate Card */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Heart Rate</h3>
              <span className="text-3xl">❤️</span>
            </div>
            <div className="text-center">
              <p className="text-5xl font-bold text-slate-800">{patient.heartRate}</p>
              <p className="text-sm text-slate-500 mt-1">beats per minute (bpm)</p>
              <p className={`mt-3 font-semibold ${heartRateStatus.color}`}>
                Status: {heartRateStatus.text}
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Normal Range: 60-100 bpm</span>
                <span className={patient.heartRate > 100 || patient.heartRate < 60 ? 'text-rose-600' : ''}>
                  {patient.heartRate > 100 ? '⚠️ Above normal' : patient.heartRate < 60 ? '⚠️ Below normal' : '✓ Within range'}
                </span>
              </div>
            </div>
          </div>

          {/* Temperature Card */}
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-800">Body Temperature</h3>
              <span className="text-3xl">🌡️</span>
            </div>
            <div className="text-center">
              <p className="text-5xl font-bold text-slate-800">{patient.temperature}°C</p>
              <p className="text-sm text-slate-500 mt-1">Celsius</p>
              <p className={`mt-3 font-semibold ${tempStatus.color}`}>
                Status: {tempStatus.text}
              </p>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex justify-between text-xs text-slate-500">
                <span>Normal Range: 36.0-37.5°C</span>
                <span className={patient.temperature > 37.5 || patient.temperature < 36.0 ? 'text-rose-600' : ''}>
                  {patient.temperature > 37.5 ? '⚠️ Above normal' : patient.temperature < 36.0 ? '⚠️ Below normal' : '✓ Within range'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Visit History Section */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-100">
            <h3 className="text-lg font-semibold text-slate-800">Visit History</h3>
            <p className="text-sm text-slate-500 mt-1">Complete medical consultation records</p>
          </div>
          <div className="overflow-x-auto">
            {allVisits.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                No previous visits recorded
              </div>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 text-xs font-bold uppercase">
                    <th className="p-4">Date</th>
                    <th className="p-4">Heart Rate (bpm)</th>
                    <th className="p-4">Temperature (°C)</th>
                    <th className="p-4">Diagnosis</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allVisits.map((visit, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 transition">
                      <td className="p-4 text-sm text-slate-600">
                        {visit.timestamp ? new Date(visit.timestamp).toLocaleString() : 'N/A'}
                      </td>
                      <td className="p-4">
                        <span className={visit.heartRate > 100 || visit.heartRate < 60 ? 'text-rose-600 font-semibold' : 'text-slate-600'}>
                          {visit.heartRate}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={visit.temperature > 37.5 || visit.temperature < 36.0 ? 'text-rose-600 font-semibold' : 'text-slate-600'}>
                          {visit.temperature}
                        </span>
                      </td>
                      <td className="p-4">{visit.condition}</td>
                      <td className="p-4">
                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                          visit.temperature > 38 || visit.heartRate > 100 || visit.heartRate < 55
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-green-100 text-green-700'
                        }`}>
                          {visit.temperature > 38 || visit.heartRate > 100 || visit.heartRate < 55 ? 'Critical' : 'Normal'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Medical Notes Section */}
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Medical Notes</h3>
          <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
            <p className="text-sm text-slate-600">
              {isCritical 
                ? "⚠️ Patient requires immediate medical attention. Abnormal vitals detected. Please schedule a follow-up consultation."
                : "✓ Patient vitals are within normal ranges. Continue with standard monitoring protocol."
              }
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-end">
          <button className="px-6 py-2 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50 transition">
            Download Report
          </button>
          <button className="px-6 py-2 bg-blue-900 text-white rounded-lg text-sm font-semibold hover:bg-blue-800 transition">
            Schedule Follow-up
          </button>
        </div>

      </div>
    </div>
  );
}