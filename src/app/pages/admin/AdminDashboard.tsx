import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { Users, BookOpen, HelpCircle, ClipboardList, Award, TrendingUp, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { AdminSidebar } from '../../components/AdminSidebar';
import { auth, statsDB, resultsDB, quizzesDB, usersDB, certificatesDB } from '../../store/data';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

interface Stats {
  totalUsers: number;
  totalQuizzes: number;
  totalQuestions: number;
  totalAttempts: number;
  totalCertificates: number;
  passRate: number;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalQuizzes: 0, totalQuestions: 0, totalAttempts: 0, totalCertificates: 0, passRate: 0 });
  const [recentResults, setRecentResults] = useState<any[]>([]);
  const [quizPerformance, setQuizPerformance] = useState<any[]>([]);
  const [pieData, setPieData] = useState<{name: string, value: number}[]>([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const admin = auth.getCurrentAdmin();
    if (!admin) { navigate('/admin/login'); return; }

    const loadAdminData = async () => {
      try {
        const [sData, allResults, quizzes] = await Promise.all([
          statsDB.getStats(),
          resultsDB.getAll(),
          quizzesDB.getAll()
        ]);
        
        setStats(sData);

        // Recent results (top 5)
        const recent = allResults.slice().reverse().slice(0, 5);
        setRecentResults(recent);

        // Quiz performance data
        const perfData = quizzes.map(q => {
          const qResults = allResults.filter(r => String(r.quiz_id) === String(q.id));
          const passed = qResults.filter(r => r.passed).length;
          return { name: q.title.split(' ').slice(0, 2).join(' '), attempts: qResults.length, passed };
        }).filter(d => d.attempts > 0);
        setQuizPerformance(perfData);

        // Pie chart data
        const passedCount = allResults.filter(r => r.passed).length;
        const failedCount = allResults.length - passedCount;
        setPieData([
          { name: 'Passed', value: passedCount },
          { name: 'Failed', value: failedCount },
        ]);

      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setLoading(false);
      }
    };

    loadAdminData();
  }, [navigate]);

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="animate-pulse text-indigo-400">Loading Dashboard...</div>
    </div>
  );


  const statCards = [
    { icon: Users, label: 'Total Users', value: stats.totalUsers, color: 'from-blue-500 to-indigo-600', bg: 'bg-blue-900/20', link: '/admin/users' },
    { icon: BookOpen, label: 'Total Quizzes', value: stats.totalQuizzes, color: 'from-purple-500 to-violet-600', bg: 'bg-purple-900/20', link: '/admin/quizzes' },
    { icon: HelpCircle, label: 'Total Questions', value: stats.totalQuestions, color: 'from-cyan-500 to-blue-600', bg: 'bg-cyan-900/20', link: '/admin/questions' },
    { icon: ClipboardList, label: 'Quiz Attempts', value: stats.totalAttempts, color: 'from-orange-500 to-amber-600', bg: 'bg-orange-900/20', link: '/admin/results' },
    { icon: Award, label: 'Certificates', value: stats.totalCertificates, color: 'from-amber-500 to-yellow-500', bg: 'bg-amber-900/20', link: '/admin/certificates' },
    { icon: TrendingUp, label: 'Pass Rate', value: `${stats.passRate}%`, color: 'from-green-500 to-emerald-600', bg: 'bg-green-900/20', link: '/admin/results' },
  ];

  const PIE_COLORS = ['#10b981', '#ef4444'];

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <AdminSidebar />
      <div className="flex-1 lg:ml-64 pt-0 lg:pt-0">
        <div className="lg:hidden h-14" />
        <div className="p-6 lg:p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-white" style={{ fontWeight: 700, fontSize: 'clamp(1.3rem, 3vw, 1.8rem)' }}>Admin Dashboard</h1>
            <p className="text-slate-400">System overview and quick statistics</p>
          </div>

          {/* Stats grid */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
            {statCards.map((s, i) => (
              <Link key={i} to={s.link} className={`${s.bg} rounded-2xl border border-slate-700/50 p-4 hover:border-indigo-600/50 transition-all hover:-translate-y-0.5`}>
                <div className={`w-9 h-9 bg-gradient-to-br ${s.color} rounded-xl flex items-center justify-center mb-3`}>
                  <s.icon size={16} className="text-white" />
                </div>
                <p className="text-white" style={{ fontSize: '1.6rem', fontWeight: 800 }}>{s.value}</p>
                <p className="text-slate-400" style={{ fontSize: '0.72rem' }}>{s.label}</p>
              </Link>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6 mb-8">
            {/* Bar Chart */}
            <div className="lg:col-span-2 bg-slate-800 rounded-2xl border border-slate-700 p-6">
              <h2 className="text-white mb-4" style={{ fontWeight: 600 }}>Quiz Performance</h2>
              {quizPerformance.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={quizPerformance}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff' }} />
                    <Bar dataKey="attempts" fill="#6366f1" radius={[4, 4, 0, 0]} name="Attempts" />
                    <Bar dataKey="passed" fill="#10b981" radius={[4, 4, 0, 0]} name="Passed" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-[200px] flex items-center justify-center text-slate-500">No data yet</div>
              )}
            </div>

            {/* Pie Chart */}
            <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6">
              <h2 className="text-white mb-4" style={{ fontWeight: 600 }}>Pass / Fail</h2>
              {pieData[0].value + pieData[1].value > 0 ? (
                <>
                  <ResponsiveContainer width="100%" height={150}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value">
                        {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#fff' }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex justify-center gap-4 mt-2">
                    {pieData.map((d, i) => (
                      <div key={i} className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: PIE_COLORS[i] }} />
                        <span className="text-slate-400" style={{ fontSize: '0.75rem' }}>{d.name}: {d.value}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="h-[150px] flex items-center justify-center text-slate-500">No data yet</div>
              )}
            </div>
          </div>

          {/* Recent attempts */}
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-white" style={{ fontWeight: 600 }}>Recent Quiz Attempts</h2>
              <Link to="/admin/results" className="text-indigo-400 hover:text-indigo-300 transition-colors" style={{ fontSize: '0.875rem' }}>View All →</Link>
            </div>
            {recentResults.length === 0 ? (
              <p className="text-slate-500 text-center py-6" style={{ fontSize: '0.875rem' }}>No quiz attempts yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-700">
                      {['User', 'Quiz', 'Score', 'Status', 'Date'].map(h => (
                        <th key={h} className="text-left py-3 px-3 text-slate-400" style={{ fontSize: '0.8rem', fontWeight: 500 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {recentResults.map(r => (
                      <tr key={r.id} className="border-b border-slate-700/50 hover:bg-slate-700/30 transition-colors">
                        <td className="py-3 px-3 text-white" style={{ fontSize: '0.875rem' }}>{r.userName}</td>
                        <td className="py-3 px-3 text-slate-300" style={{ fontSize: '0.875rem' }}>{r.quizTitle}</td>
                        <td className="py-3 px-3 text-white" style={{ fontSize: '0.875rem' }}>{Math.round((r.score / r.total_questions) * 100)}%</td>
                        <td className="py-3 px-3">
                          {r.passed
                            ? <span className="flex items-center gap-1 text-green-400" style={{ fontSize: '0.8rem' }}><CheckCircle2 size={13} /> Pass</span>
                            : <span className="flex items-center gap-1 text-red-400" style={{ fontSize: '0.8rem' }}><XCircle size={13} /> Fail</span>
                          }
                        </td>
                        <td className="py-3 px-3 text-slate-400 flex items-center gap-1" style={{ fontSize: '0.8rem' }}>
                          <Clock size={12} /> {new Date(r.attempt_date).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
