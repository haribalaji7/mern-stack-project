import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { Mail, Lock, AlertTriangle, GraduationCap, CheckCircle2, Sparkles, ArrowRight } from 'lucide-react';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const submitCredentials = async (credentials) => {
    setError('');
    setLoading(true);
    try {
      const data = await login(credentials);
      toast.success(`Welcome back, ${data.user.name}`);
      navigate(data.user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitCredentials(formData);
  };

  const fillAndLoginDemo = (email) => {
    const creds = { email, password: 'password123' };
    setFormData(creds);
    submitCredentials(creds);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-canvas">
      {/* Left Brand Showcase */}
      <div className="hidden lg:flex lg:col-span-5 bg-navy-900 text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-teal-600/20 blur-3xl" />
        <div className="absolute -left-20 bottom-10 w-64 h-64 rounded-full bg-mist/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center ring-1 ring-mist/40">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="font-display font-bold text-xl tracking-tight">InternPortal</span>
            <p className="text-xs text-mist/80">University Placement Network</p>
          </div>
        </div>

        <div className="relative z-10 space-y-6 my-auto">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-600/20 border border-teal-400/30 text-mist text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Campus Recruitment 2026
          </span>
          <h1 className="font-display text-4xl font-extrabold leading-tight">
            Launch your career from campus to industry.
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed max-w-md">
            Discover verified internships and graduate roles, check CGPA & skill eligibility automatically, and track every application stage in real time.
          </p>

          <div className="space-y-3 pt-2">
            {[
              'One-click apply with saved PDF Resume Vault',
              'Live 5-stage application status timeline',
              'Direct Placement Cell feedback & interview updates',
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5 text-sm text-mist">
                <CheckCircle2 className="w-4 h-4 text-teal-400 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 pt-6 border-t border-navy-800 text-xs text-slate-400">
          Training & Placement Cell • Secure Role-Based Portal
        </div>
      </div>

      {/* Right Login Form */}
      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md card p-8 shadow-lg border-slate-200">
          <div className="mb-7">
            <div className="lg:hidden flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 bg-navy-900 rounded-xl flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-mist" />
              </div>
              <span className="font-display font-bold text-lg text-navy-900">InternPortal</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-navy-900">Welcome back</h2>
            <p className="text-slate-500 text-sm mt-1">Sign in to access your placement workspace</p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                College Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  className="input-field pl-10"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="student@college.edu"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  className="input-field pl-10"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
              {loading ? 'Signing in...' : (
                <>
                  Sign In <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Access */}
          <div className="mt-6 pt-5 border-t border-slate-200">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 text-center mb-3">
              Quick Demo Access
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => fillAndLoginDemo('student@college.edu')}
                className="btn-secondary py-2 text-xs font-semibold"
              >
                Student Demo
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => fillAndLoginDemo('admin@college.edu')}
                className="btn-navy py-2 text-xs font-semibold"
              >
                Admin Demo
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            New to InternPortal?{' '}
            <Link to="/register" className="text-teal-600 font-semibold hover:text-teal-700 hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
