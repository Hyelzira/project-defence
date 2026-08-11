import { useState, useEffect, useRef } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import type { ChartOptions, ChartData } from 'chart.js';
import { Link } from 'react-router-dom';
import {  Activity,  Heart,  AlertTriangle,  UserPlus,  Calendar, TrendingUp, Droplets, ArrowRight, Zap, Monitor, Signal
} from 'lucide-react';

import brainImage from '../assets/brain.png';
import { useDb } from '../context/DbContext';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface HealthRecord {
  patientId: string;
  heartRate: number;
  temperature: number;
  condition: string;
  timestamp?: string;
}

interface AnalyticsState {
  total: number;
  avgHeartRate: number;
  criticalAlerts: number;
}

const MOCK_INITIAL_DATA: HealthRecord[] = [
  { patientId: "U22/CPS/1011", heartRate: 72, temperature: 36.5, condition: "Routine Check", timestamp: new Date().toISOString() },
  { patientId: "U22/MTH/1045", heartRate: 110, temperature: 37.2, condition: "Malaria/Fever", timestamp: new Date().toISOString() },
  { patientId: "U22/PHY/1089", heartRate: 52, temperature: 36.8, condition: "Hypertension Suspect", timestamp: new Date().toISOString() },
  { patientId: "U23/BIO/1023", heartRate: 88, temperature: 38.5, condition: "Malaria/Fever", timestamp: new Date().toISOString() },
  { patientId: "U21/CHM/1067", heartRate: 95, temperature: 37.0, condition: "Routine Check", timestamp: new Date().toISOString() },
  { patientId: "U22/PAD/1090", heartRate: 120, temperature: 39.1, condition: "Typhoid Symptoms", timestamp: new Date().toISOString() },
  { patientId: "U23/PHY/1045", heartRate: 68, temperature: 36.2, condition: "Routine Check", timestamp: new Date().toISOString() },
  { patientId: "U21/BCH/1067", heartRate: 45, temperature: 35.8, condition: "Other", timestamp: new Date().toISOString() },
];

// Live Vital Stats Component (with Brain Image)
const LiveVitalMonitor = () => {
  const [vitalSigns, setVitalSigns] = useState({
    heartRate: 78,
    oxygenSaturation: 98,
    bloodPressureSystolic: 118,
    bloodPressureDiastolic: 76,
    respirationRate: 16,
    temperature: 36.8
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setVitalSigns({
        heartRate: 72 + Math.floor(Math.random() * 12),
        oxygenSaturation: 96 + Math.floor(Math.random() * 3),
        bloodPressureSystolic: 115 + Math.floor(Math.random() * 10),
        bloodPressureDiastolic: 72 + Math.floor(Math.random() * 8),
        respirationRate: 14 + Math.floor(Math.random() * 4),
        temperature: 36.5 + (Math.random() * 0.8)
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
      {/* Header with live indicator */}
      <div className="relative bg-gradient-to-r from-cyan-900/30 to-purple-900/30 p-4 border-b border-slate-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-lg shadow-green-500/50"></div>
            <span className="text-xs font-mono text-green-400 tracking-wider">LIVE VITAL MONITOR</span>
          </div>
          <span className="text-[10px] text-slate-500 font-mono">REAL-TIME DATA</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50" />
      </div>

      {/* Main Brain Image Container */}
      <div className="relative p-4">
        <div className="relative rounded-xl overflow-hidden bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 flex items-center justify-center min-h-[250px]">
          <img 
            src={brainImage}
            alt="Brain Anatomy"
            className="w-full h-auto max-h-[280px] object-contain opacity-90 hover:opacity-100 transition-opacity duration-500"
            onError={(e) => {
              console.error('Failed to load brain image. Make sure the file exists at: src/assets/brain.png');
              e.currentTarget.src = 'https://via.placeholder.com/400x300?text=Brain+Image+Not+Found';
              e.currentTarget.onerror = null;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Vital Signs Overlay Cards */}
        <div className="absolute bottom-6 left-4 right-4">
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-black/60 backdrop-blur-md rounded-xl p-2 border border-cyan-500/30">
              <div className="flex items-center gap-1.5">
                <Heart size={12} className="text-rose-400" />
                <span className="text-[9px] text-slate-400">HR</span>
              </div>
              <p className="text-lg font-bold text-white font-mono">{vitalSigns.heartRate}</p>
              <span className="text-[8px] text-slate-500">BPM</span>
            </div>
            <div className="bg-black/60 backdrop-blur-md rounded-xl p-2 border border-emerald-500/30">
              <div className="flex items-center gap-1.5">
                <Droplets size={12} className="text-emerald-400" />
                <span className="text-[9px] text-slate-400">SpO₂</span>
              </div>
              <p className="text-lg font-bold text-white font-mono">{vitalSigns.oxygenSaturation}</p>
              <span className="text-[8px] text-slate-500">%</span>
            </div>
            <div className="bg-black/60 backdrop-blur-md rounded-xl p-2 border border-amber-500/30">
              <div className="flex items-center gap-1.5">
                <Activity size={12} className="text-amber-400" />
                <span className="text-[9px] text-slate-400">BP</span>
              </div>
              <p className="text-sm font-bold text-white font-mono">{vitalSigns.bloodPressureSystolic}/{vitalSigns.bloodPressureDiastolic}</p>
              <span className="text-[8px] text-slate-500">mmHg</span>
            </div>
          </div>
        </div>
      </div>

      {/* Status Indicators */}
      <div className="flex gap-1 p-2 border-t border-slate-700/50 bg-slate-800/30">
        <div className="flex-1 flex items-center justify-center gap-1 text-[8px] text-slate-400">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
          <span>Stable</span>
        </div>
        <div className="flex-1 flex items-center justify-center gap-1 text-[8px] text-slate-400">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></div>
          <span>Monitoring</span>
        </div>
        <div className="flex-1 flex items-center justify-center gap-1 text-[8px] text-slate-400">
          <div className="w-1.5 h-1.5 rounded-full bg-cyan-500"></div>
          <span>Connected</span>
        </div>
      </div>
    </div>
  );
};

export function FUGADashboard() {
  const { execQuery, runStmt, dbVersion, isDbReady } = useDb();
  const [records, setRecords] = useState<HealthRecord[]>(MOCK_INITIAL_DATA);
  const [analytics, setAnalytics] = useState<AnalyticsState>({ total: 0, avgHeartRate: 0, criticalAlerts: 0 });
  const [formData, setFormData] = useState<HealthRecord>({
    patientId: '',
    heartRate: 0,
    temperature: 0,
    condition: 'Routine Check'
  });

  useEffect(() => {
    if (!isDbReady) return;
    const loadedVitals = execQuery<any>('SELECT * FROM patient_vitals ORDER BY id DESC');
    const loadedPatients = execQuery<any>('SELECT * FROM patients ORDER BY lastVisit DESC');

    const mapped: HealthRecord[] = [];
    loadedVitals.forEach((v) => {
      mapped.push({
        patientId: v.patientId,
        heartRate: v.heartRate || 75,
        temperature: v.temp || 36.6,
        condition: v.notes || 'Routine Check',
        timestamp: v.date || new Date().toISOString()
      });
    });

    loadedPatients.forEach((p) => {
      if (!mapped.some(m => m.patientId === p.patientId)) {
        mapped.push({
          patientId: p.patientId,
          heartRate: 75,
          temperature: 36.6,
          condition: p.diagnosis || 'Routine Check',
          timestamp: p.lastVisit || new Date().toISOString()
        });
      }
    });

    if (mapped.length > 0) {
      setRecords(mapped);
      calculateAnalytics(mapped);
      setLiveTrendData({
        labels: mapped.map(r => r.patientId),
        heartRateData: mapped.map(r => r.heartRate),
        temperatureData: mapped.map(r => r.temperature)
      });
    } else {
      calculateAnalytics(MOCK_INITIAL_DATA);
    }
  }, [isDbReady, dbVersion]);
  const [liveWaveform, setLiveWaveform] = useState<number[]>(() => {
    // Initialize with a realistic ECG pattern
    const initialWave = Array(100).fill(60);
    for (let i = 0; i < 100; i++) {
      const position = i % 100;
      if (position < 15) initialWave[i] = 60 + Math.sin(position * 0.3) * 3;
      else if (position < 25) initialWave[i] = 60 + (position - 15) * 4;
      else if (position < 32) initialWave[i] = 100 - (position - 25) * 3;
      else if (position < 38) initialWave[i] = 65;
      else if (position < 42) initialWave[i] = 65 + (position - 38) * 15;
      else if (position < 45) initialWave[i] = 125 - (position - 42) * 25;
      else if (position < 50) initialWave[i] = 65 + (position - 45) * 2;
      else if (position < 65) {
        const tPos = (position - 50) / 15;
        initialWave[i] = 62 + Math.sin(tPos * Math.PI) * 12;
      }
      else if (position < 75) initialWave[i] = 60 + Math.sin((position - 65) * 0.5) * 3;
      else initialWave[i] = 59 + Math.random() * 3;
    }
    return initialWave;
  });
  const waveIndexRef = useRef(0);
  const [currentHeartRate, setCurrentHeartRate] = useState(72);
  const [, setCurrentTime] = useState(new Date());

  // === NEW: Live trending data for the Patient Vital Trends chart ===
  const [liveTrendData, setLiveTrendData] = useState<{
    labels: string[];
    heartRateData: number[];
    temperatureData: number[];
  }>(() => {
    // Initialize with the existing patient IDs and their data
    const initialLabels = MOCK_INITIAL_DATA.map(r => r.patientId);
    const initialHeartRates = MOCK_INITIAL_DATA.map(r => r.heartRate);
    const initialTemperatures = MOCK_INITIAL_DATA.map(r => r.temperature);
    return {
      labels: initialLabels,
      heartRateData: initialHeartRates,
      temperatureData: initialTemperatures
    };
  });

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const calculateAnalytics = (data: HealthRecord[]): void => {
    if (data.length === 0) {
      setAnalytics({ total: 0, avgHeartRate: 0, criticalAlerts: 0 });
      return;
    }
    const total = data.length;
    const avgHeartRate = Math.round(data.reduce((acc, row) => acc + Number(row.heartRate), 0) / total);
    const criticalAlerts = data.filter(row => 
      Number(row.temperature) > 38 || Number(row.heartRate) > 100 || Number(row.heartRate) < 55
    ).length;
    setAnalytics({ total, avgHeartRate, criticalAlerts });
  };

  useEffect(() => {
    calculateAnalytics(MOCK_INITIAL_DATA);
    
    // PROFESSIONAL ECG UPDATE - 250ms for smooth hospital monitor feel
    const interval = setInterval(() => {
      waveIndexRef.current += 1;
      setLiveWaveform((prev) => {
        const nextArray = [...prev.slice(1)];
        
        let nextVal = 60;
        const cyclePosition = waveIndexRef.current % 100;
        
        // Professional ECG waveform simulation
        if (cyclePosition < 15) {
          nextVal = 60 + Math.sin(cyclePosition * 0.3) * 2;
        } else if (cyclePosition < 25) {
          const pProgress = (cyclePosition - 15) / 10;
          nextVal = 60 + Math.sin(pProgress * Math.PI) * 8;
        } else if (cyclePosition < 32) {
          nextVal = 65 + Math.sin((cyclePosition - 25) * 0.5) * 2;
        } else if (cyclePosition < 38) {
          nextVal = 65 - (cyclePosition - 32) * 3;
        } else if (cyclePosition < 42) {
          nextVal = 50 + (cyclePosition - 38) * 20;
        } else if (cyclePosition < 45) {
          nextVal = 130 - (cyclePosition - 42) * 25;
        } else if (cyclePosition < 50) {
          nextVal = 55 + (cyclePosition - 45) * 3;
        } else if (cyclePosition < 65) {
          const tProgress = (cyclePosition - 50) / 15;
          nextVal = 62 + Math.sin(tProgress * Math.PI) * 10;
        } else if (cyclePosition < 75) {
          const uProgress = (cyclePosition - 65) / 10;
          nextVal = 60 + Math.sin(uProgress * Math.PI) * 4;
        } else {
          nextVal = 59 + Math.random() * 3;
        }
        
        const medicalNoise = (Math.random() - 0.5) * 1.2;
        nextVal = Math.max(35, Math.min(140, nextVal + medicalNoise));
        
        nextArray.push(nextVal);
        return nextArray;
      });
      
      const simulatedHR = 65 + Math.floor(Math.random() * 15);
      setCurrentHeartRate(simulatedHR);
    }, 250);
    
    return () => clearInterval(interval);
  }, []);

  // === UPDATED: Faster wavy animation with heart monitor flow effect ===
  useEffect(() => {
    let frameId: number;
    let lastUpdate = 0;
    const updateInterval = 150; // Faster updates (150ms for smoother flow)

    const updateTrendData = (timestamp: number) => {
      if (timestamp - lastUpdate >= updateInterval) {
        setLiveTrendData((prev) => {
          const baseHeartRate = 75;
          const baseTemperature = 36.8;
          
          // Faster wave oscillations for more dynamic movement
          const time = Date.now();
          const waveFactor = Math.sin(time / 1800) * 12 + Math.sin(time / 900) * 5;
          const waveFactorTemp = Math.sin(time / 2200 + 0.7) * 0.8 + Math.sin(time / 1100 + 0.3) * 0.4;
          
          // Create new data points with pronounced wave pattern
          const newHeartRates = prev.heartRateData.map((_val, index) => {
            // Each point has its own phase offset for flowing effect
            const phaseOffset = index * 0.6;
            const individualWave = Math.sin(index * 0.7 + time / 1500 + phaseOffset) * 7;
            const sharpWave = Math.sin(index * 1.2 + time / 800) * 4; // Faster sharp spikes
            
            let value = baseHeartRate + waveFactor + individualWave + sharpWave;
            
            // Add occasional "heartbeat" spikes for realism
            const heartbeatPhase = (time / 600 + index * 0.3) % 1;
            if (heartbeatPhase > 0.9 && heartbeatPhase < 0.95) {
              value += 15 * Math.sin((heartbeatPhase - 0.9) / 0.05 * Math.PI);
            }
            
            // Add small random variation
            value += (Math.random() - 0.5) * 1.5;
            
            return Math.round(Math.max(50, Math.min(115, value)));
          });
          
          const newTemperatures = prev.temperatureData.map((_val, index) => {
            const phaseOffset = index * 0.4;
            const individualWave = Math.sin(index * 0.4 + time / 2000 + phaseOffset) * 0.4;
            const slowWave = Math.sin(index * 0.2 + time / 3000) * 0.3;
            
            let value = baseTemperature + waveFactorTemp + individualWave + slowWave;
            value += (Math.random() - 0.5) * 0.15;
            
            return Math.round(Math.max(35.2, Math.min(38.8, value)) * 10) / 10;
          });
          
          return {
            labels: prev.labels,
            heartRateData: newHeartRates,
            temperatureData: newTemperatures
          };
        });
        
        lastUpdate = timestamp;
      }
      
      frameId = requestAnimationFrame(updateTrendData);
    };
    
    frameId = requestAnimationFrame(updateTrendData);
    
    return () => {
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, []);

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>): void => {
    const { id, value } = e.target;
    setFormData((prev) => ({ 
      ...prev, 
      [id]: id === 'heartRate' || id === 'temperature' ? Number(value) : value 
    }));
  };

  const handleFormSubmit = async (e: FormEvent<HTMLFormElement>): Promise<void> => {
    e.preventDefault();
    if (!formData.patientId || !formData.heartRate || !formData.temperature) return;

    const todayStr = new Date().toISOString().split('T')[0];

    await runStmt(
      `INSERT INTO patient_vitals (patientId, date, bp, heartRate, temp, respRate, oxygenSat, weight, bmi, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        formData.patientId.trim(),
        todayStr,
        '120/80',
        formData.heartRate,
        formData.temperature,
        16,
        98,
        70,
        22,
        formData.condition
      ]
    );

    await runStmt(
      `INSERT INTO patients (id, patientId, name, age, gender, phone, email, bloodGroup, allergies, status, admissionDate, lastVisit, roomNumber, primaryDoctor, diagnosis)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(patientId) DO UPDATE SET lastVisit = excluded.lastVisit, diagnosis = excluded.diagnosis`,
      [
        `P-${Date.now()}`,
        formData.patientId.trim(),
        formData.patientId.trim(),
        22,
        'Male',
        '+234 800 000 0000',
        `${formData.patientId.trim().toLowerCase()}@fug.edu.ng`,
        'O+',
        'None',
        'Outpatient',
        todayStr,
        todayStr,
        'N/A',
        'Duty Doctor',
        formData.condition
      ]
    );

    setFormData({ patientId: '', heartRate: 0, temperature: 0, condition: 'Routine Check' });
    alert(`✅ Patient ${formData.patientId} vitals recorded into SQLite successfully!`);
  };

  // Use live trend data for the chart
  const chartData: ChartData<'line'> = {
    labels: liveTrendData.labels,
    datasets: [
      {
        label: 'Heart Rate (BPM)',
        data: liveTrendData.heartRateData,
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.08)',
        fill: true,
        tension: 0.3,
        pointRadius: 2.5,
        pointHoverRadius: 6,
        pointBackgroundColor: '#06b6d4',
        pointBorderColor: '#ffffff',
        borderWidth: 2.5,
      },
      {
        label: 'Temperature (°C)',
        data: liveTrendData.temperatureData,
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.08)',
        fill: true,
        tension: 0.3,
        pointRadius: 2.5,
        pointHoverRadius: 6,
        pointBackgroundColor: '#f59e0b',
        pointBorderColor: '#ffffff',
        borderWidth: 2.5,
      }
    ]
  };

  const chartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 100, // Faster animation for smoother transitions
    },
    plugins: {
      legend: {
        position: 'top',
        labels: { color: '#94a3b8', usePointStyle: true, boxWidth: 8 }
      },
      tooltip: { mode: 'index', intersect: false, backgroundColor: '#1e293b', titleColor: '#f1f5f9', bodyColor: '#94a3b8' }
    },
    scales: {
      x: { 
        grid: { color: '#1e293b' }, 
        ticks: { color: '#64748b', maxRotation: 45, minRotation: 45 } 
      },
      y: { 
        grid: { color: '#1e293b' }, 
        ticks: { color: '#94a3b8' }, 
        title: { display: true, text: 'BPM', color: '#94a3b8' },
        min: 45,
        max: 125
      },
      y1: { 
        position: 'right', 
        grid: { drawOnChartArea: false }, 
        ticks: { color: '#f59e0b' }, 
        title: { display: true, text: '°C', color: '#f59e0b' },
        min: 34.5,
        max: 39.5
      }
    }
  };

  const liveChartData: ChartData<'line'> = {
    labels: Array(100).fill(''),
    datasets: [{
      label: 'ECG Signal',
      data: liveWaveform,
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.03)',
      borderWidth: 2,
      pointRadius: 0,
      tension: 0.15,
      fill: true,
    }]
  };

  const liveChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 0 },
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: { 
      x: { display: false }, 
      y: { 
        min: 35, 
        max: 145, 
        grid: { color: '#1e293b', lineWidth: 0.5 }, 
        ticks: { 
          display: true, 
          color: '#475569', 
          stepSize: 20,
          callback: (val) => `${val}`
        },
        title: { display: true, text: 'mV', color: '#475569', font: { size: 8 } }
      } 
    }
  };

  const statsCards = [
    { title: 'Total Check-ins', value: analytics.total, icon: UserPlus, color: 'from-cyan-500 to-cyan-600', bgGlow: 'rgba(6, 182, 212, 0.15)' },
    { title: 'Avg. Heart Rate', value: `${analytics.avgHeartRate} bpm`, icon: Heart, color: 'from-emerald-500 to-emerald-600', bgGlow: 'rgba(16, 185, 129, 0.15)' },
    { title: 'Critical Alerts', value: analytics.criticalAlerts, icon: AlertTriangle, color: 'from-rose-500 to-rose-600', bgGlow: 'rgba(239, 68, 68, 0.15)' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <main className="max-w-[1600px] mx-auto p-6">
        <div className="space-y-6">
          
          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {statsCards.map((stat, idx) => {
              const Icon = stat.icon;
              return (
                <div key={idx} className="relative group overflow-hidden bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-slate-800 p-5 transition-all duration-300 hover:scale-[1.02]" style={{ boxShadow: `0 0 20px ${stat.bgGlow}` }}>
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />
                  <div className="relative flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-400 font-medium">{stat.title}</p>
                      <p className="text-2xl md:text-3xl font-bold text-white mt-1 tracking-tight">{stat.value}</p>
                    </div>
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.color} bg-opacity-20`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live Telemetry Row - Professional ECG Monitor */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Professional ECG Waveform Monitor */}
            <div className="bg-slate-900/80 backdrop-blur-sm rounded-xl border border-slate-700 overflow-hidden shadow-xl">
              {/* ECG Monitor Header */}
              <div className="bg-gradient-to-r from-slate-800 to-slate-800/50 px-4 py-2 border-b border-slate-700 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <Monitor size={12} className="text-emerald-400" />
                    <span className="text-[10px] font-mono text-emerald-400 tracking-wider">LEAD II</span>
                  </div>
                  <div className="h-3 w-px bg-slate-600" />
                  <div className="flex items-center gap-1.5">
                    <Signal size={10} className="text-cyan-400" />
                    <span className="text-[9px] font-mono text-slate-400">25 mm/s</span>
                  </div>
                  <div className="h-3 w-px bg-slate-600" />
                  <div className="flex items-center gap-1.5">
                    <Zap size={10} className="text-amber-400" />
                    <span className="text-[9px] font-mono text-slate-400">10 mm/mV</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-lg shadow-emerald-500/50"></div>
                    <span className="text-[9px] font-mono text-emerald-400">RECORDING</span>
                  </div>
                  <div className="bg-black/40 rounded-lg px-2 py-0.5">
                    <span className="text-[11px] font-mono text-emerald-400 font-bold">
                      {currentHeartRate} <span className="text-[8px] text-slate-500">BPM</span>
                    </span>
                  </div>
                </div>
              </div>
              
              {/* ECG Graph Container */}
              <div className="relative p-4 bg-slate-950/50">
                <div className="relative h-48 w-full">
                  <Line data={liveChartData} options={liveChartOptions} />
                </div>
                {/* Grid overlay lines for medical feel */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-1/4 left-0 right-0 h-px bg-slate-700/30"></div>
                  <div className="absolute top-2/4 left-0 right-0 h-px bg-slate-700/30"></div>
                  <div className="absolute top-3/4 left-0 right-0 h-px bg-slate-700/30"></div>
                </div>
              </div>
              
              {/* ECG Footer Stats */}
              <div className="bg-slate-800/30 px-4 py-1.5 border-t border-slate-700/50 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <span className="text-[8px] text-slate-500">PR:</span>
                    <span className="text-[9px] font-mono text-slate-300">120ms</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[8px] text-slate-500">QRS:</span>
                    <span className="text-[9px] font-mono text-slate-300">80ms</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-[8px] text-slate-500">QT:</span>
                    <span className="text-[9px] font-mono text-slate-300">360ms</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-3 bg-gradient-to-r from-emerald-500/20 to-emerald-500/5 rounded"></div>
                  <span className="text-[8px] text-slate-500">Filtered</span>
                </div>
              </div>
            </div>

            {/* Live Vital Monitor with Brain Image */}
            <LiveVitalMonitor />
          </div>

          {/* Patient Vital Trends Chart - FASTER WAVY ANIMATION */}
          <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl border border-slate-800 p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TrendingUp size={15} className="text-cyan-400" />
                <h3 className="text-lg font-semibold text-slate-200">
                  Patient Vital Trends
                </h3>
                <span className="ml-2 flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-[10px] font-mono text-green-400/70">LIVE</span>
                </span>
              </div>
              <span className="text-xs text-slate-500">Last {liveTrendData.labels.length} records • real-time flow</span>
            </div>
            <div className="relative h-70 w-full">
              {liveTrendData.labels.length > 0 ? (
                <Line data={chartData} options={chartOptions} />
              ) : (
                <div className="flex items-center justify-center h-full text-slate-500">No data available</div>
              )}
            </div>
          </div>

          {/* Recent Records Table and Form - Two column layout */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Records Table - Takes 2/3 of space */}
            <div className="lg:col-span-2">
              <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-slate-800 overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-800">
                  <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                    <Calendar size={15} className="text-cyan-400" />
                    Recent Patient Records
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-800/50 border-b border-slate-800">
                        <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Patient ID</th>
                        <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Heart Rate</th>
                        <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Temperature</th>
                        <th className="p-4 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Condition</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      {records.slice(0, 5).map((record, idx) => (
                        <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                          <td className="p-4 font-mono text-xs text-slate-300">{record.patientId}</td>
                          <td className="p-4">
                            <span className={`font-mono font-semibold ${record.heartRate > 100 || record.heartRate < 55 ? 'text-rose-400' : 'text-emerald-400'}`}>
                              {record.heartRate} BPM
                            </span>
                          </td>
                          <td className="p-4">
                            <span className={`font-mono ${record.temperature > 38 ? 'text-rose-400' : 'text-slate-300'}`}>
                              {record.temperature}°C
                            </span>
                          </td>
                          <td className="p-4">
                            <span className="text-sm text-slate-300">{record.condition}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {records.length > 5 && (
                  <div className="p-4 border-t border-slate-800 text-center">
                    <Link to="/history" className="text-cyan-400 text-sm hover:text-cyan-300 transition flex items-center justify-center gap-1">
                      View all {records.length} records <ArrowRight size={14} />
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Form Section - Takes 1/3 of space */}
            <div className="lg:col-span-1">
              <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-slate-800 p-6">
                <h3 className="text-lg font-bold text-slate-200 mb-4 flex items-center gap-2">
                  <UserPlus size={15} className="text-cyan-400" />
                  Log New Patient Vitals
                </h3>
                
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Student / Staff ID</label>
                    <input 
                      type="text" id="patientId" required value={formData.patientId} onChange={handleInputChange}
                      placeholder="e.g., U23/CPS/1011" 
                      className="w-full px-2 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-slate-200 placeholder:text-slate-500 transition-all"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Heart Rate</label>
                      <input 
                        type="number" id="heartRate" required value={formData.heartRate || ''} onChange={handleInputChange}
                        placeholder="72" 
                        className="w-full px-2 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-slate-200 placeholder:text-slate-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Temperature</label>
                      <input 
                        type="number" step="0.1" id="temperature" required value={formData.temperature || ''} onChange={handleInputChange}
                        placeholder="34.8" 
                        className="w-full px-2 py-2.5 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-slate-200 placeholder:text-slate-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-1">Primary Symptom / Condition</label>
                    <select 
                      id="condition" value={formData.condition} onChange={handleInputChange}
                      className="w-full px-2 py-2.3 bg-slate-800/50 border border-slate-700 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 text-slate-200"
                    >
                      <option value="Routine Check">Routine Check</option>
                      <option value="Malaria/Fever">Malaria / Fever</option>
                      <option value="Typhoid Symptoms">Typhoid Symptoms</option>
                      <option value="Hypertension Suspect">Hypertension Suspect</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <button type="submit" className="w-full bg-gradient-to-r from-cyan-600 to-cyan-700 hover:from-cyan-500 hover:to-cyan-600 text-white py-2 rounded-lg font-semibold text-sm transition-all duration-300 shadow-lg shadow-cyan-600/20">
                    Record to Database
                  </button>
                </form>

                <div className="mt-4 p-3 bg-slate-800/30 rounded-xl text-xs text-slate-500 text-center flex items-center justify-center gap-2">
                  <span>📝</span> Data is stored locally. Backend API will be connected soon.
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}