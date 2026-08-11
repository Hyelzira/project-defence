import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { ThemeProvider } from './context/ThemeContext';
import { DbProvider } from './context/DbContext';

// Views
import { FUGADashboard } from './views/Dashboard';
import { PatientHistory } from './views/PatientHistory';
import { PatientDetails } from './views/PatientDetails';
import { Settings } from './views/Settings';
import { Appointments } from './views/Appointments';
import { BedManagement } from './views/BedManagement';
import { PharmacyManagement } from './views/PharmacyManagement';
import { Prescriptions } from './views/Prescriptions';
import { StaffDirectory } from './views/StaffDirectory';
import Triage from './views/Triage';
import { Login } from './components/Login';
import AdminDashboard from './components/AdminDashboard';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const stored = localStorage.getItem('isAuthenticated');
    return stored === 'true';
  });

  useEffect(() => {
    localStorage.setItem('isAuthenticated', String(isAuthenticated));
  }, [isAuthenticated]);

  // ✅ FIXED: Changed JSX.Element to React.ReactNode to clear the TypeScript error
  function ProtectedRoute({ children }: { children: React.ReactNode }) {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }
    return <>{children}</>;
  }

  return (
    <DbProvider>
      <ThemeProvider>
        <Router>
          <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
            {/* Pass state here to toggle visibility/profile badge */}
            <Navbar isAuthenticated={isAuthenticated} />

            <Routes>
            <Route 
              path="/login" 
              element={
                isAuthenticated ? (
                  <Navigate to="/" replace />
                ) : (
                  <Login onLoginSuccess={() => setIsAuthenticated(true)} />
                )
              } 
            />

            {/* Protected Portal Routes */}
            <Route path="/" element={<ProtectedRoute><FUGADashboard /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/history" element={<ProtectedRoute><PatientHistory /></ProtectedRoute>} />
            <Route path="/patient/:id" element={<ProtectedRoute><PatientDetails /></ProtectedRoute>} />
            <Route path="/triage" element={<ProtectedRoute><Triage /></ProtectedRoute>} />
            <Route path="/appointments" element={<ProtectedRoute><Appointments /></ProtectedRoute>} />
            <Route path="/beds" element={<ProtectedRoute><BedManagement /></ProtectedRoute>} />
            <Route path="/pharmacy" element={<ProtectedRoute><PharmacyManagement /></ProtectedRoute>} />
            <Route path="/prescriptions" element={<ProtectedRoute><Prescriptions /></ProtectedRoute>} />
            <Route path="/staff" element={<ProtectedRoute><StaffDirectory /></ProtectedRoute>} />
            <Route path="/admin" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
            {/* Global Fallback 404 */}
            <Route
              path="*"
              element={
                <div className="min-h-[calc(100vh-64px)] bg-slate-50 dark:bg-slate-950 flex items-center justify-center font-sans transition-colors duration-300">
                  <div className="text-center bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm max-w-sm mx-4">
                    <h1 className="text-5xl font-extrabold text-blue-900 dark:text-blue-400">404</h1>
                    <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-3">Page Not Found</h2>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                      The requested panel directory does not exist or has been restricted.
                    </p>
                    <Link to="/" className="mt-5 inline-block bg-blue-900 dark:bg-blue-700 hover:bg-blue-800 dark:hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm">
                      Return to Dashboard
                    </Link>
                  </div>
                </div>
              }
            />
            </Routes>
          </div>
        </Router>
      </ThemeProvider>
    </DbProvider>
  );
}

export default App;