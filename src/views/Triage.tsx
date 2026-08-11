import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDb } from '../context/DbContext';

interface TriagePatient {
  id: string;
  name: string;
  age: number;
  gender: string;
  vitals: {
    bloodPressure: string;
    heartRate: number;
    temperature: number;
    spo2: number;
  };
  severity: 'Emergent' | 'Urgent' | 'Non-Urgent';
  symptoms: string;
  arrivalTime: string;
}

export default function Triage() {
  const { execQuery, runStmt, dbVersion, isDbReady } = useDb();
  const [queue, setQueue] = useState<TriagePatient[]>([]);

  useEffect(() => {
    if (!isDbReady) return;
    const rawCases = execQuery<any>('SELECT * FROM triage_cases ORDER BY triageTime DESC');
    const mapped: TriagePatient[] = rawCases.map((c) => {
      let vitalsObj = { bloodPressure: '120/80', heartRate: 80, temperature: 36.6, spo2: 98 };
      try {
        if (c.vitalSigns) {
          const parsed = JSON.parse(c.vitalSigns);
          vitalsObj = {
            bloodPressure: parsed.bp || parsed.bloodPressure || '120/80',
            heartRate: parsed.heartRate || 80,
            temperature: parsed.temp || parsed.temperature || 36.6,
            spo2: parsed.oxygenSat || parsed.spo2 || 98
          };
        }
      } catch (e) {}

      let severity: TriagePatient['severity'] = 'Non-Urgent';
      if (c.priorityLevel?.includes('RED') || c.severityScore >= 4) severity = 'Emergent';
      else if (c.priorityLevel?.includes('YELLOW') || c.severityScore >= 2) severity = 'Urgent';

      return {
        id: c.id,
        name: c.patientName,
        age: c.age || 30,
        gender: c.gender || 'Male',
        vitals: vitalsObj,
        severity: severity,
        symptoms: c.primaryComplaint || c.notes || 'Intake assessment',
        arrivalTime: c.triageTime || 'Just now'
      };
    });
    setQueue(mapped);
  }, [isDbReady, dbVersion]);

  // Form State for New Intake
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: 'Male',
    bp: '',
    hr: '',
    temp: '',
    spo2: '',
    severity: 'Non-Urgent' as TriagePatient['severity'],
    symptoms: ''
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.age) return;

    const now = new Date();
    const timeString = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const newId = `TRG-${Math.floor(100 + Math.random() * 900)}`;

    const vitalSignsObj = {
      bp: formData.bp || 'N/A',
      heartRate: parseInt(formData.hr) || 0,
      temp: parseFloat(formData.temp) || 36.5,
      oxygenSat: parseInt(formData.spo2) || 98
    };

    let severityScore = 1;
    let priorityLevel = 'GREEN - Non-Urgent';
    if (formData.severity === 'Emergent') {
      severityScore = 5;
      priorityLevel = 'RED - Emergency';
    } else if (formData.severity === 'Urgent') {
      severityScore = 3;
      priorityLevel = 'YELLOW - Urgent';
    }

    await runStmt(
      `INSERT INTO triage_cases (id, patientId, patientName, age, gender, vitalSigns, primaryComplaint, severityScore, priorityLevel, status, assignedTo, triageTime, notes, history)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        newId,
        `STU-${Math.floor(1000 + Math.random() * 9000)}`,
        formData.name,
        parseInt(formData.age),
        formData.gender,
        JSON.stringify(vitalSignsObj),
        formData.symptoms || 'Intake examination',
        severityScore,
        priorityLevel,
        'Active Assessment',
        'Triage Nurse',
        timeString,
        formData.symptoms,
        'No prior records'
      ]
    );

    // Reset Form
    setFormData({
      name: '',
      age: '',
      gender: 'Male',
      bp: '',
      hr: '',
      temp: '',
      spo2: '',
      severity: 'Non-Urgent',
      symptoms: ''
    });
  };

  const getSeverityBadgeColor = (severity: TriagePatient['severity']) => {
    switch (severity) {
      case 'Emergent': return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800';
      case 'Urgent': return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800';
      default: return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans p-6 transition-colors duration-300">
      <main className="max-w-7xl mx-auto space-y-6">
        
        {/* Navigation Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Emergency Triage & Intake</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              FUGA Clinic Assessment & Severity Tier Assignment
            </p>
          </div>
          <Link 
            to="/" 
            className="w-fit bg-blue-900 dark:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-800 dark:hover:bg-blue-600 transition shadow-sm"
          >
            ← Back to Dashboard
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Vitals Intake Form */}
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden h-fit">
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-700/50 border-b border-slate-100 dark:border-slate-700">
              <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Patient Intake Registration</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Log vitals and instantly compute case priority</p>
            </div>
            
            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Full Name</label>
                <input required type="text" name="name" value={formData.name} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-transparent text-sm focus:outline-none focus:border-blue-500" placeholder="e.g. John Doe" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Age</label>
                  <input required type="number" name="age" value={formData.age} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-transparent text-sm focus:outline-none focus:border-blue-500" placeholder="Years" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Gender</label>
                  <select name="gender" value={formData.gender} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-sm focus:outline-none focus:border-blue-500">
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">BP (mmHg)</label>
                  <input type="text" name="bp" value={formData.bp} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-transparent text-sm focus:outline-none focus:border-blue-500" placeholder="120/80" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Heart Rate (bpm)</label>
                  <input type="number" name="hr" value={formData.hr} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-transparent text-sm focus:outline-none focus:border-blue-500" placeholder="75" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Temp (°C)</label>
                  <input type="number" step="0.1" name="temp" value={formData.temp} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-transparent text-sm focus:outline-none focus:border-blue-500" placeholder="36.8" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">SpO2 (%)</label>
                  <input type="number" name="spo2" value={formData.spo2} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-transparent text-sm focus:outline-none focus:border-blue-500" placeholder="98" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Triage Classification</label>
                <select name="severity" value={formData.severity} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-sm font-semibold focus:outline-none focus:border-blue-500">
                  <option value="Non-Urgent">🟢 Non-Urgent (Standard Wait)</option>
                  <option value="Urgent">🟡 Urgent (Delayed Action)</option>
                  <option value="Emergent">🔴 Emergent (Immediate Danger)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 dark:text-slate-400 mb-1">Presenting Complaints</label>
                <textarea rows={3} name="symptoms" value={formData.symptoms} onChange={handleInputChange} className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-transparent text-sm focus:outline-none focus:border-blue-500" placeholder="Describe clinical indications..." />
              </div>

              <button type="submit" className="w-full py-2.5 bg-blue-900 dark:bg-blue-700 text-white font-bold rounded-lg text-sm shadow-sm hover:bg-blue-800 dark:hover:bg-blue-600 transition">
                Admit to Emergency Queue
              </button>
            </form>
          </div>

          {/* Active Triage Queue Monitor */}
          <div className="lg:grid-cols-1 lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-slate-50 dark:bg-slate-700/50 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-800 dark:text-white">Active Triage Waitlist</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Prioritized by urgency index parameters</p>
              </div>
              <span className="bg-blue-100 text-blue-900 text-xs font-bold px-2.5 py-1 rounded-full dark:bg-blue-900/40 dark:text-blue-300">
                {queue.length} Active Beds/Cases
              </span>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-700 max-h-[580px] overflow-y-auto">
              {queue.map((patient) => (
                <div key={patient.id} className="p-6 hover:bg-slate-50/50 dark:hover:bg-slate-700/20 transition-colors">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    
                    {/* Core Identification */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-slate-400">{patient.id}</span>
                        <h3 className="font-bold text-slate-800 dark:text-white text-base">{patient.name}</h3>
                        <span className={`text-xs px-2.5 py-0.5 font-bold rounded-md border ${getSeverityBadgeColor(patient.severity)}`}>
                          {patient.severity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {patient.gender} • {patient.age} Yrs old • Checked in at <strong>{patient.arrivalTime}</strong>
                      </p>
                      <p className="text-sm text-slate-600 dark:text-slate-300 italic pt-1">
                        &ldquo;{patient.symptoms}&rdquo;
                      </p>
                    </div>

                    {/* Vitals Dashboard Matrix */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800 min-w-[280px]">
                      <div className="text-center">
                        <span className="block text-[10px] uppercase font-bold text-slate-400">BP</span>
                        <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300">{patient.vitals.bloodPressure}</span>
                      </div>
                      <div className="text-center">
                        <span className="block text-[10px] uppercase font-bold text-slate-400">Pulse</span>
                        <span className={`text-xs font-mono font-bold ${patient.vitals.heartRate > 100 ? 'text-red-500' : 'text-slate-700 dark:text-slate-300'}`}>
                          {patient.vitals.heartRate} bpm
                        </span>
                      </div>
                      <div className="text-center">
                        <span className="block text-[10px] uppercase font-bold text-slate-400">Temp</span>
                        <span className={`text-xs font-mono font-bold ${patient.vitals.temperature > 38 ? 'text-amber-500' : 'text-slate-700 dark:text-slate-300'}`}>
                          {patient.vitals.temperature}°C
                        </span>
                      </div>
                      <div className="text-center">
                        <span className="block text-[10px] uppercase font-bold text-slate-400">SpO2</span>
                        <span className={`text-xs font-mono font-bold ${patient.vitals.spo2 < 95 ? 'text-red-500 font-extrabold' : 'text-slate-700 dark:text-slate-300'}`}>
                          {patient.vitals.spo2}%
                        </span>
                      </div>
                    </div>

                  </div>
                </div>
              ))}
            </div>

          </div>

        </div>

      </main>
    </div>
  );
}