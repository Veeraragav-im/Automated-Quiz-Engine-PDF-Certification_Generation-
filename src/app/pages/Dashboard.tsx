import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { BookOpen, Timer, Award, CheckCircle2, XCircle, PlayCircle, BarChart3, Clock, Target } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { auth, quizzesDB, resultsDB, certificatesDB, questionsDB, Quiz, Result } from '../store/data';

const categoryColors: Record<string, { bg: string; text: string; border: string }> = {
  Programming: { bg: 'bg-blue-900/40', text: 'text-blue-300', border: 'border-blue-700/50' },
  Database: { bg: 'bg-green-900/40', text: 'text-green-300', border: 'border-green-700/50' },
  Security: { bg: 'bg-red-900/40', text: 'text-red-300', border: 'border-red-700/50' },
  Backend: { bg: 'bg-purple-900/40', text: 'text-purple-300', border: 'border-purple-700/50' },
};

export default function Dashboard() {
  const navigate = useNavigate();
  const user = auth.getCurrentUser();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [myResults, setMyResults] = useState<Result[]>([]);
  const [myStats, setMyStats] = useState({ attempted: 0, passed: 0, certs: 0 });

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    
    const loadData = async () => {
      try {
        const [allQuizzes, results, certs] = await Promise.all([
          quizzesDB.getAll(),
          resultsDB.getMyResults(),
          certificatesDB.getMyCertificates()
        ]);
        
        setQuizzes(allQuizzes);
        setMyResults(results);
        setMyStats({ 
          attempted: results.length, 
          passed: results.filter(r => r.passed).length, 
          certs: certs.length 
        });
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      }
    };

    loadData();
  }, [user]);

  if (!user) return null;

  const getQuizResult = (quizId: string | number) => myResults.filter(r => String(r.quiz_id) === String(quizId)).sort((a, b) => new Date(b.attempt_date).getTime() - new Date(a.attempt_date).getTime())[0];
  const getQuestionCount = (quizId: string | number) => 0; // Backend returns question count in quiz object usually, or we can fetch it. For now, let's keep it simple or fix it.


  const statCards = [
    { icon: BookOpen, label: 'Quizzes Taken', value: myStats.attempted, color: 'from-blue-600 to-indigo-600' },
    { icon: CheckCircle2, label: 'Passed', value: myStats.passed, color: 'from-green-600 to-emerald-600' },
    { icon: Award, label: 'Certificates', value: myStats.certs, color: 'from-amber-500 to-orange-500' },
    { icon: Target, label: 'Available Quizzes', value: quizzes.length, color: 'from-purple-600 to-violet-600' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 pt-16">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-white" style={{ fontWeight: 700, fontSize: 'clamp(1.5rem, 3vw, 2rem)' }}>
            Welcome back, <span className="text-indigo-400">{user.name}!</span>
          </h1>
          <p className="text-slate-400 mt-1">Ready to test your knowledge and earn certificates?</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((s, i) => (
            <div key={i} className="bg-slate-800 rounded-2xl border border-slate-700 p-5">
              <div className={`w-10 h-10 bg-gradient-to-br ${s.color} rounded-xl flex items-center justify-center mb-3`}>
                <s.icon size={20} className="text-white" />
              </div>
              <p className="text-white" style={{ fontSize: '1.75rem', fontWeight: 700 }}>{s.value}</p>
              <p className="text-slate-400" style={{ fontSize: '0.8rem' }}>{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Quiz Cards */}
          <div className="lg:col-span-2">
            <h2 className="text-white mb-4" style={{ fontWeight: 600, fontSize: '1.1rem' }}>Available Quizzes</h2>
            <div className="space-y-4">
              {quizzes.map(quiz => {
                const result = getQuizResult(quiz.id);
                const qCount = getQuestionCount(quiz.id);
                const colors = categoryColors[quiz.category] || { bg: 'bg-slate-700/40', text: 'text-slate-300', border: 'border-slate-600/50' };
                return (
                  <div key={quiz.id} className="bg-slate-800 rounded-2xl border border-slate-700 p-5 hover:border-indigo-600 transition-all">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className={`px-2 py-0.5 rounded-lg text-xs font-medium ${colors.bg} ${colors.text} border ${colors.border}`}>
                            {quiz.category}
                          </span>
                          {result && (
                            result.passed
                              ? <span className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs bg-green-900/40 text-green-300 border border-green-700/50"><CheckCircle2 size={11} /> Passed</span>
                              : <span className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs bg-red-900/40 text-red-300 border border-red-700/50"><XCircle size={11} /> Failed</span>
                          )}
                        </div>
                        <h3 className="text-white mb-1" style={{ fontWeight: 600 }}>{quiz.title}</h3>
                        <p className="text-slate-400 mb-3" style={{ fontSize: '0.8rem', lineHeight: 1.5 }}>{quiz.description}</p>
                        <div className="flex items-center gap-4" style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                          <span className="flex items-center gap-1"><Timer size={13} /> {quiz.time_limit} minutes</span>
                          <span className="flex items-center gap-1"><BookOpen size={13} /> {qCount} questions</span>
                          <span className="flex items-center gap-1"><Target size={13} /> Pass: {quiz.pass_percentage}%</span>
                        </div>
                        {result && (
                          <div className="mt-2 text-xs text-slate-500">
                            Last attempt: {Math.round((result.score / result.total_questions) * 100)}% — {new Date(result.attempt_date).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                      <Link
                        to={`/quiz/${quiz.id}`}
                        className="flex-shrink-0 flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors"
                        style={{ fontSize: '0.875rem', fontWeight: 600 }}
                      >
                        <PlayCircle size={16} />
                        {result ? 'Retry' : 'Start'}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Results */}
          <div>
            <h2 className="text-white mb-4" style={{ fontWeight: 600, fontSize: '1.1rem' }}>Recent Results</h2>
            {myResults.length === 0 ? (
              <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 text-center">
                <BarChart3 className="text-slate-600 mx-auto mb-3" size={36} />
                <p className="text-slate-400" style={{ fontSize: '0.875rem' }}>No quiz attempts yet. Start a quiz to see your results here!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {myResults.slice().reverse().slice(0, 6).map(result => {
                  const quiz = quizzes.find(q => String(q.id) === String(result.quiz_id));
                  const pct = Math.round((result.score / result.total_questions) * 100);
                  return (
                    <div key={result.id} className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="text-white" style={{ fontSize: '0.875rem', fontWeight: 600 }}>{quiz?.title || 'Unknown Quiz'}</p>
                        {result.passed
                          ? <CheckCircle2 size={16} className="text-green-400 flex-shrink-0" />
                          : <XCircle size={16} className="text-red-400 flex-shrink-0" />
                        }
                      </div>
                      <div className="mb-2">
                        <div className="flex justify-between text-xs text-slate-400 mb-1">
                          <span>Score</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${result.passed ? 'bg-green-500' : 'bg-red-500'}`} style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 flex items-center gap-1" style={{ fontSize: '0.75rem' }}>
                          <Clock size={11} /> {new Date(result.attempt_date).toLocaleDateString()}
                        </span>
                        {result.certificate_id && (
                          <Link to={`/certificate/${result.certificate_id}`} className="text-amber-400 hover:text-amber-300 transition-colors" style={{ fontSize: '0.75rem' }}>
                            View Cert →
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
                <Link to="/certificates" className="block text-center text-indigo-400 hover:text-indigo-300 transition-colors py-2" style={{ fontSize: '0.875rem' }}>
                  View All Certificates →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
