import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { BookOpenCheck, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { auth } from '../store/data';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await auth.loginUser(form.email, form.password);
      if (user) {
        auth.setCurrentUser(user);
        navigate('/dashboard');
      } else {
        setError('Invalid email or password. Please try again.');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = () => setForm({ email: 'john@example.com', password: 'password123' });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-xl">
              <BookOpenCheck className="w-6 h-6 text-white" />
            </div>
          </Link>
          <h1 className="text-white" style={{ fontWeight: 700, fontSize: '1.75rem' }}>Welcome Back</h1>
          <p className="text-slate-400 mt-1">Sign in to your QuizCert account</p>
        </div>

        {/* Card */}
        <div className="bg-slate-800 rounded-2xl border border-slate-700 p-8 shadow-2xl">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-900/40 border border-red-700 rounded-xl mb-6 text-red-300">
              <AlertCircle size={16} />
              <span style={{ fontSize: '0.875rem' }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-slate-300 mb-2" style={{ fontSize: '0.875rem', fontWeight: 500 }}>Email Address</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm({ ...form, email: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 mb-2" style={{ fontSize: '0.875rem', fontWeight: 500 }}>Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="w-full pl-10 pr-12 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                  placeholder="••••••••"
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl hover:from-indigo-500 hover:to-purple-500 transition-all shadow-lg disabled:opacity-60"
              style={{ fontWeight: 600 }}
            >
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-4">
            <button
              onClick={fillDemo}
              className="w-full py-2 border border-slate-600 text-slate-400 rounded-xl hover:bg-slate-700 transition-colors"
              style={{ fontSize: '0.8rem' }}
            >
              Use Demo Account (john@example.com)
            </button>
          </div>

          <p className="text-center text-slate-400 mt-6" style={{ fontSize: '0.875rem' }}>
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-400 hover:text-indigo-300 transition-colors" style={{ fontWeight: 600 }}>
              Register here
            </Link>
          </p>
        </div>

        <p className="text-center text-slate-600 mt-6" style={{ fontSize: '0.75rem' }}>
          Admin?{' '}
          <Link to="/admin/login" className="text-slate-500 hover:text-slate-400 transition-colors">
            Admin Login →
          </Link>
        </p>
      </div>
    </div>
  );
}
