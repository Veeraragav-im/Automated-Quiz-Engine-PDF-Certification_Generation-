import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { ClipboardList, CheckCircle2, XCircle, Award, Search, Filter } from 'lucide-react';
import { AdminSidebar } from '../../components/AdminSidebar';
import { auth, resultsDB, quizzesDB, usersDB } from '../../store/data';

interface EnrichedResult {
  id: string;
  userName: string;
  userEmail: string;
  quizTitle: string;
  score: number;
  total_questions: number;
  passed: boolean;
  certificate_id: string | null;
  attempt_date: string;
}

export default function ViewResults() {
  const navigate = useNavigate();
  const [results, setResults] = useState<EnrichedResult[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'pass' | 'fail'>('all');

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.getCurrentAdmin()) { navigate('/admin/login'); return; }
    
    const loadData = async () => {
      try {
        const [raw, allUsers, allQuizzes] = await Promise.all([
          resultsDB.getAll(),
          usersDB.getAll(),
          quizzesDB.getAll()
        ]);

        const enriched = raw.map(r => {
          const user = allUsers.find(u => String(u.id) === String(r.user_id));
          const quiz = allQuizzes.find(q => String(q.id) === String(r.quiz_id));
          return {
            id: String(r.id),
            userName: user?.name || 'Unknown',
            userEmail: user?.email || '',
            quizTitle: quiz?.title || 'Unknown',
            score: r.score,
            total_questions: r.total_questions,
            passed: r.passed,
            certificate_id: r.certificate_id,
            attempt_date: r.attempt_date,
          };
        }).reverse();
        setResults(enriched);
      } catch (err) {
        console.error('Failed to load results:', err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [navigate]);

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="animate-pulse text-indigo-400">Loading Results...</div>
    </div>
  );


  const filtered = results.filter(r => {
    const matchSearch = r.userName.toLowerCase().includes(search.toLowerCase()) ||
      r.quizTitle.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || (filter === 'pass' && r.passed) || (filter === 'fail' && !r.passed);
    return matchSearch && matchFilter;
  });

  const passCount = results.filter(r => r.passed).length;
  const failCount = results.filter(r => !r.passed).length;
  const passRate = results.length > 0 ? Math.round((passCount / results.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <AdminSidebar />
      <div className="flex-1 lg:ml-64">
        <div className="lg:hidden h-14" />
        <div className="p-6 lg:p-8">
          <div className="mb-8">
            <h1 className="text-white" style={{ fontWeight: 700, fontSize: '1.5rem' }}>View Results</h1>
            <p className="text-slate-400" style={{ fontSize: '0.875rem' }}>All quiz attempts and scores</p>
          </div>

          {/* Stats summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Total Attempts', value: results.length, color: 'text-white', bg: 'bg-slate-700/50' },
              { label: 'Passed', value: passCount, color: 'text-green-400', bg: 'bg-green-900/20' },
              { label: 'Failed', value: failCount, color: 'text-red-400', bg: 'bg-red-900/20' },
              { label: 'Pass Rate', value: `${passRate}%`, color: 'text-amber-400', bg: 'bg-amber-900/20' },
            ].map(s => (
              <div key={s.label} className={`${s.bg} rounded-xl border border-slate-700/50 p-4 text-center`}>
                <p className={s.color} style={{ fontWeight: 700, fontSize: '1.5rem' }}>{s.value}</p>
                <p className="text-slate-400" style={{ fontSize: '0.75rem' }}>{s.label}</p>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="flex items-center gap-3 mb-6 flex-wrap">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="text" placeholder="Search by user or quiz..." value={search} onChange={e => setSearch(e.target.value)}
                className="pl-9 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                style={{ fontSize: '0.875rem', width: '250px' }} />
            </div>
            <div className="flex items-center gap-1 bg-slate-800 border border-slate-700 rounded-xl p-1">
              <Filter size={14} className="text-slate-500 ml-2" />
              {(['all', 'pass', 'fail'] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`px-3 py-1.5 rounded-lg capitalize transition-colors ${filter === f ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
                  style={{ fontSize: '0.8rem', fontWeight: filter === f ? 600 : 400 }}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Results Table */}
          <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-700">
                    {['User', 'Quiz', 'Score', '%', 'Status', 'Certificate', 'Date'].map(h => (
                      <th key={h} className="text-left py-3.5 px-4 text-slate-400" style={{ fontSize: '0.8rem', fontWeight: 500 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(r => {
                    const pct = Math.round((r.score / r.total_questions) * 100);
                    return (
                      <tr key={r.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                        <td className="py-3.5 px-4">
                          <p className="text-white" style={{ fontSize: '0.875rem', fontWeight: 500 }}>{r.userName}</p>
                          <p className="text-slate-500" style={{ fontSize: '0.75rem' }}>{r.userEmail}</p>
                        </td>
                        <td className="py-3.5 px-4 text-slate-300" style={{ fontSize: '0.875rem', maxWidth: '150px' }}>
                          <span className="block truncate">{r.quizTitle}</span>
                        </td>
                        <td className="py-3.5 px-4 text-white" style={{ fontSize: '0.875rem', fontWeight: 600 }}>
                          {r.score}/{r.total_questions}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                              <div className={`h-full rounded-full ${r.passed ? 'bg-green-500' : 'bg-red-500'}`} style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-slate-300" style={{ fontSize: '0.8rem' }}>{pct}%</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          {r.passed
                            ? <span className="flex items-center gap-1 px-2 py-0.5 bg-green-900/40 text-green-300 rounded-lg text-xs"><CheckCircle2 size={11} /> Pass</span>
                            : <span className="flex items-center gap-1 px-2 py-0.5 bg-red-900/40 text-red-300 rounded-lg text-xs"><XCircle size={11} /> Fail</span>
                          }
                        </td>
                        <td className="py-3.5 px-4">
                          {r.certificate_id
                            ? <span className="flex items-center gap-1 text-amber-400 text-xs"><Award size={12} /> {r.certificate_id}</span>
                            : <span className="text-slate-600 text-xs">—</span>
                          }
                        </td>
                        <td className="py-3.5 px-4 text-slate-400" style={{ fontSize: '0.8rem' }}>
                          {new Date(r.attempt_date).toLocaleDateString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {filtered.length === 0 && (
              <div className="text-center py-12">
                <ClipboardList className="text-slate-700 mx-auto mb-3" size={40} />
                <p className="text-slate-500">No results found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
