import initSqlJs from 'sql.js';
import type { Database, SqlJsStatic } from 'sql.js';

let dbInstance: Database | null = null;
let SQL: SqlJsStatic | null = null;

const DB_NAME = 'project_defence_sqlite_db';
const STORE_NAME = 'sqlite_file';

// --------------------------------------------------
// IndexedDB Persistence Helpers
// --------------------------------------------------
function openIndexedDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function loadFromIndexedDB(): Promise<Uint8Array | null> {
  try {
    const db = await openIndexedDB();
    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get('db_bytes');
      req.onsuccess = () => {
        if (req.result instanceof Uint8Array) {
          resolve(req.result);
        } else {
          // Fallback to localStorage check
          const localData = localStorage.getItem(DB_NAME);
          if (localData) {
            try {
              const parsed = new Uint8Array(JSON.parse(localData));
              resolve(parsed);
            } catch {
              resolve(null);
            }
          } else {
            resolve(null);
          }
        }
      };
      req.onerror = () => resolve(null);
    });
  } catch (err) {
    console.warn('IndexedDB load error, fallback to null:', err);
    return null;
  }
}

async function saveToIndexedDB(data: Uint8Array): Promise<void> {
  try {
    const db = await openIndexedDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(data, 'db_bytes');
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn('IndexedDB save failed, saving to localStorage:', err);
    try {
      localStorage.setItem(DB_NAME, JSON.stringify(Array.from(data)));
    } catch (e) {
      console.error('LocalStorage backup failed:', e);
    }
  }
}

// --------------------------------------------------
// Initialize SQLite Database
// --------------------------------------------------
export async function getDB(): Promise<Database> {
  if (dbInstance) return dbInstance;

  if (!SQL) {
    SQL = await initSqlJs({
      locateFile: () => '/sql-wasm.wasm',
    });
  }

  const savedBytes = await loadFromIndexedDB();
  if (savedBytes && savedBytes.length > 0) {
    try {
      dbInstance = new SQL.Database(savedBytes);
    } catch (e) {
      console.error('Failed to restore database from binary, creating fresh instance:', e);
      dbInstance = new SQL.Database();
    }
  } else {
    dbInstance = new SQL.Database();
  }

  createSchema(dbInstance);
  seedInitialData(dbInstance);
  await saveDB();

  return dbInstance;
}

export async function saveDB(): Promise<void> {
  if (!dbInstance) return;
  const binary = dbInstance.export();
  await saveToIndexedDB(binary);
}

// --------------------------------------------------
// Table Schema Creation
// --------------------------------------------------
function createSchema(db: Database) {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      email TEXT PRIMARY KEY,
      pass TEXT NOT NULL,
      fullName TEXT,
      staffId TEXT,
      role TEXT DEFAULT 'staff'
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patientId TEXT NOT NULL,
      patientName TEXT NOT NULL,
      patientPhone TEXT,
      patientEmail TEXT,
      doctor TEXT NOT NULL,
      doctorSpecialty TEXT,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      type TEXT NOT NULL,
      duration INTEGER DEFAULT 30,
      notes TEXT,
      status TEXT NOT NULL DEFAULT 'scheduled',
      originalDate TEXT,
      originalTime TEXT,
      rescheduledAt TEXT
    );

    CREATE TABLE IF NOT EXISTS rescheduled_appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patientName TEXT NOT NULL,
      patientId TEXT NOT NULL,
      originalDate TEXT NOT NULL,
      originalTime TEXT NOT NULL,
      newDate TEXT NOT NULL,
      newTime TEXT NOT NULL,
      doctor TEXT NOT NULL,
      type TEXT NOT NULL,
      rescheduledAt TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'rescheduled'
    );

    CREATE TABLE IF NOT EXISTS triage_cases (
      id TEXT PRIMARY KEY,
      patientId TEXT NOT NULL,
      patientName TEXT NOT NULL,
      age INTEGER NOT NULL,
      gender TEXT NOT NULL,
      vitalSigns TEXT NOT NULL,
      primaryComplaint TEXT NOT NULL,
      severityScore INTEGER NOT NULL,
      priorityLevel TEXT NOT NULL,
      status TEXT NOT NULL,
      assignedTo TEXT,
      triageTime TEXT NOT NULL,
      notes TEXT,
      history TEXT
    );

    CREATE TABLE IF NOT EXISTS beds (
      id TEXT PRIMARY KEY,
      number TEXT NOT NULL,
      ward TEXT NOT NULL,
      type TEXT NOT NULL,
      status TEXT NOT NULL,
      patientName TEXT,
      patientId TEXT,
      admissionDate TEXT,
      doctor TEXT,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS bed_allocations (
      id TEXT PRIMARY KEY,
      bedId TEXT NOT NULL,
      bedNumber TEXT NOT NULL,
      ward TEXT NOT NULL,
      patientName TEXT NOT NULL,
      patientId TEXT NOT NULL,
      action TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS patients (
      id TEXT PRIMARY KEY,
      patientId TEXT NOT NULL,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      gender TEXT NOT NULL,
      phone TEXT,
      email TEXT,
      bloodGroup TEXT,
      allergies TEXT,
      status TEXT NOT NULL,
      admissionDate TEXT,
      lastVisit TEXT,
      roomNumber TEXT,
      primaryDoctor TEXT,
      diagnosis TEXT
    );

    CREATE TABLE IF NOT EXISTS patient_vitals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patientId TEXT NOT NULL,
      date TEXT NOT NULL,
      bp TEXT NOT NULL,
      heartRate INTEGER NOT NULL,
      temp REAL NOT NULL,
      respRate INTEGER NOT NULL,
      oxygenSat INTEGER NOT NULL,
      weight REAL,
      bmi REAL,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS patient_notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patientId TEXT NOT NULL,
      date TEXT NOT NULL,
      doctor TEXT NOT NULL,
      category TEXT NOT NULL,
      note TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS pharmacy_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      stock INTEGER NOT NULL,
      minStock INTEGER NOT NULL,
      unit TEXT NOT NULL,
      unitPrice REAL NOT NULL,
      expiryDate TEXT NOT NULL,
      status TEXT NOT NULL,
      location TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS prescriptions (
      id TEXT PRIMARY KEY,
      patientId TEXT NOT NULL,
      patientName TEXT NOT NULL,
      doctor TEXT NOT NULL,
      date TEXT NOT NULL,
      diagnosis TEXT NOT NULL,
      items TEXT NOT NULL,
      status TEXT NOT NULL,
      notes TEXT
    );

    CREATE TABLE IF NOT EXISTS staff (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      department TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      status TEXT NOT NULL,
      shift TEXT NOT NULL,
      specialization TEXT,
      joinDate TEXT
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}

// --------------------------------------------------
// Seed Initial Data
// --------------------------------------------------
function seedInitialData(db: Database) {
  // Seed Users
  const userCount = db.exec("SELECT COUNT(*) FROM users")[0]?.values[0][0] as number;
  if (userCount === 0) {
    db.run(
      "INSERT INTO users (email, pass, fullName, staffId, role) VALUES (?, ?, ?, ?, ?)",
      ['U22/CPS/1096@gmail.com', '123456789', 'Default Medical Officer', 'STF-1096', 'admin']
    );
  }

  // Seed Appointments
  const aptCount = db.exec("SELECT COUNT(*) FROM appointments")[0]?.values[0][0] as number;
  if (aptCount === 0) {
    const initialApts = [
      ['STU-001', 'John Doe', '+234 801 234 5678', 'john.doe@fug.edu.ng', 'Dr. Sarah Smith', 'Cardiology', '2026-06-09', '09:00', 'General Checkup', 30, 'Routine heart check', 'scheduled'],
      ['STU-002', 'Jane Smith', '+234 802 345 6789', 'jane.smith@fug.edu.ng', 'Dr. Michael Johnson', 'Neurology', '2026-06-09', '10:30', 'Follow-up', 45, 'Migraine follow-up', 'scheduled'],
      ['STU-003', 'Mike Brown', '+234 803 456 7890', 'mike.brown@fug.edu.ng', 'Dr. Sarah Smith', 'Cardiology', '2026-06-08', '14:00', 'Emergency', 60, 'Chest pain evaluation', 'completed'],
      ['STU-004', 'Sarah Wilson', '+234 804 567 8901', 'sarah.wilson@fug.edu.ng', 'Dr. Emily Chen', 'Pediatrics', '2026-06-10', '11:00', 'Vaccination', 20, 'Annual checkup', 'scheduled'],
      ['STU-005', 'Robert Taylor', '+234 805 678 9012', 'robert.taylor@fug.edu.ng', 'Dr. Michael Johnson', 'Neurology', '2026-06-09', '13:00', 'Consultation', 30, 'Initial assessment', 'waiting'],
    ];
    for (const apt of initialApts) {
      db.run(
        `INSERT INTO appointments (patientId, patientName, patientPhone, patientEmail, doctor, doctorSpecialty, date, time, type, duration, notes, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        apt
      );
    }
  }

  // Seed Triage Cases
  const triageCount = db.exec("SELECT COUNT(*) FROM triage_cases")[0]?.values[0][0] as number;
  if (triageCount === 0) {
    const initialTriage = [
      ['TRG-001', 'STU-1042', 'Amina Bello', 21, 'Female', JSON.stringify({ bp: '140/90', heartRate: 104, temp: 38.8, respRate: 22, oxygenSat: 96 }), 'High Fever & Acute Severe Headache', 4, 'RED - Emergency', 'Active Assessment', 'Dr. Aliyu S.', '10 mins ago', 'Patient conscious but lethargic', 'No known chronic conditions'],
      ['TRG-002', 'STF-088', 'Chidi Okafor', 44, 'Male', JSON.stringify({ bp: '135/85', heartRate: 88, temp: 37.4, respRate: 18, oxygenSat: 98 }), 'Right Ankle Sprain & Joint Pain', 2, 'YELLOW - Urgent', 'Waiting Doctor', 'Unassigned', '25 mins ago', 'Able to bear slight weight', 'Previous ligament injury in 2024'],
      ['TRG-003', 'STU-0911', 'Fatima Abubakar', 19, 'Female', JSON.stringify({ bp: '118/76', heartRate: 72, temp: 36.6, respRate: 16, oxygenSat: 99 }), 'Minor Cut on Left Index Finger', 1, 'GREEN - Non-Urgent', 'Treated & Discharged', 'Nurse Grace', '1 hour ago', 'Clean wound, dressing applied', 'Tetanus shot updated']
    ];
    for (const trg of initialTriage) {
      db.run(
        `INSERT INTO triage_cases (id, patientId, patientName, age, gender, vitalSigns, primaryComplaint, severityScore, priorityLevel, status, assignedTo, triageTime, notes, history)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        trg
      );
    }
  }

  // Seed Beds
  const bedCount = db.exec("SELECT COUNT(*) FROM beds")[0]?.values[0][0] as number;
  if (bedCount === 0) {
    const initialBeds = [
      ['BED-001', 'Bed 01', 'Male Ward A', 'Standard', 'Occupied', 'Ibrahim Garba', 'STU-0441', '2026-06-07', 'Dr. Aliyu S.', 'Severe Malaria recovery'],
      ['BED-002', 'Bed 02', 'Male Ward A', 'Standard', 'Available', null, null, null, null, null],
      ['BED-003', 'Bed 03', 'Male Ward A', 'ICU', 'Occupied', 'Emeka Nwosu', 'STU-0899', '2026-06-08', 'Dr. Sarah Smith', 'Asthma exacerbation under oxygen treatment'],
      ['BED-004', 'Bed 04', 'Female Ward B', 'Standard', 'Available', null, null, null, null, null],
      ['BED-005', 'Bed 05', 'Female Ward B', 'Isolation', 'Maintenance', null, null, null, null, 'Sterilization in progress']
    ];
    for (const b of initialBeds) {
      db.run(
        `INSERT INTO beds (id, number, ward, type, status, patientName, patientId, admissionDate, doctor, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        b
      );
    }
  }

  // Seed Bed Allocations
  const allocCount = db.exec("SELECT COUNT(*) FROM bed_allocations")[0]?.values[0][0] as number;
  if (allocCount === 0) {
    db.run(
      `INSERT INTO bed_allocations (id, bedId, bedNumber, ward, patientName, patientId, action, timestamp, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['ALLOC-001', 'BED-001', 'Bed 01', 'Male Ward A', 'Ibrahim Garba', 'STU-0441', 'Admitted', '2026-06-07 10:30', 'Admitted via Emergency Triage']
    );
  }

  // Seed Patients
  const patientCount = db.exec("SELECT COUNT(*) FROM patients")[0]?.values[0][0] as number;
  if (patientCount === 0) {
    const initialPatients = [
      ['P-001', 'STU-001', 'John Doe', 22, 'Male', '+234 801 234 5678', 'john.doe@fug.edu.ng', 'O+', 'Penicillin', 'Outpatient', '2026-06-01', '2026-06-08', 'N/A', 'Dr. Sarah Smith', 'Hypertension Risk'],
      ['P-002', 'STU-002', 'Jane Smith', 20, 'Female', '+234 802 345 6789', 'jane.smith@fug.edu.ng', 'A+', 'None', 'Inpatient', '2026-06-07', '2026-06-09', 'Room 102', 'Dr. Michael Johnson', 'Chronic Migraine'],
      ['P-003', 'STU-003', 'Mike Brown', 25, 'Male', '+234 803 456 7890', 'mike.brown@fug.edu.ng', 'B+', 'Sulfa drugs', 'Discharged', '2026-06-04', '2026-06-08', 'Discharged', 'Dr. Emily Chen', 'Acute Gastritis']
    ];
    for (const p of initialPatients) {
      db.run(
        `INSERT INTO patients (id, patientId, name, age, gender, phone, email, bloodGroup, allergies, status, admissionDate, lastVisit, roomNumber, primaryDoctor, diagnosis)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        p
      );
    }

    // Seed Vitals for P-001
    db.run(
      `INSERT INTO patient_vitals (patientId, date, bp, heartRate, temp, respRate, oxygenSat, weight, bmi, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ['STU-001', '2026-06-08', '120/80', 74, 36.8, 16, 99, 70, 22.5, 'Normal vital signs']
    );

    // Seed Clinical Notes for P-001
    db.run(
      `INSERT INTO patient_notes (patientId, date, doctor, category, note)
       VALUES (?, ?, ?, ?, ?)`,
      ['STU-001', '2026-06-08', 'Dr. Sarah Smith', 'General Checkup', 'Patient reported mild headaches. Vitals normal. Prescribed rest and fluid intake.']
    );
  }

  // Seed Pharmacy Items
  const pharmCount = db.exec("SELECT COUNT(*) FROM pharmacy_items")[0]?.values[0][0] as number;
  if (pharmCount === 0) {
    const initialItems = [
      ['Paracetamol 500mg', 'Analgesics', 450, 100, 'Tablets', 15.00, '2027-12-31', 'In Stock', 'Shelf A-1'],
      ['Amoxicillin 500mg', 'Antibiotics', 85, 100, 'Capsules', 45.00, '2026-11-30', 'Low Stock', 'Shelf B-2'],
      ['Artemether-Lumefantrine', 'Antimalarial', 200, 50, 'Packs', 1500.00, '2027-08-15', 'In Stock', 'Shelf C-3'],
      ['Ibuprofen 400mg', 'Analgesics', 300, 80, 'Tablets', 25.00, '2027-05-20', 'In Stock', 'Shelf A-2'],
      ['Omeprazole 20mg', 'Gastrointestinal', 40, 50, 'Capsules', 80.00, '2026-10-10', 'Low Stock', 'Shelf D-1'],
      ['Salbutamol Inhaler', 'Respiratory', 0, 20, 'Inhaler', 2500.00, '2026-09-01', 'Out of Stock', 'Shelf E-4']
    ];
    for (const item of initialItems) {
      db.run(
        `INSERT INTO pharmacy_items (name, category, stock, minStock, unit, unitPrice, expiryDate, status, location)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        item
      );
    }
  }

  // Seed Prescriptions
  const rxCount = db.exec("SELECT COUNT(*) FROM prescriptions")[0]?.values[0][0] as number;
  if (rxCount === 0) {
    const initialRx = [
      ['RX-2026-001', 'STU-001', 'John Doe', 'Dr. Sarah Smith', '2026-06-08', 'Hypertension Risk', JSON.stringify([{ id: 1, name: 'Paracetamol 500mg', dosage: '2 tablets', frequency: 'TDS (3x daily)', duration: '5 days', quantity: 30 }]), 'Dispensed', 'Take after meals'],
      ['RX-2026-002', 'STU-002', 'Jane Smith', 'Dr. Michael Johnson', '2026-06-09', 'Chronic Migraine', JSON.stringify([{ id: 4, name: 'Ibuprofen 400mg', dosage: '1 tablet', frequency: 'BD (2x daily)', duration: '3 days', quantity: 6 }]), 'Pending', 'Drink plenty of water']
    ];
    for (const rx of initialRx) {
      db.run(
        `INSERT INTO prescriptions (id, patientId, patientName, doctor, date, diagnosis, items, status, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        rx
      );
    }
  }

  // Seed Staff Directory
  const staffCount = db.exec("SELECT COUNT(*) FROM staff")[0]?.values[0][0] as number;
  if (staffCount === 0) {
    const initialStaff = [
      ['STF-001', 'Dr. Sarah Smith', 'Senior Doctor', 'Cardiology', 'sarah.smith@fug.edu.ng', '+234 801 111 2222', 'On Duty', 'Morning Shift', 'Cardiologist', '2021-03-15'],
      ['STF-002', 'Dr. Michael Johnson', 'Consultant', 'Neurology', 'michael.j@fug.edu.ng', '+234 802 222 3333', 'On Duty', 'Morning Shift', 'Neurologist', '2020-01-10'],
      ['STF-003', 'Nurse Grace', 'Head Nurse', 'Triage & ER', 'grace.nurse@fug.edu.ng', '+234 803 333 4444', 'On Duty', 'Night Shift', 'Critical Care', '2019-07-20'],
      ['STF-004', 'Dr. Emily Chen', 'Resident Doctor', 'Pediatrics', 'emily.chen@fug.edu.ng', '+234 804 444 5555', 'Off Duty', 'Afternoon Shift', 'Pediatrician', '2023-09-01']
    ];
    for (const s of initialStaff) {
      db.run(
        `INSERT INTO staff (id, name, role, department, email, phone, status, shift, specialization, joinDate)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        s
      );
    }
  }

  // Seed Settings
  const setKeyCount = db.exec("SELECT COUNT(*) FROM settings")[0]?.values[0][0] as number;
  if (setKeyCount === 0) {
    const initialSettings = [
      ['hospitalName', 'Federal University Gashua Medical Center (FUGA Clinic)'],
      ['emailNotifications', 'true'],
      ['smsAlerts', 'true'],
      ['autoBackup', 'true'],
      ['themeMode', 'system'],
      ['userFullName', 'Medical Officer'],
      ['userEmail', 'admin@fug.edu.ng'],
      ['userPhone', '+234 800 000 0000']
    ];
    for (const st of initialSettings) {
      db.run("INSERT INTO settings (key, value) VALUES (?, ?)", st);
    }
  }
}
