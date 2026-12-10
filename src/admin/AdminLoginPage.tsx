import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import { usePageMeta, useSiteData } from '../context/SiteContext';

export function AdminLoginPage() {
  const { isAuthenticated, login, setupInitialAdmin } = useAdminAuth();
  const { data } = useSiteData();
  const navigate = useNavigate();

  const [checkingStatus, setCheckingStatus] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);

  // Login fields
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');

  // First-run setup fields
  const [fullName, setFullName] = useState('Dr. Ajay Singh Amera');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  usePageMeta('Admin Login — Academic Plus', 'Protected administrator sign-in for Academic Plus CMS.');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/admin/auth/status')
      .then((res) => res.json())
      .then((json) => {
        if (!cancelled) {
          setNeedsSetup(Boolean(json.needsSetup));
        }
      })
      .catch(() => {
        if (!cancelled) setNeedsSetup(false);
      })
      .finally(() => {
        if (!cancelled) setCheckingStatus(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(identifier, password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (setupPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (setupPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await setupInitialAdmin({
        full_name: fullName.trim() || 'Administrator',
        email: email.trim(),
        username: username.trim() || email.trim().split('@')[0],
        password: setupPassword,
      });
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Administrator setup failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#101D36] px-4 py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <img
            src={data?.settings.logo_url || '/assets/brand/logo.png'}
            alt="Academic Plus"
            referrerPolicy="no-referrer"
            className="mx-auto h-16 w-16 rounded-full bg-white object-contain p-1 shadow-lg"
          />
          <h1 className="mt-4 font-display text-2xl font-extrabold text-white">
            <span className="text-[#F5B400]">ACADEMIC</span> PLUS Admin
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            {needsSetup
              ? 'First-Time Secure Administrator Setup'
              : 'Protected Content Management Sign In'}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white p-7 shadow-2xl sm:p-8">
          {checkingStatus ? (
            <div className="py-8 text-center text-sm text-slate-500">
              Checking administrator status...
            </div>
          ) : needsSetup ? (
            <form onSubmit={handleSetup} className="space-y-4">
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
                <strong className="font-bold">Initial Setup:</strong> No administrator account exists yet. Create your primary admin login below. This one-time setup locks automatically once saved.
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
                >
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="setup-name" className="mb-1 block text-xs font-bold text-[#101D36]">
                  Administrator Full Name
                </label>
                <input
                  id="setup-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#101D36] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="setup-email" className="mb-1 block text-xs font-bold text-[#101D36]">
                  Admin Email Address
                </label>
                <input
                  id="setup-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@academicplus.in"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#101D36] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="setup-username" className="mb-1 block text-xs font-bold text-[#101D36]">
                  Username
                </label>
                <input
                  id="setup-username"
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#101D36] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="setup-pass" className="mb-1 block text-xs font-bold text-[#101D36]">
                  Password (min. 8 characters)
                </label>
                <input
                  id="setup-pass"
                  type="password"
                  required
                  minLength={8}
                  value={setupPassword}
                  onChange={(e) => setSetupPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#101D36] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="setup-confirm" className="mb-1 block text-xs font-bold text-[#101D36]">
                  Confirm Password
                </label>
                <input
                  id="setup-confirm"
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#101D36] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#F5B400] px-5 py-3 text-sm font-extrabold text-[#101D36] hover:bg-[#FFC526] disabled:opacity-60"
              >
                <UserPlus className="h-4 w-4" />
                {submitting ? 'Creating Admin Account...' : 'Create Administrator & Enter Dashboard'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700"
                >
                  {error}
                </div>
              )}

              <div>
                <label htmlFor="login-id" className="mb-1 block text-xs font-bold text-[#101D36]">
                  Email or Username
                </label>
                <input
                  id="login-id"
                  type="text"
                  required
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter admin email or username"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#101D36] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="login-pass" className="mb-1 block text-xs font-bold text-[#101D36]">
                  Password
                </label>
                <input
                  id="login-pass"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#101D36] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#101D36] px-5 py-3 text-sm font-bold text-white hover:bg-[#18294A] disabled:opacity-60"
              >
                <Lock className="h-4 w-4 text-[#F5B400]" />
                {submitting ? 'Signing In...' : 'Sign In to Admin Dashboard'}
              </button>

              <p className="flex items-center justify-center gap-1.5 pt-2 text-xs text-slate-500">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Protected server-side session authentication
              </p>
            </form>
          )}
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-[#F5B400]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Academic Plus Website
          </Link>
        </div>
      </div>
    </div>
  );
}
