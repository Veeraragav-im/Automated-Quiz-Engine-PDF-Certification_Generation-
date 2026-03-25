import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Users, Trash2, Eye, Mail, Calendar, BarChart3, AlertTriangle, Search, RefreshCw } from 'lucide-react';
import { AdminSidebar } from '../../components/AdminSidebar';
import { auth, usersDB, resultsDB, initStorage, User, Result } from '../../store/data';

const safeDate = (val: string) => {
  try { const d = new Date(val); return isNaN(d.getTime()) ? 'N/A' : d.toLocaleDateString(); }
  catch { return 'N/A'; }
};

export default function ManageUsers() {
  const navigate = useNavigate();
  const [users, setUsers] = useState<User[]>([]);
  const [allResults, setAllResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | number | null>(null);
  const [search, setSearch] = useState('');
  const [viewUser, setViewUser] = useState<User | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [uData, rData] = await Promise.all([
        usersDB.getAll(),
        resultsDB.getAll()
      ]);
      setUsers(uData);
      setAllResults(rData);
    } catch (err) {
      console.error('Failed to load users data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!auth.getCurrentAdmin()) { navigate('/admin/login'); return; }
    loadData();
  }, [navigate]);

  const handleReset = () => {
    // Resetting MySQL database via frontend is not supported for security.
    alert('Resetting MySQL data should be done via workbench or a dedicated admin script.');
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await usersDB.delete(deleteId);
      loadData();
    } catch (err) {
      alert('Failed to delete user');
    }
    setDeleteId(null);
  };

  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const getUserStats = (userId: string | number) => {
    const results = allResults.filter(r => String(r.user_id) === String(userId));
    return {
      attempts: results.length,
      passed: results.filter(r => r.passed).length,
      certs: results.filter(r => r.certificate_id).length,
    };
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <AdminSidebar />
      <div className="flex-1 lg:ml-64">
        <div className="lg:hidden h-14" />
        <div className="p-6 lg:p-8">
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <div>
              <h1 className="text-white" style={{ fontWeight: 700, fontSize: '1.5rem' }}>Manage Users</h1>
              <p className="text-slate-400" style={{ fontSize: '0.875rem' }}>{users.length} registered users</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2 bg-slate-700 border border-slate-600 rounded-xl text-slate-300 hover:bg-slate-600 transition-colors"
                style={{ fontSize: '0.8rem', fontWeight: 500 }}
                title="Restore seed demo users"
              >
                <RefreshCw size={14} /> Reset Demo Data
              </button>
              <div className="flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl">
                <Users size={16} className="text-indigo-400" />
                <span className="text-white" style={{ fontWeight: 700 }}>{users.length}</span>
                <span className="text-slate-400" style={{ fontSize: '0.8rem' }}>Total</span>
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="relative mb-6 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              style={{ fontSize: '0.875rem' }}
            />
          </div>

          {/* Table */}
          <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700 bg-slate-800/50">
                    {['#', 'Name', 'Email', 'Joined', 'Attempts', 'Passed', 'Certs', 'Actions'].map(h => (
                      <th key={h} className="text-left py-3.5 px-4 text-slate-400" style={{ fontSize: '0.8rem', fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((user, idx) => {
                    const stats = getUserStats(user.id);
                    return (
                      <tr key={user.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                        <td className="py-3.5 px-4 text-slate-500" style={{ fontSize: '0.875rem' }}>{idx + 1}</td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-indigo-900/60 rounded-full flex items-center justify-center flex-shrink-0">
                              <span className="text-indigo-300" style={{ fontSize: '0.8rem', fontWeight: 700 }}>
                                {user.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <span className="text-white" style={{ fontSize: '0.875rem', fontWeight: 500 }}>{user.name}</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-400" style={{ fontSize: '0.875rem' }}>{user.email}</td>
                        <td className="py-3.5 px-4 text-slate-400" style={{ fontSize: '0.8rem' }}>{safeDate(user.created_at)}</td>
                        <td className="py-3.5 px-4 text-white" style={{ fontSize: '0.875rem', fontWeight: 600 }}>{stats.attempts}</td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded-lg text-xs font-medium ${stats.passed > 0 ? 'bg-green-900/40 text-green-300' : 'bg-slate-700 text-slate-400'}`}>{stats.passed}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className={`px-2 py-0.5 rounded-lg text-xs font-medium ${stats.certs > 0 ? 'bg-amber-900/40 text-amber-300' : 'bg-slate-700 text-slate-400'}`}>{stats.certs}</span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex gap-1.5">
                            <button onClick={() => setViewUser(user)} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-900/30 rounded-lg transition-colors" title="View Details">
                              <Eye size={14} />
                            </button>
                            <button onClick={() => setDeleteId(user.id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-900/30 rounded-lg transition-colors" title="Delete User">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {loading && (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto mb-3" />
                <p className="text-slate-500">Loading users...</p>
              </div>
            )}
            {!loading && filtered.length === 0 && (
              <div className="text-center py-12">
                <Users className="text-slate-700 mx-auto mb-3" size={40} />
                <p className="text-slate-500">No users found</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* View User Modal */}
      {viewUser && (() => {
        const stats = getUserStats(viewUser.id);
        const results = allResults.filter(r => String(r.user_id) === String(viewUser.id));
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
            <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 w-full max-w-md shadow-2xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-indigo-600 rounded-full flex items-center justify-center">
                  <span className="text-white" style={{ fontSize: '1.2rem', fontWeight: 700 }}>{viewUser.name.charAt(0)}</span>
                </div>
                <div>
                  <h2 className="text-white" style={{ fontWeight: 700 }}>{viewUser.name}</h2>
                  <p className="text-slate-400" style={{ fontSize: '0.875rem' }}>{viewUser.email}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-6">
                {[{ l: 'Attempts', v: stats.attempts, c: 'text-indigo-400' }, { l: 'Passed', v: stats.passed, c: 'text-green-400' }, { l: 'Certs', v: stats.certs, c: 'text-amber-400' }].map(s => (
                  <div key={s.l} className="bg-slate-700/50 rounded-xl p-3 text-center">
                    <p className={s.c} style={{ fontWeight: 700, fontSize: '1.3rem' }}>{s.v}</p>
                    <p className="text-slate-500" style={{ fontSize: '0.72rem' }}>{s.l}</p>
                  </div>
                ))}
              </div>
              <div className="space-y-2 mb-6">
                <div className="flex items-center gap-2 text-slate-400" style={{ fontSize: '0.8rem' }}>
                  <Mail size={13} /> {viewUser.email}
                </div>
                <div className="flex items-center gap-2 text-slate-400" style={{ fontSize: '0.8rem' }}>
                  <Calendar size={13} /> Joined: {safeDate(viewUser.created_at)}
                </div>
                <div className="flex items-center gap-2 text-slate-400" style={{ fontSize: '0.8rem' }}>
                  <BarChart3 size={13} /> Pass Rate: {results.length > 0 ? Math.round((stats.passed / results.length) * 100) : 0}%
                </div>
              </div>
              <button onClick={() => setViewUser(null)} className="w-full py-2.5 border border-slate-600 text-slate-300 rounded-xl hover:bg-slate-700 transition-colors">Close</button>
            </div>
          </div>
        );
      })()}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 max-w-sm w-full">
            <AlertTriangle className="text-red-400 mx-auto mb-3" size={36} />
            <h3 className="text-white text-center mb-2" style={{ fontWeight: 700 }}>Delete User?</h3>
            <p className="text-slate-400 text-center mb-6" style={{ fontSize: '0.875rem' }}>This will permanently remove the user account.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 border border-slate-600 text-slate-300 rounded-xl hover:bg-slate-700 transition-colors">Cancel</button>
              <button onClick={handleDelete} className="flex-1 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-500 transition-colors" style={{ fontWeight: 600 }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
