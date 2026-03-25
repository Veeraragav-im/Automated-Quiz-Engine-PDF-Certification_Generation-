import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { BookOpenCheck, User, Lock, Eye, EyeOff, AlertCircle, Shield } from 'lucide-react';
import { auth } from '../../store/data';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const admin = await auth.loginAdmin(form.username, form.password);
      if (admin) {
        auth.setCurrentAdmin(admin);
        navigate('/admin/dashboard');
      } else {
        setError('Invalid admin credentials. Please try again.');
      }
    } catch (err: any) {
      setError(err.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl shadow-2xl mb-4">
            <BookOpenCheck className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-white" style={{ fontWeight: 700, fontSize: '1.75rem' }}>Admin Portal</h1>
          <p className="text-slate-400 mt-1">Sign in to access the admin dashboard</p>
          <div className="inline-flex items-center gap-1.5 mt-2 px-3 py-1 bg-amber-900/30 border border-amber-700/40 rounded-full">
            <Shield size={13} className="text-amber-400" />
            <span className="text-amber-400" style={{ fontSize: '0.75rem' }}>Secure Admin Access</span>
          </div>
        </div>

        <div className="bg-slate-800 rounded-2xl border border-slate-700 p-8 shadow-2xl">
          {error && (
            <div className="flex items-center gap-2 p-3 bg-red-900/40 border border-red-700 rounded-xl mb-6 text-red-300">
              <AlertCircle size={16} />
              <span style={{ fontSize: '0.875rem' }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-slate-300 mb-2" style={{ fontSize: '0.875rem', fontWeight: 500 }}>Admin Username</label>
              <div className="relative">
                <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                  className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-colors"
                  placeholder="admin"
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
              {loading ? 'Signing In...' : 'Admin Sign In'}
            </button>
          </form>

          <div className="mt-4 p-3 bg-slate-700/50 rounded-xl text-center">
            <p className="text-slate-400" style={{ fontSize: '0.75rem' }}>
              Demo credentials: <code className="text-indigo-300">admin</code> / <code className="text-indigo-300">admin123</code>
            </p>
          </div>
        </div>

        <p className="text-center text-slate-600 mt-6" style={{ fontSize: '0.75rem' }}>
          <Link to="/" className="text-slate-500 hover:text-slate-400 transition-colors">← Back to Home</Link>
        </p>
      </div>
    </div>
  );
}
