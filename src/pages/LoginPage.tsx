import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Shield, KeyRound, Mail, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';
import { useToast } from '../context/ToastContext.js';
import { API_V1_URL } from '../config/api.js';

interface QuickLoginProfile {
  label: string;
  email: string;
  role: 'ADMIN' | 'FACULTY' | 'STUDENT';
  hoverTextClass: string;
  spinnerBorderClass: string;
  badgeClass: string;
}

const QUICK_LOGIN_PROFILES: QuickLoginProfile[] = [
  {
    label: 'System Administrator',
    email: 'admin@orchestra.edu',
    role: 'ADMIN',
    hoverTextClass: 'group-hover:text-purple-400',
    spinnerBorderClass: 'border-purple-400',
    badgeClass: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
  },
  {
    label: 'Faculty 1 — AR101-SBIT3D',
    email: 'cabunoc.joshlister.isturis@gmail.com',
    role: 'FACULTY',
    hoverTextClass: 'group-hover:text-blue-400',
    spinnerBorderClass: 'border-blue-400',
    badgeClass: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  },
  {
    label: 'Faculty 2 — CC105',
    email: 'juztyned@gmail.com',
    role: 'FACULTY',
    hoverTextClass: 'group-hover:text-sky-400',
    spinnerBorderClass: 'border-sky-400',
    badgeClass: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
  },
  {
    label: 'Student 1 — AR101-SBIT3D',
    email: 'example2@gmail.com',
    role: 'STUDENT',
    hoverTextClass: 'group-hover:text-emerald-400',
    spinnerBorderClass: 'border-emerald-400',
    badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  },
];

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeQuickEmail, setActiveQuickEmail] = useState<string | null>(null);

  const executeAuth = async (authEmail: string, authPass: string) => {
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch(`${API_V1_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmail, password: authPass }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Invalid credentials');
      }

      const { token, user } = data.data;
      login(token, user);
      toast.success('Welcome Back', `Authenticated as ${user.firstName} ${user.lastName} (${user.role}).`);

      // Role-safe destination routing
      const from = (location.state as any)?.from?.pathname;
      const isValidFrom = from && from !== '/login' && from !== '/';

      if (isValidFrom) {
        if (from.startsWith('/admin') && user.role === 'ADMIN') {
          navigate(from, { replace: true });
          return;
        }
        if (from.startsWith('/faculty') && (user.role === 'FACULTY' || user.role === 'ADMIN')) {
          navigate(from, { replace: true });
          return;
        }
        if (from.startsWith('/student') && (user.role === 'STUDENT' || user.role === 'ADMIN')) {
          navigate(from, { replace: true });
          return;
        }
      }

      if (user.role === 'ADMIN') {
        navigate('/admin/users', { replace: true });
      } else if (user.role === 'FACULTY') {
        navigate('/faculty', { replace: true });
      } else {
        navigate('/student/attendance', { replace: true });
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setIsLoading(false);
      setActiveQuickEmail(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await executeAuth(email, password);
  };

  const handleQuickLogin = async (presetEmail: string) => {
    setEmail(presetEmail);
    setPassword('Password123!');
    setActiveQuickEmail(presetEmail);
    await executeAuth(presetEmail, 'Password123!');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Background ambient decorative glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md z-10">
        {/* Header Branding */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-lg shadow-blue-500/25 mb-4">
            <Shield className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">ORCHESTRA</h1>
          <p className="text-slate-400 text-sm mt-1">IoT Classroom Attendance & Trust Framework</p>
        </div>

        {/* Card */}
        <div className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-white">Console Authentication</h2>
            <p className="text-xs text-slate-400 mt-1">Sign in to access your admin, faculty, or student console</p>
          </div>

          {error && (
            <div className="mb-6 p-3 rounded-lg bg-red-500/10 border border-red-500/30 flex items-center gap-3 text-red-400 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-slate-300 mb-1.5">
                Institutional Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  spellCheck={false}
                  enterKeyHint="next"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="cabunoc.joshlister.isturis@gmail.com"
                  required
                  className="w-full bg-slate-950/60 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-xs font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  enterKeyHint="done"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  required
                  className="w-full bg-slate-950/60 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[44px] mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium py-2.5 px-4 rounded-xl shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 text-sm transition-all duration-150 disabled:opacity-50"
            >
              {isLoading && !activeQuickEmail ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Credentials — Admin, Faculty & Student */}
          <div className="mt-8 pt-6 border-t border-slate-800">
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
              <span>1-Click Quick Login Profiles:</span>
            </div>
            <div className="grid grid-cols-1 gap-2">
              {QUICK_LOGIN_PROFILES.map((profile) => (
                <button
                  key={profile.email}
                  type="button"
                  disabled={isLoading}
                  onClick={() => handleQuickLogin(profile.email)}
                  className="w-full min-h-[44px] text-left p-2.5 rounded-lg bg-slate-950/50 hover:bg-slate-800/80 border border-slate-800 hover:border-slate-700 transition flex items-center justify-between gap-3 group disabled:opacity-60"
                >
                  <div className="min-w-0">
                    <div className={`text-xs font-semibold text-white ${profile.hoverTextClass} flex items-center gap-2`}>
                      <span className="truncate">{profile.label}</span>
                      {activeQuickEmail === profile.email && (
                        <div className={`w-3 h-3 shrink-0 border-2 ${profile.spinnerBorderClass} border-t-transparent rounded-full animate-spin`} />
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate">
                      {profile.email} &bull; Pass: Password123!
                    </div>
                  </div>
                  <span className={`shrink-0 text-[10px] font-mono font-medium px-2 py-0.5 rounded border ${profile.badgeClass}`}>
                    {profile.role}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="text-center mt-6">
          <Link
            to="/otp"
            className="text-xs text-slate-400 hover:text-white transition underline underline-offset-4"
          >
            Forgot badge? Go to Student Keypad OTP Ingress &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
};
