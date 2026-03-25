import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { CheckCircle2, XCircle, Award, Download, RotateCcw, LayoutDashboard, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';
import { auth, resultsDB, quizzesDB, certificatesDB, Result, Quiz, Certificate } from '../store/data';
import { generateCertificatePDF } from '../utils/certificateGenerator';

export default function ResultPage() {
  const { resultId } = useParams<{ resultId: string }>();
  const navigate = useNavigate();
  const user = auth.getCurrentUser();
  const confettiFired = useRef(false);

  const [result, setResult] = useState<Result | null>(null);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [cert, setCert] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    
    const loadResultData = async () => {
      try {
        const resData = await resultsDB.getById(resultId!);
        setResult(resData);
        
        if (resData) {
          const [qData, certs] = await Promise.all([
            quizzesDB.getById(resData.quiz_id),
            certificatesDB.getMyCertificates()
          ]);
          setQuiz(qData);
          const foundCert = certs.find(c => c.certificate_id === resData.certificate_id);
          setCert(foundCert || null);

          if (resData.passed && !confettiFired.current) {
            confettiFired.current = true;
            setTimeout(() => {
              confetti({
                particleCount: 150,
                spread: 80,
                origin: { y: 0.5 },
                colors: ['#6366f1', '#8b5cf6', '#f59e0b', '#10b981'],
              });
            }, 300);
          }
        }
      } catch (err) {
        console.error('Failed to load result:', err);
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    loadResultData();
  }, [resultId, user, navigate]);

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="animate-pulse text-indigo-400">Loading Result...</div>
    </div>
  );

  if (!result || !quiz || !user) return null;

  const pct = Math.round((result.score / result.total_questions) * 100);


  const handleDownload = () => {
    if (!cert) return;
    generateCertificatePDF({
      userName: user.name,
      quizTitle: quiz.title,
      score: result.score,
      totalQuestions: result.total_questions,
      completionDate: new Date(result.attempt_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      certificateId: cert.certificate_id,
    });
  };

  // Score arc calculation
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const strokeDash = (pct / 100) * circumference;

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Result card */}
        <div className={`bg-slate-800 rounded-3xl border shadow-2xl overflow-hidden ${result.passed ? 'border-green-700/50' : 'border-red-700/50'}`}>
          {/* Top banner */}
          <div className={`p-8 text-center ${result.passed
            ? 'bg-gradient-to-br from-green-900/60 to-emerald-900/40'
            : 'bg-gradient-to-br from-red-900/60 to-rose-900/40'}`}>
            <div className="flex justify-center mb-4">
              {result.passed
                ? <div className="relative">
                    <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center border-4 border-green-500">
                      <Trophy className="text-green-400" size={36} />
                    </div>
                    <div className="absolute -top-1 -right-1 w-7 h-7 bg-amber-400 rounded-full flex items-center justify-center">
                      <Award size={14} className="text-white" />
                    </div>
                  </div>
                : <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center border-4 border-red-500">
                    <XCircle className="text-red-400" size={36} />
                  </div>
              }
            </div>
            <h1 className={`mb-2 ${result.passed ? 'text-green-300' : 'text-red-300'}`} style={{ fontWeight: 800, fontSize: '2rem' }}>
              {result.passed ? '🎉 Congratulations!' : 'Better Luck Next Time!'}
            </h1>
            <p className="text-slate-300">{result.passed ? 'You passed the quiz and earned a certificate!' : 'You did not reach the passing score. Try again!'}</p>
          </div>

          {/* Score */}
          <div className="p-8">
            <div className="flex flex-col sm:flex-row items-center gap-8 mb-8">
              {/* Circular progress */}
              <div className="flex-shrink-0 relative">
                <svg width="160" height="160" viewBox="0 0 160 160">
                  <circle cx="80" cy="80" r={radius} fill="none" stroke="#1e293b" strokeWidth="12" />
                  <circle
                    cx="80" cy="80" r={radius}
                    fill="none"
                    stroke={result.passed ? '#10b981' : '#ef4444'}
                    strokeWidth="12"
                    strokeDasharray={`${strokeDash} ${circumference}`}
                    strokeLinecap="round"
                    transform="rotate(-90 80 80)"
                    style={{ transition: 'stroke-dasharray 1s ease' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-white" style={{ fontSize: '2.2rem', fontWeight: 800 }}>{pct}%</span>
                  <span className="text-slate-400" style={{ fontSize: '0.75rem' }}>Score</span>
                </div>
              </div>

              {/* Stats */}
              <div className="flex-1 space-y-3 w-full">
                <div className="bg-slate-700/50 rounded-xl p-4">
                  <p className="text-slate-400" style={{ fontSize: '0.8rem' }}>Quiz</p>
                  <p className="text-white" style={{ fontWeight: 600 }}>{quiz.title}</p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Correct', value: result.score, color: 'text-green-400' },
                    { label: 'Wrong', value: result.total_questions - result.score, color: 'text-red-400' },
                    { label: 'Total', value: result.total_questions, color: 'text-white' },
                  ].map(s => (
                    <div key={s.label} className="bg-slate-700/50 rounded-xl p-3 text-center">
                      <p className={s.color} style={{ fontSize: '1.5rem', fontWeight: 700 }}>{s.value}</p>
                      <p className="text-slate-400" style={{ fontSize: '0.72rem' }}>{s.label}</p>
                    </div>
                  ))}
                </div>
                <div className="bg-slate-700/50 rounded-xl p-3 flex items-center justify-between">
                  <span className="text-slate-400" style={{ fontSize: '0.8rem' }}>Status</span>
                  <span className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-sm font-bold ${result.passed ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'}`}>
                    {result.passed ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                    {result.passed ? 'PASSED' : 'FAILED'}
                  </span>
                </div>
                <div className="bg-slate-700/50 rounded-xl p-3 flex items-center justify-between">
                  <span className="text-slate-400" style={{ fontSize: '0.8rem' }}>Passing Score Required</span>
                  <span className="text-white" style={{ fontWeight: 600 }}>{quiz.pass_percentage}%</span>
                </div>
              </div>
            </div>

            {/* Certificate section */}
            {result.passed && cert && (
              <div className="bg-gradient-to-r from-amber-900/30 to-orange-900/30 border border-amber-700/50 rounded-2xl p-5 mb-6">
                <div className="flex items-center gap-3 mb-3">
                  <Award className="text-amber-400" size={24} />
                  <div>
                    <p className="text-amber-300" style={{ fontWeight: 700 }}>Certificate Issued!</p>
                    <p className="text-amber-500" style={{ fontSize: '0.8rem' }}>ID: {cert.certificate_id}</p>
                  </div>
                </div>
                <p className="text-slate-300 mb-4" style={{ fontSize: '0.875rem' }}>
                  Your professional PDF certificate has been generated. Download it now or find it in your certificates dashboard.
                </p>
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 text-white rounded-xl hover:bg-amber-400 transition-colors shadow-lg"
                  style={{ fontWeight: 600, fontSize: '0.875rem' }}
                >
                  <Download size={16} /> Download Certificate PDF
                </button>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              <Link
                to="/dashboard"
                className="flex items-center gap-2 px-5 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors"
                style={{ fontWeight: 600, fontSize: '0.875rem' }}
              >
                <LayoutDashboard size={16} /> Dashboard
              </Link>
              <Link
                to={`/quiz/${quiz.id}`}
                className="flex items-center gap-2 px-5 py-3 border border-slate-600 text-slate-300 rounded-xl hover:bg-slate-700 transition-colors"
                style={{ fontSize: '0.875rem' }}
              >
                <RotateCcw size={16} /> Try Again
              </Link>
              {result.passed && (
                <Link
                  to="/certificates"
                  className="flex items-center gap-2 px-5 py-3 border border-amber-700/50 text-amber-400 rounded-xl hover:bg-amber-900/20 transition-colors"
                  style={{ fontSize: '0.875rem' }}
                >
                  <Award size={16} /> My Certificates
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
