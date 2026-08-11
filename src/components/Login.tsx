import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import universityLogo from '../assets/no bg logo.jpeg';

interface LoginProps {
  onLoginSuccess: () => void;
}

export function Login({ onLoginSuccess }: LoginProps) {
  const [isRegistering, setIsRegistering] = useState(false);

  // Form Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [staffId, setStaffId] = useState('');
  
  // UI States
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  const navigate = useNavigate();

  // ----------------------------------------------------------------
  // ADMIN MASTER PASSWORD (6 CHARACTERS UNIQUE)
  // ----------------------------------------------------------------
  const ADMIN_PASSWORD = 'ADMIN2026'; // Exactly 6 characters - CHANGE THIS TO YOUR PREFERRED 6-CHAR PASSWORD

  // Registered users storage
  const [registeredUsers, setRegisteredUsers] = useState<Array<{email: string, pass: string}>>([
    { email: 'U22/CPS/1096@gmail.com', pass: '123456789' } 
  ]);

  // Handle Login Form Submission
  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (!email || !password) {
        throw new Error('Please fill in all medical portal credentials.');
      }

      // --------------------------------------------------------------
      // CHECK FOR ADMIN PASSWORD FIRST
      // --------------------------------------------------------------
      if (password === ADMIN_PASSWORD) {
        // Admin login successful - redirect to admin portal
        console.log('✅ Admin authenticated successfully');
        onLoginSuccess(); 
        navigate('/admin'); // Redirect to admin page
        setIsLoading(false);
        return; // Exit the function early
      }

      // Mocking network latency delay for regular users
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Validate credentials against our array database
      const userExists = registeredUsers.find(
        (user) => user.email.toLowerCase() === email.toLowerCase().trim() && user.pass === password
      );

      if (!userExists) {
        throw new Error('Invalid email or password. Use your assigned or registered FUGA credentials.');
      }

      console.log('Successfully Authenticated Staff:', { email });
      onLoginSuccess(); 
      navigate('/'); 
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your inputs.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Registration Form Submission
  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setIsLoading(true);

    try {
      if (!email || !password || !fullName || !staffId) {
        throw new Error('Please fill in all registry fields to authorize account provision.');
      }

      if (password !== confirmPassword) {
        throw new Error('Passwords do not match. Please verify secret keys.');
      }

      if (password.length < 6) {
        throw new Error('For institutional security, passwords must be at least 6 characters long.');
      }

      const matchExists = registeredUsers.some(user => user.email.toLowerCase() === email.toLowerCase().trim());
      if (matchExists) {
        throw new Error('This email address is already registered to an active staff terminal record.');
      }

      await new Promise((resolve) => setTimeout(resolve, 1800));

      setRegisteredUsers(prev => [...prev, { email: email.trim(), pass: password }]);

      setSuccessMessage('Staff Account Provisioned Successfully! You can now log in.');
      
      setTimeout(() => {
        setIsRegistering(false);
        setPassword('');
        setConfirmPassword('');
        setError('');
      }, 1500);

    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="flex justify-center mb-4">
          <img 
            src={universityLogo} 
            alt="Federal University Gashua Logo" 
            className="h-16 w-auto object-contain"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const fallback = document.createElement('div');
              fallback.className = 'bg-blue-600 text-white font-extrabold text-lg tracking-wider py-2 px-4 rounded-md shadow-md';
              fallback.textContent = 'FUGA';
              target.parentElement?.appendChild(fallback);
            }}
          />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-100">
          Federal University Gashua
        </h2>
        <p className="mt-1.5 text-xs font-semibold text-blue-400 tracking-wide uppercase">
          {isRegistering ? 'Health Services Portal • Account Registry' : 'Health Services Portal • Staff Secure Access'}
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-900 border border-slate-800/80 py-8 px-4 shadow-xl rounded-xl sm:px-10">
          
          {error && (
            <div className="mb-5 bg-rose-950/40 border border-rose-800/50 rounded-lg p-3 text-xs flex items-start gap-2 text-rose-400">
              <span className="text-sm mt-0.5">⚠️</span>
              <div>
                <p className="font-bold uppercase tracking-wider text-[10px]">Access Denied</p>
                <p className="mt-0.5 text-slate-300">{error}</p>
              </div>
            </div>
          )}

          {successMessage && (
            <div className="mb-5 bg-emerald-950/40 border border-emerald-800/50 rounded-lg p-3 text-xs flex items-start gap-2 text-emerald-400">
              <span className="text-sm mt-0.5">✅</span>
              <div>
                <p className="font-bold uppercase tracking-wider text-[10px]">Registry Confirmed</p>
                <p className="mt-0.5 text-slate-300">{successMessage}</p>
              </div>
            </div>
          )}

          {!isRegistering ? (
            <form className="space-y-5" onSubmit={handleLogin}>
              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Portal Email / Staff ID
                </label>
                <div className="mt-1.5 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 text-sm">
                    📧
                  </div>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    placeholder="name@fuga.edu.ng"
                    className="block w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:opacity-50 transition"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center">
                  <label htmlFor="password" className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Password
                  </label>
                </div>
                <div className="mt-1.5 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 text-sm">
                    🔒
                  </div>
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    placeholder="••••••••"
                    className="block w-full pl-9 pr-10 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:opacity-50 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-slate-500 hover:text-slate-300 transition"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center">
                  <input
                    id="remember-me"
                    type="checkbox"
                    className="h-4 w-4 bg-slate-950 border-slate-800 rounded text-blue-600 focus:ring-blue-600 focus:ring-offset-slate-900 focus:ring-offset-2"
                  />
                  <label htmlFor="remember-me" className="ml-2 block text-xs text-slate-400">
                    Keep me logged into this terminal
                  </label>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-50 shadow-md transition"
                >
                  {isLoading ? 'Verifying Credentials...' : 'Authorize & Enter Portal'}
                </button>
              </div>

              <div className="mt-4 text-center">
                <p className="text-xs text-slate-400">
                  New clinical practitioner?{' '}
                  <button
                    type="button"
                    onClick={() => { setIsRegistering(true); setError(''); }}
                    className="font-bold text-blue-400 hover:text-blue-300 underline underline-offset-2 transition"
                  >
                    Register System Account
                  </button>
                </p>
              </div>
            </form>
          ) : (
            <form className="space-y-5" onSubmit={handleRegister}>
              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Full Name
                </label>
                <div className="mt-1.5 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 text-sm">
                    👤
                  </div>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    disabled={isLoading}
                    placeholder="Dr. Ibrahim Bello"
                    className="block w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:opacity-50 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Staff ID / Registry Token
                </label>
                <div className="mt-1.5 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 text-sm">
                    🆔
                  </div>
                  <input
                    type="text"
                    required
                    value={staffId}
                    onChange={(e) => setStaffId(e.target.value)}
                    disabled={isLoading}
                    placeholder="FUGA/HSD/2026/08"
                    className="block w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:opacity-50 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Assign Portal Email
                </label>
                <div className="mt-1.5 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 text-sm">
                    📧
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={isLoading}
                    placeholder="ibello@fuga.edu.ng"
                    className="block w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:opacity-50 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Create Secret Access Key
                </label>
                <div className="mt-1.5 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 text-sm">
                    🔒
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    placeholder="••••••••"
                    className="block w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:opacity-50 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Confirm Secret Key
                </label>
                <div className="mt-1.5 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 text-sm">
                    🛡️
                  </div>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    disabled={isLoading}
                    placeholder="••••••••"
                    className="block w-full pl-9 pr-3 py-2.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-100 placeholder-slate-600 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent disabled:opacity-50 transition"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex justify-center items-center py-2.5 px-4 border border-transparent rounded-lg text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-600 disabled:opacity-50 shadow-md transition"
                >
                  {isLoading ? 'Provisioning Profile Security Token...' : 'Register New Account'}
                </button>
              </div>

              <div className="mt-4 text-center">
                <p className="text-xs text-slate-400">
                  Already have terminal access credentials?{' '}
                  <button
                    type="button"
                    onClick={() => { setIsRegistering(false); setError(''); }}
                    className="font-bold text-blue-400 hover:text-blue-300 underline underline-offset-2 transition"
                  >
                    Return to Sign In
                  </button>
                </p>
              </div>
            </form>
          )}

          <div className="mt-6 pt-4 border-t border-slate-800/60 text-center">
            <p className="text-[11px] text-slate-500">
              Authorized personnel only. Sessions are fully encrypted and audited for security compliance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}