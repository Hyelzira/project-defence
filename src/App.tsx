import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom';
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

function AppLayout({ children, isAuthenticated }: { children: React.ReactNode; isAuthenticated: boolean }) {
  const location = useLocation();
  const isLoginPage = location.pathname === '/' || location.pathname === '/login';

  return (
    <>
      {!isLoginPage && <Navbar isAuthenticated={isAuthenticated} />}
      {children}
    </>
  );
}

function App() {
  // ALWAYS start logged out on a fresh page load
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  // Sync auth state to localStorage
  useEffect(() => {
    localStorage.setItem('isAuthenticated', String(isAuthenticated));
  }, [isAuthenticated]);

  function ProtectedRoute({ children }: { children: React.ReactNode }) {
    if (!isAuthenticated) {
      return <Navigate to="/" replace />;
    }
    return <>{children}</>;
  }

  return (
    <DbProvider>
      <ThemeProvider>
        <Router>
          <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
            <Routes>
              {/* ROOT ROUTE - Shows Login if not authenticated, otherwise sends to Dashboard */}
              <Route
                path="/"
                element={
                  isAuthenticated ? (
                    <Navigate to="/dashboard" replace />
                  ) : (
                    <Login onLoginSuccess={() => setIsAuthenticated(true)} />
                  )
                }
              />

              {/* Alias for /login */}
              <Route
                path="/login"
                element={
                  isAuthenticated ? (
                    <Navigate to="/dashboard" replace />
                  ) : (
                    <Login onLoginSuccess={() => setIsAuthenticated(true)} />
                  )
                }
              />

              {/* DASHBOARD */}
              <Route path="/dashboard" element={
                <ProtectedRoute>
                  <AppLayout isAuthenticated={isAuthenticated}>
                    <FUGADashboard />
                  </AppLayout>
                </ProtectedRoute>
              } />

              {/* SETTINGS */}
              <Route path="/settings" element={
                <ProtectedRoute>
                  <AppLayout isAuthenticated={isAuthenticated}>
                    <Settings />
                  </AppLayout>
                </ProtectedRoute>
              } />

              {/* PATIENT HISTORY */}
              <Route path="/history" element={
                <ProtectedRoute>
                  <AppLayout isAuthenticated={isAuthenticated}>
                    <PatientHistory />
                  </AppLayout>
                </ProtectedRoute>
              } />

              {/* PATIENT DETAILS */}
              <Route path="/patient/:id" element={
                <ProtectedRoute>
                  <AppLayout isAuthenticated={isAuthenticated}>
                    <PatientDetails />
                  </AppLayout>
                </ProtectedRoute>
              } />

              {/* TRIAGE */}
              <Route path="/triage" element={
                <ProtectedRoute>
                  <AppLayout isAuthenticated={isAuthenticated}>
                    <Triage />
                  </AppLayout>
                </ProtectedRoute>
              } />

              {/* APPOINTMENTS */}
              <Route path="/appointments" element={
                <ProtectedRoute>
                  <AppLayout isAuthenticated={isAuthenticated}>
                    <Appointments />
                  </AppLayout>
                </ProtectedRoute>
              } />

              {/* BED MANAGEMENT */}
              <Route path="/beds" element={
                <ProtectedRoute>
                  <AppLayout isAuthenticated={isAuthenticated}>
                    <BedManagement />
                  </AppLayout>
                </ProtectedRoute>
              } />

              {/* PHARMACY */}
              <Route path="/pharmacy" element={
                <ProtectedRoute>
                  <AppLayout isAuthenticated={isAuthenticated}>
                    <PharmacyManagement />
                  </AppLayout>
                </ProtectedRoute>
              } />

              {/* PRESCRIPTIONS */}
              <Route path="/prescriptions" element={
                <ProtectedRoute>
                  <AppLayout isAuthenticated={isAuthenticated}>
                    <Prescriptions />
                  </AppLayout>
                </ProtectedRoute>
              } />

              {/* STAFF DIRECTORY */}
              <Route path="/staff" element={
                <ProtectedRoute>
                  <AppLayout isAuthenticated={isAuthenticated}>
                    <StaffDirectory />
                  </AppLayout>
                </ProtectedRoute>
              } />

              {/* ADMIN DASHBOARD */}
              <Route path="/admin" element={
                <ProtectedRoute>
                  <AppLayout isAuthenticated={isAuthenticated}>
                    <AdminDashboard />
                  </AppLayout>
                </ProtectedRoute>
              } />

              {/* 404 FALLBACK */}
              <Route
                path="*"
                element={
                  isAuthenticated ? (
                    <div className="min-h-[calc(100vh-64px)] bg-slate-50 dark:bg-slate-950 flex items-center justify-center font-sans transition-colors duration-300">
                      <div className="text-center bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm max-w-sm mx-4">
                        <h1 className="text-5xl font-extrabold text-blue-900 dark:text-blue-400">404</h1>
                        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200 mt-3">Page Not Found</h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                          The requested panel directory does not exist or has been restricted.
                        </p>
                        <Link to="/dashboard" className="mt-5 inline-block bg-blue-900 dark:bg-blue-700 hover:bg-blue-800 dark:hover:bg-blue-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors shadow-sm">
                          Return to Dashboard
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <Navigate to="/" replace />
                  )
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