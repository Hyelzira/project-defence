import { useState, useEffect, useRef } from 'react';
import type { ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import {  Search,  ArrowLeft,  Database,  AlertTriangle,  Activity, Download, Filter, ChevronLeft, ChevronRight, TrendingUp, TrendingDown, User, Thermometer, Heart, Clock, FileText, Printer, Eye, Plus, X, Stethoscope, Ambulance, Calendar as CalendarIcon, MessageSquare, Shield, Wind, Edit, Save, ChevronDown
} from 'lucide-react';

// Import the setGlobalHistorySetter from BedManagement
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
  vitalsDate?: string;
}

import { useDb } from '../context/DbContext';

export function PatientHistory() {
  const { execQuery, runStmt, dbVersion, isDbReady } = useDb();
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
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editRecord, setEditRecord] = useState<Partial<HealthRecord>>({});
  const [showExportDropdown, setShowExportDropdown] = useState<boolean>(false);
  const [showDownloadDropdown, setShowDownloadDropdown] = useState<boolean>(false);
  const exportDropdownRef = useRef<HTMLDivElement>(null);
  const downloadDropdownRef = useRef<HTMLDivElement>(null);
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

  // Register the setter for BedManagement to sync records
  useEffect(() => {
    setGlobalHistorySetter(setRecords);
  }, []);

  // Load records from database
  useEffect(() => {
    if (!isDbReady) return;

    // Get patients from the patients table
    const dbPatients = execQuery<any>('SELECT * FROM patients');
    
    // Get vitals from the patient_vitals table
    const dbVitals = execQuery<any>('SELECT * FROM patient_vitals ORDER BY id DESC');

    // Create a map of patientId to their latest vitals
    const vitalsMap = new Map<string, any>();
    dbVitals.forEach((v: any) => {
      if (!vitalsMap.has(v.patientId)) {
        vitalsMap.set(v.patientId, v);
      }
    });

    // Merge patient data with vitals data
    const mapped: HealthRecord[] = dbPatients.map((p: any, idx: number) => {
      const vitals = vitalsMap.get(p.patientId);
      
      return {
        id: p.id || `P-${idx}`,
        patientId: p.patientId,
        patientName: p.name || p.patientId,
        heartRate: vitals?.heartRate || 75,
        temperature: vitals?.temp || 36.6,
        bloodPressureSystolic: vitals?.bp ? parseInt(vitals.bp.split('/')[0]) : 120,
        bloodPressureDiastolic: vitals?.bp ? parseInt(vitals.bp.split('/')[1]) : 80,
        condition: vitals?.notes || p.diagnosis || 'Routine Check',
        natureOfEmergency: p.status === 'Inpatient' ? `Admitted in ${p.roomNumber || 'Ward'}` : 'Routine Visit',
        doctorNeeded: p.primaryDoctor,
        department: p.status === 'Inpatient' ? 'Inpatient Ward' : 'Outpatient',
        doctor: p.primaryDoctor,
        notes: `Allergies: ${p.allergies || 'None'}. Blood Group: ${p.bloodGroup || 'Unknown'}. Phone: ${p.phone || 'N/A'}`,
        timestamp: p.lastVisit || new Date().toISOString(),
        status: p.status?.toLowerCase() === 'inpatient' ? 'active' : 'treated',
        contactNumber: p.phone,
        diagnosis: p.diagnosis,
        admissionDate: p.admissionDate,
        bedNumber: p.roomNumber,
        ward: p.ward,
        oxygenSaturation: vitals?.oxygenSat || 98,
        respiratoryRate: vitals?.respRate || 16,
        vitalsDate: vitals?.date || p.lastVisit
      };
    });

    // If there are vitals for patients not in the patients table, add them too
    dbVitals.forEach((v: any) => {
      if (!mapped.some(m => m.patientId === v.patientId)) {
        mapped.push({
          id: `V-${Date.now()}-${v.id}`,
          patientId: v.patientId,
          patientName: v.patientId, // Use ID as name if not in patients table
          heartRate: v.heartRate || 75,
          temperature: v.temp || 36.6,
          bloodPressureSystolic: v.bp ? parseInt(v.bp.split('/')[0]) : 120,
          bloodPressureDiastolic: v.bp ? parseInt(v.bp.split('/')[1]) : 80,
          condition: v.notes || 'Routine Check',
          natureOfEmergency: 'Routine Visit',
          doctorNeeded: 'Duty Doctor',
          department: 'Outpatient',
          doctor: 'Duty Doctor',
          notes: `Vitals recorded on ${v.date || 'N/A'}`,
          timestamp: v.date || new Date().toISOString(),
          status: 'treated',
          oxygenSaturation: v.oxygenSat || 98,
          respiratoryRate: v.respRate || 16,
          vitalsDate: v.date
        });
      }
    });

    // Sort by timestamp (most recent first)
    mapped.sort((a, b) => {
      const dateA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
      const dateB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
      return dateB - dateA;
    });

    setRecords(mapped);
    setLoading(false);
  }, [isDbReady, dbVersion, execQuery]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (exportDropdownRef.current && !exportDropdownRef.current.contains(event.target as Node)) {
        setShowExportDropdown(false);
      }
      if (downloadDropdownRef.current && !downloadDropdownRef.current.contains(event.target as Node)) {
        setShowDownloadDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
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

  // Export Functions
  const handleExport = (format: 'csv' | 'json' | 'pdf' | 'excel') => {
    const data = filteredRecords.map(record => ({
      'Patient ID': record.patientId,
      'Patient Name': record.patientName,
      'Heart Rate (BPM)': record.heartRate,
      'Temperature (°C)': record.temperature,
      'Blood Pressure': record.bloodPressureSystolic ? `${record.bloodPressureSystolic}/${record.bloodPressureDiastolic}` : 'N/A',
      'Condition': record.condition,
      'Emergency': record.natureOfEmergency || 'N/A',
      'Department': record.department || 'General',
      'Doctor': record.doctor || 'Pending',
      'Status': record.status || 'Treated',
      'Bed Number': record.bedNumber || 'N/A',
      'Ward': record.ward || 'N/A',
      'Date': record.timestamp ? new Date(record.timestamp).toLocaleDateString() : 'N/A'
    }));

    switch (format) {
      case 'csv':
        exportCSV(data);
        break;
      case 'json':
        exportJSON(data);
        break;
      case 'pdf':
        exportPDF(data);
        break;
      case 'excel':
        exportExcel(data);
        break;
    }
    setShowExportDropdown(false);
  };

  const exportCSV = (data: any[]) => {
    if (data.length === 0) {
      alert('No records to export');
      return;
    }
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => {
        const value = String(row[header] || '');
        return `"${value.replace(/"/g, '""')}"`;
      }).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `patient_records_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportJSON = (data: any[]) => {
    if (data.length === 0) {
      alert('No records to export');
      return;
    }
    const jsonContent = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `patient_records_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportPDF = (data: any[]) => {
    if (data.length === 0) {
      alert('No records to export');
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to export PDF');
      return;
    }
    const tableHTML = `
      <html>
        <head>
          <title>Patient Records Export</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #1a1a2e; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background: #1a1a2e; color: white; padding: 10px; text-align: left; }
            td { padding: 8px; border-bottom: 1px solid #ddd; }
            .header { margin-bottom: 20px; }
            .stats { background: #f5f5f5; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Patient Records Export</h1>
            <p>Exported on: ${new Date().toLocaleString()}</p>
          </div>
          <div class="stats">
            <p><strong>Total Records:</strong> ${data.length}</p>
            <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
          </div>
          <table>
            <thead>
              <tr>
                ${Object.keys(data[0]).map(key => `<th>${key}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${data.map(row => `
                <tr>
                  ${Object.values(row).map(value => `<td>${value}</td>`).join('')}
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `;
    printWindow.document.write(tableHTML);
    printWindow.document.close();
    printWindow.print();
  };

  const exportExcel = (data: any[]) => {
    if (data.length === 0) {
      alert('No records to export');
      return;
    }
    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => {
        const value = String(row[header] || '');
        return `"${value.replace(/"/g, '""')}"`;
      }).join(','))
    ].join('\n');

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `patient_records_${new Date().toISOString().split('T')[0]}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Download Functions
  const handleDownload = (type: 'summary' | 'detailed' | 'emergency' | 'vitals') => {
    switch (type) {
      case 'summary':
        downloadSummary();
        break;
      case 'detailed':
        downloadDetailed();
        break;
      case 'emergency':
        downloadEmergency();
        break;
      case 'vitals':
        downloadVitals();
        break;
    }
    setShowDownloadDropdown(false);
  };

  const downloadSummary = () => {
    const summaryData = {
      'Total Records': totalCases,
      'Active Emergencies': activeEmergencies,
      'Critical Cases': criticalCases,
      'Average Heart Rate': `${avgHeartRate} BPM`,
      'Departments': Array.from(new Set(records.map(r => r.department))).filter(Boolean),
      'Generated': new Date().toLocaleString(),
      'Filtered Records': filteredRecords.length
    };

    const text = Object.entries(summaryData)
      .map(([key, value]) => `${key}: ${value}`)
      .join('\n');
    
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `summary_report_${new Date().toISOString().split('T')[0]}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const downloadDetailed = () => {
    const detailedData = filteredRecords.map(record => ({
      'Patient ID': record.patientId,
      'Name': record.patientName,
      'Heart Rate': `${record.heartRate} BPM`,
      'Temperature': `${record.temperature}°C`,
      'BP': record.bloodPressureSystolic ? `${record.bloodPressureSystolic}/${record.bloodPressureDiastolic} mmHg` : 'N/A',
      'Condition': record.condition,
      'Emergency': record.natureOfEmergency || 'N/A',
      'Department': record.department || 'General',
      'Doctor': record.doctor || 'Pending',
      'Status': record.status || 'Treated',
      'Bed': record.bedNumber || 'N/A',
      'Ward': record.ward || 'N/A',
      'Date': record.timestamp ? new Date(record.timestamp).toLocaleDateString() : 'N/A',
      'Notes': record.notes || 'N/A'
    }));

    let text = `=== DETAILED PATIENT REPORT ===\n`;
    text += `Generated: ${new Date().toLocaleString()}\n`;
    text += `Total Records: ${detailedData.length}\n`;
    text += `${'='.repeat(80)}\n\n`;

    detailedData.forEach((record, index) => {
      text += `--- Record ${index + 1} ---\n`;
      Object.entries(record).forEach(([key, value]) => {
        text += `${key}: ${value}\n`;
      });
      text += `\n${'-'.repeat(80)}\n\n`;
    });

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `detailed_report_${new Date().toISOString().split('T')[0]}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const downloadEmergency = () => {
    const emergencyRecords = filteredRecords.filter(r => r.status === 'active' || 
      Number(r.temperature) > 38 || Number(r.heartRate) > 100 || Number(r.heartRate) < 55);

    if (emergencyRecords.length === 0) {
      alert('No emergency cases found');
      return;
    }

    let text = `=== EMERGENCY CASES REPORT ===\n`;
    text += `Generated: ${new Date().toLocaleString()}\n`;
    text += `Total Emergency Cases: ${emergencyRecords.length}\n`;
    text += `${'='.repeat(80)}\n\n`;

    emergencyRecords.forEach((record, index) => {
      text += `--- Emergency Case ${index + 1} ---\n`;
      text += `Patient: ${record.patientName} (${record.patientId})\n`;
      text += `Condition: ${record.condition}\n`;
      text += `Heart Rate: ${record.heartRate} BPM ${record.heartRate > 100 ? '⚠️ HIGH' : record.heartRate < 55 ? '⚠️ LOW' : ''}\n`;
      text += `Temperature: ${record.temperature}°C ${record.temperature > 38 ? '⚠️ FEVER' : ''}\n`;
      text += `Emergency: ${record.natureOfEmergency || 'N/A'}\n`;
      text += `Department: ${record.department || 'General'}\n`;
      text += `Doctor: ${record.doctor || 'Pending'}\n`;
      text += `Status: ${record.status || 'Active'}\n`;
      if (record.bedNumber) text += `Bed: ${record.bedNumber}\n`;
      if (record.ward) text += `Ward: ${record.ward}\n`;
      text += `\n${'-'.repeat(80)}\n\n`;
    });

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `emergency_report_${new Date().toISOString().split('T')[0]}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const downloadVitals = () => {
    if (filteredRecords.length === 0) {
      alert('No records available');
      return;
    }

    const avgTemp = filteredRecords.reduce((acc, r) => acc + r.temperature, 0) / filteredRecords.length;
    const avgSysBP = filteredRecords.reduce((acc, r) => acc + (r.bloodPressureSystolic || 0), 0) / filteredRecords.length;
    const avgDiaBP = filteredRecords.reduce((acc, r) => acc + (r.bloodPressureDiastolic || 0), 0) / filteredRecords.length;
    const avgO2 = filteredRecords.reduce((acc, r) => acc + (r.oxygenSaturation || 0), 0) / filteredRecords.length;
    const avgResp = filteredRecords.reduce((acc, r) => acc + (r.respiratoryRate || 0), 0) / filteredRecords.length;

    let text = `=== VITALS SUMMARY REPORT ===\n`;
    text += `Generated: ${new Date().toLocaleString()}\n`;
    text += `Total Records Analyzed: ${filteredRecords.length}\n`;
    text += `${'='.repeat(80)}\n\n`;
    text += `Average Heart Rate: ${avgHeartRate} BPM\n`;
    text += `Average Temperature: ${avgTemp.toFixed(1)}°C\n`;
    text += `Average Blood Pressure: ${avgSysBP.toFixed(0)}/${avgDiaBP.toFixed(0)} mmHg\n`;
    text += `Average O2 Saturation: ${avgO2.toFixed(1)}%\n`;
    text += `Average Respiratory Rate: ${avgResp.toFixed(1)} breaths/min\n`;
    text += `\nCritical Cases: ${criticalCases}\n`;
    text += `Active Emergencies: ${activeEmergencies}\n`;
    text += `\n${'-'.repeat(80)}\n\n`;
    
    text += `--- Individual Vitals ---\n`;
    filteredRecords.forEach((record, index) => {
      text += `${index + 1}. ${record.patientName} (${record.patientId}): HR ${record.heartRate} BPM | Temp ${record.temperature}°C`;
      if (record.bloodPressureSystolic) text += ` | BP ${record.bloodPressureSystolic}/${record.bloodPressureDiastolic}`;
      if (record.oxygenSaturation) text += ` | SpO₂ ${record.oxygenSaturation}%`;
      if (record.respiratoryRate) text += ` | Resp ${record.respiratoryRate}`;
      text += `\n`;
    });

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `vitals_report_${new Date().toISOString().split('T')[0]}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAddRecord = async () => {
    if (!newRecord.patientName || !newRecord.patientId) {
      alert('Please fill in patient name and ID');
      return;
    }

    const pId = newRecord.patientId;
    const pName = newRecord.patientName;
    const nowStr = new Date().toISOString().split('T')[0];

    await runStmt(
      `INSERT INTO patients (id, patientId, name, age, gender, phone, email, bloodGroup, allergies, status, admissionDate, lastVisit, roomNumber, primaryDoctor, diagnosis)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        `P-${Date.now()}`,
        pId,
        pName,
        25,
        'Male',
        '+234 800 000 0000',
        `${pId.toLowerCase()}@fug.edu.ng`,
        'O+',
        'None',
        'Outpatient',
        nowStr,
        nowStr,
        'N/A',
        newRecord.doctorNeeded || 'Duty Doctor',
        newRecord.condition || 'General Checkup'
      ]
    );

    // Also add vitals
    await runStmt(
      `INSERT INTO patient_vitals (patientId, date, bp, heartRate, temp, respRate, oxygenSat, weight, bmi, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        pId,
        nowStr,
        `${newRecord.bloodPressureSystolic || 120}/${newRecord.bloodPressureDiastolic || 80}`,
        newRecord.heartRate || 75,
        newRecord.temperature || 36.6,
        16,
        98,
        70,
        22,
        newRecord.condition || 'General Checkup'
      ]
    );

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
    alert('✅ Patient emergency record saved to SQLite successfully!');
  };

  const handleEditRecord = async () => {
    if (!selectedRecord || !editRecord) return;
    
    try {
      await runStmt(
        `UPDATE patients 
         SET name = ?, 
             diagnosis = ?, 
             primaryDoctor = ?, 
             status = ?, 
             roomNumber = ?,
             lastVisit = ?
         WHERE patientId = ?`,
        [
          editRecord.patientName || selectedRecord.patientName,
          editRecord.condition || selectedRecord.condition,
          editRecord.doctor || selectedRecord.doctor,
          editRecord.status === 'active' ? 'Inpatient' : 'Outpatient',
          editRecord.bedNumber || selectedRecord.bedNumber || 'N/A',
          new Date().toISOString(),
          selectedRecord.patientId
        ]
      );

      // Also update vitals if present
      await runStmt(
        `UPDATE patient_vitals 
         SET heartRate = ?, 
             temp = ?, 
             notes = ?
         WHERE patientId = ?`,
        [
          editRecord.heartRate || selectedRecord.heartRate,
          editRecord.temperature || selectedRecord.temperature,
          editRecord.condition || selectedRecord.condition,
          selectedRecord.patientId
        ]
      );

      setRecords(prevRecords => 
        prevRecords.map(record => 
          record.patientId === selectedRecord.patientId 
            ? {
                ...record,
                patientName: editRecord.patientName || record.patientName,
                condition: editRecord.condition || record.condition,
                doctor: editRecord.doctor || record.doctor,
                status: editRecord.status || record.status,
                bedNumber: editRecord.bedNumber || record.bedNumber,
                ward: editRecord.ward || record.ward,
                department: editRecord.department || record.department,
                doctorNeeded: editRecord.doctorNeeded || record.doctorNeeded,
                natureOfEmergency: editRecord.natureOfEmergency || record.natureOfEmergency,
                notes: editRecord.notes || record.notes,
                heartRate: editRecord.heartRate || record.heartRate,
                temperature: editRecord.temperature || record.temperature,
                bloodPressureSystolic: editRecord.bloodPressureSystolic || record.bloodPressureSystolic,
                bloodPressureDiastolic: editRecord.bloodPressureDiastolic || record.bloodPressureDiastolic,
                priority: editRecord.priority || record.priority,
                symptoms: editRecord.symptoms || record.symptoms,
                oxygenSaturation: editRecord.oxygenSaturation || record.oxygenSaturation,
                respiratoryRate: editRecord.respiratoryRate || record.respiratoryRate,
                diagnosis: editRecord.diagnosis || record.diagnosis
              }
            : record
        )
      );

      setSelectedRecord(prev => prev ? {
        ...prev,
        patientName: editRecord.patientName || prev.patientName,
        condition: editRecord.condition || prev.condition,
        doctor: editRecord.doctor || prev.doctor,
        status: editRecord.status || prev.status,
        bedNumber: editRecord.bedNumber || prev.bedNumber,
        ward: editRecord.ward || prev.ward,
        department: editRecord.department || prev.department,
        doctorNeeded: editRecord.doctorNeeded || prev.doctorNeeded,
        natureOfEmergency: editRecord.natureOfEmergency || prev.natureOfEmergency,
        notes: editRecord.notes || prev.notes,
        heartRate: editRecord.heartRate || prev.heartRate,
        temperature: editRecord.temperature || prev.temperature,
        bloodPressureSystolic: editRecord.bloodPressureSystolic || prev.bloodPressureSystolic,
        bloodPressureDiastolic: editRecord.bloodPressureDiastolic || prev.bloodPressureDiastolic,
        priority: editRecord.priority || prev.priority,
        symptoms: editRecord.symptoms || prev.symptoms,
        oxygenSaturation: editRecord.oxygenSaturation || prev.oxygenSaturation,
        respiratoryRate: editRecord.respiratoryRate || prev.respiratoryRate,
        diagnosis: editRecord.diagnosis || prev.diagnosis
      } : null);

      setIsEditing(false);
      alert('✅ Patient record updated successfully!');
    } catch (error) {
      console.error('Error updating record:', error);
      alert('❌ Failed to update record. Please try again.');
    }
  };

  const handleViewRecord = (record: HealthRecord) => {
    setSelectedRecord(record);
    setEditRecord({ ...record });
    setIsEditing(false);
    setShowViewModal(true);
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
                
                {/* Export Dropdown */}
                <div className="relative" ref={exportDropdownRef}>
                  <button
                    onClick={() => setShowExportDropdown(!showExportDropdown)}
                    className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border border-slate-700"
                  >
                    <Printer size={16} />
                    Export
                    <ChevronDown size={14} className="text-slate-500" />
                  </button>
                  {showExportDropdown && (
                    <div className="absolute right-0 mt-2 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-xl overflow-hidden z-20 animate-in slide-in-from-top-2 duration-200">
                      <button
                        onClick={() => handleExport('csv')}
                        className="w-full px-4 py-2.5 text-left text-sm text-slate-300 hover:bg-slate-700 transition-colors flex items-center gap-2"
                      >
                        <FileText size={14} className="text-cyan-400" />
                        Export as CSV
                      </button>
                      <button
                        onClick={() => handleExport('json')}
                        className="w-full px-4 py-2.5 text-left text-sm text-slate-300 hover:bg-slate-700 transition-colors flex items-center gap-2"
                      >
                        <Database size={14} className="text-blue-400" />
                        Export as JSON
                      </button>
                      <button
                        onClick={() => handleExport('pdf')}
                        className="w-full px-4 py-2.5 text-left text-sm text-slate-300 hover:bg-slate-700 transition-colors flex items-center gap-2"
                      >
                        <Printer size={14} className="text-red-400" />
                        Export as PDF
                      </button>
                      <button
                        onClick={() => handleExport('excel')}
                        className="w-full px-4 py-2.5 text-left text-sm text-slate-300 hover:bg-slate-700 transition-colors flex items-center gap-2 border-t border-slate-700"
                      >
                        <Download size={14} className="text-emerald-400" />
                        Export as Excel
                      </button>
                    </div>
                  )}
                </div>

                {/* Download Dropdown */}
                <div className="relative" ref={downloadDropdownRef}>
                  <button
                    onClick={() => setShowDownloadDropdown(!showDownloadDropdown)}
                    className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all border border-slate-700"
                  >
                    <Download size={16} />
                    Download
                    <ChevronDown size={14} className="text-slate-500" />
                  </button>
                  {showDownloadDropdown && (
                    <div className="absolute right-0 mt-2 w-56 bg-slate-800 border border-slate-700 rounded-xl shadow-xl overflow-hidden z-20 animate-in slide-in-from-top-2 duration-200">
                      <button
                        onClick={() => handleDownload('summary')}
                        className="w-full px-4 py-2.5 text-left text-sm text-slate-300 hover:bg-slate-700 transition-colors flex items-center gap-2"
                      >
                        <Activity size={14} className="text-cyan-400" />
                        Summary Report
                      </button>
                      <button
                        onClick={() => handleDownload('detailed')}
                        className="w-full px-4 py-2.5 text-left text-sm text-slate-300 hover:bg-slate-700 transition-colors flex items-center gap-2"
                      >
                        <FileText size={14} className="text-blue-400" />
                        Detailed Report
                      </button>
                      <button
                        onClick={() => handleDownload('emergency')}
                        className="w-full px-4 py-2.5 text-left text-sm text-slate-300 hover:bg-slate-700 transition-colors flex items-center gap-2"
                      >
                        <AlertTriangle size={14} className="text-amber-400" />
                        Emergency Cases
                      </button>
                      <button
                        onClick={() => handleDownload('vitals')}
                        className="w-full px-4 py-2.5 text-left text-sm text-slate-300 hover:bg-slate-700 transition-colors flex items-center gap-2 border-t border-slate-700"
                      >
                        <Heart size={14} className="text-rose-400" />
                        Vitals Summary
                      </button>
                    </div>
                  )}
                </div>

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
                              onClick={() => handleViewRecord(row)}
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

      {/* View Case Modal with Edit Functionality */}
      {showViewModal && selectedRecord && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 rounded-2xl border border-slate-700 max-w-3xl w-full max-h-[85vh] overflow-y-auto shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b border-slate-800 sticky top-0 bg-slate-900 z-10">
              <div className="flex items-center gap-2">
                <FileText size={20} className="text-cyan-400" />
                <h2 className="text-xl font-bold text-white">
                  {isEditing ? 'Edit Patient Case' : 'Patient Case Details'}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {!isEditing ? (
                  <button
                    onClick={() => {
                      setIsEditing(true);
                      setEditRecord({ ...selectedRecord });
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 rounded-lg text-sm font-medium transition-all border border-blue-500/30"
                  >
                    <Edit size={14} />
                    Edit
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleEditRecord}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-400 rounded-lg text-sm font-medium transition-all border border-emerald-500/30"
                    >
                      <Save size={14} />
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setIsEditing(false);
                        setEditRecord({ ...selectedRecord });
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700/50 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-medium transition-all"
                    >
                      <X size={14} />
                      Cancel
                    </button>
                  </>
                )}
                <button
                  onClick={() => {
                    setShowViewModal(false);
                    setIsEditing(false);
                  }}
                  className="p-1 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <X size={20} className="text-slate-400" />
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <User size={24} className="text-white" />
                  </div>
                  <div>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editRecord.patientName || ''}
                        onChange={(e) => setEditRecord({...editRecord, patientName: e.target.value})}
                        className="text-lg font-bold text-white bg-slate-800/50 border border-slate-700 rounded-lg px-2 py-1 focus:outline-none focus:border-cyan-500 w-full"
                      />
                    ) : (
                      <h3 className="text-lg font-bold text-white">{selectedRecord.patientName}</h3>
                    )}
                    <p className="text-sm text-slate-400 font-mono">{selectedRecord.patientId}</p>
                    {!isEditing && selectedRecord.bedNumber && (
                      <p className="text-xs text-cyan-400 mt-1">🛏️ Bed: {selectedRecord.bedNumber} | Ward: {selectedRecord.ward}</p>
                    )}
                    {isEditing && (
                      <div className="flex gap-2 mt-1">
                        <input
                          type="text"
                          placeholder="Bed Number"
                          value={editRecord.bedNumber || ''}
                          onChange={(e) => setEditRecord({...editRecord, bedNumber: e.target.value})}
                          className="text-xs bg-slate-800/50 border border-slate-700 rounded-lg px-2 py-0.5 focus:outline-none focus:border-cyan-500 text-slate-200 w-24"
                        />
                        <input
                          type="text"
                          placeholder="Ward"
                          value={editRecord.ward || ''}
                          onChange={(e) => setEditRecord({...editRecord, ward: e.target.value})}
                          className="text-xs bg-slate-800/50 border border-slate-700 rounded-lg px-2 py-0.5 focus:outline-none focus:border-cyan-500 text-slate-200 w-24"
                        />
                      </div>
                    )}
                    {selectedRecord.priority && !isEditing && (
                      <div className="mt-1">{getPriorityBadge(selectedRecord.priority)}</div>
                    )}
                    {isEditing && (
                      <div className="mt-1">
                        <select
                          value={editRecord.priority || 'standard'}
                          onChange={(e) => setEditRecord({...editRecord, priority: e.target.value as any})}
                          className="text-xs bg-slate-800/50 border border-slate-700 rounded-lg px-2 py-0.5 focus:outline-none focus:border-cyan-500 text-slate-200"
                        >
                          <option value="emergency">Emergency</option>
                          <option value="urgent">Urgent</option>
                          <option value="standard">Standard</option>
                          <option value="low">Low</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>
                {!isEditing ? (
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
                ) : (
                  <select
                    value={editRecord.status || 'active'}
                    onChange={(e) => setEditRecord({...editRecord, status: e.target.value as any})}
                    className="px-3 py-1.5 bg-slate-800/50 border border-slate-700 rounded-lg text-xs font-medium focus:outline-none focus:border-cyan-500 text-slate-200"
                  >
                    <option value="active">Active Emergency</option>
                    <option value="treated">Treated</option>
                    <option value="discharged">Discharged</option>
                  </select>
                )}
              </div>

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

              <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-4">
                <div className="flex items-start gap-3">
                  <Ambulance size={18} className="text-amber-400 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Nature of Emergency</p>
                    {isEditing ? (
                      <textarea
                        value={editRecord.natureOfEmergency || ''}
                        onChange={(e) => setEditRecord({...editRecord, natureOfEmergency: e.target.value})}
                        rows={2}
                        className="w-full mt-1 bg-slate-800/50 border border-slate-700 rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500 text-slate-200 resize-none"
                      />
                    ) : (
                      <p className="text-slate-200 mt-1">{selectedRecord.natureOfEmergency || 'Not specified'}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-slate-800/50 rounded-xl p-3 text-center">
                  <Heart size={16} className="text-rose-400 mx-auto mb-1" />
                  {isEditing ? (
                    <input
                      type="number"
                      value={editRecord.heartRate || ''}
                      onChange={(e) => setEditRecord({...editRecord, heartRate: parseInt(e.target.value)})}
                      className="w-full text-center bg-slate-700/50 border border-slate-600 rounded-lg px-2 py-1 focus:outline-none focus:border-cyan-500 text-white text-xl font-bold"
                    />
                  ) : (
                    <p className="text-2xl font-bold text-white">{selectedRecord.heartRate}</p>
                  )}
                  <p className="text-xs text-slate-400">Heart Rate (BPM)</p>
                </div>
                <div className="bg-slate-800/50 rounded-xl p-3 text-center">
                  <Thermometer size={16} className="text-cyan-400 mx-auto mb-1" />
                  {isEditing ? (
                    <input
                      type="number" step="0.1"
                      value={editRecord.temperature || ''}
                      onChange={(e) => setEditRecord({...editRecord, temperature: parseFloat(e.target.value)})}
                      className="w-full text-center bg-slate-700/50 border border-slate-600 rounded-lg px-2 py-1 focus:outline-none focus:border-cyan-500 text-white text-xl font-bold"
                    />
                  ) : (
                    <p className="text-2xl font-bold text-white">{selectedRecord.temperature}°</p>
                  )}
                  <p className="text-xs text-slate-400">Temperature</p>
                </div>
                {selectedRecord.bloodPressureSystolic && (
                  <div className="bg-slate-800/50 rounded-xl p-3 text-center">
                    <Activity size={16} className="text-emerald-400 mx-auto mb-1" />
                    {isEditing ? (
                      <div className="flex items-center justify-center gap-1">
                        <input
                          type="number"
                          value={editRecord.bloodPressureSystolic || ''}
                          onChange={(e) => setEditRecord({...editRecord, bloodPressureSystolic: parseInt(e.target.value)})}
                          className="w-12 text-center bg-slate-700/50 border border-slate-600 rounded-lg px-1 py-1 focus:outline-none focus:border-cyan-500 text-white text-xl font-bold"
                        />
                        <span className="text-white text-xl font-bold">/</span>
                        <input
                          type="number"
                          value={editRecord.bloodPressureDiastolic || ''}
                          onChange={(e) => setEditRecord({...editRecord, bloodPressureDiastolic: parseInt(e.target.value)})}
                          className="w-12 text-center bg-slate-700/50 border border-slate-600 rounded-lg px-1 py-1 focus:outline-none focus:border-cyan-500 text-white text-xl font-bold"
                        />
                      </div>
                    ) : (
                      <p className="text-2xl font-bold text-white">{selectedRecord.bloodPressureSystolic}/{selectedRecord.bloodPressureDiastolic}</p>
                    )}
                    <p className="text-xs text-slate-400">Blood Pressure (mmHg)</p>
                  </div>
                )}
                {selectedRecord.oxygenSaturation && (
                  <div className="bg-slate-800/50 rounded-xl p-3 text-center">
                    <Shield size={16} className="text-blue-400 mx-auto mb-1" />
                    {isEditing ? (
                      <input
                        type="number"
                        value={editRecord.oxygenSaturation || ''}
                        onChange={(e) => setEditRecord({...editRecord, oxygenSaturation: parseInt(e.target.value)})}
                        className="w-full text-center bg-slate-700/50 border border-slate-600 rounded-lg px-2 py-1 focus:outline-none focus:border-cyan-500 text-white text-xl font-bold"
                      />
                    ) : (
                      <p className="text-2xl font-bold text-white">{selectedRecord.oxygenSaturation}%</p>
                    )}
                    <p className="text-xs text-slate-400">O₂ Saturation</p>
                  </div>
                )}
                {selectedRecord.respiratoryRate && (
                  <div className="bg-slate-800/50 rounded-xl p-3 text-center">
                    <Wind size={16} className="text-purple-400 mx-auto mb-1" />
                    {isEditing ? (
                      <input
                        type="number"
                        value={editRecord.respiratoryRate || ''}
                        onChange={(e) => setEditRecord({...editRecord, respiratoryRate: parseInt(e.target.value)})}
                        className="w-full text-center bg-slate-700/50 border border-slate-600 rounded-lg px-2 py-1 focus:outline-none focus:border-cyan-500 text-white text-xl font-bold"
                      />
                    ) : (
                      <p className="text-2xl font-bold text-white">{selectedRecord.respiratoryRate}</p>
                    )}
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

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-800/30 rounded-xl p-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Diagnosis / Condition</p>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editRecord.condition || ''}
                      onChange={(e) => setEditRecord({...editRecord, condition: e.target.value})}
                      className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500 text-slate-200"
                    />
                  ) : (
                    <p className="text-slate-200">{selectedRecord.condition}</p>
                  )}
                  {selectedRecord.diagnosis && !isEditing && (
                    <p className="text-xs text-slate-400 mt-1">Primary: {selectedRecord.diagnosis}</p>
                  )}
                  {isEditing && (
                    <input
                      type="text"
                      placeholder="Primary Diagnosis"
                      value={editRecord.diagnosis || ''}
                      onChange={(e) => setEditRecord({...editRecord, diagnosis: e.target.value})}
                      className="w-full mt-1 bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-1 focus:outline-none focus:border-cyan-500 text-slate-200 text-xs"
                    />
                  )}
                </div>
                <div className="bg-slate-800/30 rounded-xl p-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Department / Ward</p>
                  {isEditing ? (
                    <>
                      <select
                        value={editRecord.department || 'General'}
                        onChange={(e) => setEditRecord({...editRecord, department: e.target.value})}
                        className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500 text-slate-200 mb-2"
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
                      <input
                        type="text"
                        placeholder="Ward"
                        value={editRecord.ward || ''}
                        onChange={(e) => setEditRecord({...editRecord, ward: e.target.value})}
                        className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-1 focus:outline-none focus:border-cyan-500 text-slate-200 text-xs"
                      />
                    </>
                  ) : (
                    <>
                      <p className="text-slate-200">{selectedRecord.department || 'General'}</p>
                      {selectedRecord.ward && (
                        <p className="text-xs text-cyan-400 mt-1">Ward: {selectedRecord.ward}</p>
                      )}
                    </>
                  )}
                </div>
                <div className="bg-slate-800/30 rounded-xl p-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Assigned Doctor</p>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editRecord.doctor || ''}
                      onChange={(e) => setEditRecord({...editRecord, doctor: e.target.value})}
                      className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500 text-slate-200"
                    />
                  ) : (
                    <div className="flex items-center gap-2">
                      <Stethoscope size={14} className="text-slate-500" />
                      <p className="text-slate-200">{selectedRecord.doctor || 'Pending'}</p>
                    </div>
                  )}
                </div>
                <div className="bg-slate-800/30 rounded-xl p-4">
                  <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Specialist Needed</p>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editRecord.doctorNeeded || ''}
                      onChange={(e) => setEditRecord({...editRecord, doctorNeeded: e.target.value})}
                      className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500 text-slate-200"
                    />
                  ) : (
                    <p className="text-slate-200">{selectedRecord.doctorNeeded || 'None specified'}</p>
                  )}
                </div>
                {selectedRecord.contactNumber && (
                  <div className="bg-slate-800/30 rounded-xl p-4">
                    <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Contact Number</p>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editRecord.contactNumber || ''}
                        onChange={(e) => setEditRecord({...editRecord, contactNumber: e.target.value})}
                        className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500 text-slate-200"
                      />
                    ) : (
                      <p className="text-slate-200">{selectedRecord.contactNumber}</p>
                    )}
                  </div>
                )}
              </div>

              <div className="bg-slate-800/30 rounded-xl p-4">
                <div className="flex items-start gap-2">
                  <MessageSquare size={14} className="text-slate-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Clinical Notes</p>
                    {isEditing ? (
                      <textarea
                        value={editRecord.notes || ''}
                        onChange={(e) => setEditRecord({...editRecord, notes: e.target.value})}
                        rows={3}
                        className="w-full bg-slate-700/50 border border-slate-600 rounded-lg px-3 py-2 focus:outline-none focus:border-cyan-500 text-slate-200 resize-none"
                      />
                    ) : (
                      <p className="text-slate-300 text-sm">{selectedRecord.notes || 'No notes available'}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <Clock size={12} className="text-slate-500" />
                  <span className="text-xs text-slate-500">
                    Recorded: {selectedRecord.timestamp ? new Date(selectedRecord.timestamp).toLocaleString() : 'N/A'}
                  </span>
                </div>
                <button
                  onClick={() => {
                    setShowViewModal(false);
                    setIsEditing(false);
                  }}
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