import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Award, Download, Calendar, Hash, BookOpen, Trophy, AlertCircle, RefreshCw, LogIn } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { auth, certificatesDB, quizzesDB, resultsDB, Certificate, Quiz, Result, UnauthorizedError } from '../store/data';
import { generateCertificatePDF } from '../utils/certificateGenerator';

export default function CertificatesPage() {
  const navigate = useNavigate();
  const user = auth.getCurrentUser();
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);

  const loadData = async () => {
    if (!user) {
      console.warn('[Certificates] No user found in storage');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    setSessionExpired(false);
    try {
      console.log(`[Certificates] Loading data for user: ${user.name} (${user.id})`);
      const [cData, qData, rData] = await Promise.all([
        certificatesDB.getMyCertificates(),
        quizzesDB.getAll(),
        resultsDB.getMyResults()
      ]);
      console.log(`[Certificates] Received: ${cData.length} certs, ${qData.length} quizzes, ${rData.length} results`);
      setCerts(cData);
      setQuizzes(qData);
      setResults(rData);
    } catch (err: any) {
      console.error('[Certificates] Failed to load certificates:', err);
      if (err instanceof UnauthorizedError) {
        setSessionExpired(true);
      } else {
        setError(err?.message || 'Failed to load certificates. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    loadData();
  }, []);

  if (!user) return null;

  const handleDownload = (cert: Certificate) => {
    const quiz = quizzes.find(q => String(q.id) === String(cert.quiz_id));
    const result = results.find(r => r.certificate_id === cert.certificate_id);
    if (!quiz) return;
    generateCertificatePDF({
      userName: user.name,
      quizTitle: quiz.title,
      score: result?.score || 0,
      totalQuestions: result?.total_questions || 0,
      completionDate: new Date(cert.issued_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      certificateId: cert.certificate_id,
    });
  };

  const handleReLogin = () => {
    auth.setCurrentUser(null);
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-950 pt-16">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center">
            <Award className="text-amber-400" size={22} />
          </div>
          <div>
            <h1 className="text-white" style={{ fontWeight: 700, fontSize: '1.5rem' }}>My Certificates</h1>
            <p className="text-slate-400" style={{ fontSize: '0.875rem' }}>All your earned certificates in one place</p>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full mx-auto mb-3" />
            <p className="text-slate-500">Loading your certificates...</p>
          </div>
        )}

        {/* Session expired */}
        {!loading && sessionExpired && (
          <div className="bg-slate-800 rounded-2xl border border-red-700/40 p-10 text-center">
            <AlertCircle className="text-red-400 mx-auto mb-4" size={48} />
            <h2 className="text-white mb-2" style={{ fontWeight: 600 }}>Session Expired</h2>
            <p className="text-slate-400 mb-6" style={{ fontSize: '0.875rem' }}>
              Your login session has expired. Please log in again to view your certificates.
            </p>
            <button
              onClick={handleReLogin}
              className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors"
              style={{ fontWeight: 600 }}
            >
              <LogIn size={16} /> Log In Again
            </button>
          </div>
        )}

        {/* Generic error */}
        {!loading && !sessionExpired && error && (
          <div className="bg-slate-800 rounded-2xl border border-red-700/40 p-10 text-center">
            <AlertCircle className="text-red-400 mx-auto mb-4" size={48} />
            <h2 className="text-white mb-2" style={{ fontWeight: 600 }}>Failed to Load Certificates</h2>
            <p className="text-slate-400 mb-6" style={{ fontSize: '0.875rem' }}>{error}</p>
            <button
              onClick={loadData}
              className="inline-flex items-center gap-2 px-6 py-3 bg-amber-500 text-white rounded-xl hover:bg-amber-400 transition-colors"
              style={{ fontWeight: 600 }}
            >
              <RefreshCw size={16} /> Retry
            </button>
          </div>
        )}

        {/* No certificates */}
        {!loading && !sessionExpired && !error && certs.length === 0 && (
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-12 text-center">
            <Trophy className="text-slate-600 mx-auto mb-4" size={56} />
            <h2 className="text-white mb-2" style={{ fontWeight: 600 }}>No Certificates Yet</h2>
            <p className="text-slate-400 mb-6" style={{ fontSize: '0.875rem' }}>Take a quiz and pass to earn your first certificate!</p>
            <button onClick={() => navigate('/dashboard')} className="px-6 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors" style={{ fontWeight: 600 }}>
              Browse Quizzes
            </button>
          </div>
        )}

        {/* Certificates grid */}
        {!loading && !sessionExpired && !error && certs.length > 0 && (
          <div className="grid md:grid-cols-2 gap-6">
            {certs.map(cert => {
              const quiz = quizzes.find(q => String(q.id) === String(cert.quiz_id));
              const result = results.find(r => r.certificate_id === cert.certificate_id);
              const pct = result ? Math.round((result.score / result.total_questions) * 100) : 0;
              return (
                <div key={cert.id} className="bg-slate-800 rounded-2xl border border-amber-700/40 overflow-hidden hover:-translate-y-1 transition-all shadow-xl">
                  {/* Gold header */}
                  <div className="bg-gradient-to-r from-amber-900/50 to-orange-900/40 p-5 border-b border-amber-700/30">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-amber-500/20 rounded-xl flex items-center justify-center border border-amber-600/40">
                        <Award className="text-amber-400" size={24} />
                      </div>
                      <div>
                        <p className="text-amber-300" style={{ fontWeight: 700, fontSize: '0.9rem' }}>Certificate of Achievement</p>
                        <p className="text-amber-500" style={{ fontSize: '0.75rem' }}>QuizCert Engine</p>
                      </div>
                      <div className="ml-auto">
                        <span className="px-2 py-1 bg-green-900/50 text-green-300 rounded-lg border border-green-700/40" style={{ fontSize: '0.7rem', fontWeight: 700 }}>
                          VERIFIED
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-5">
                    <p className="text-slate-400" style={{ fontSize: '0.75rem', fontWeight: 500 }}>AWARDED TO</p>
                    <p className="text-white mb-3" style={{ fontWeight: 700, fontSize: '1.1rem' }}>{user.name}</p>

                    <div className="flex items-center gap-2 mb-1">
                      <BookOpen size={14} className="text-indigo-400" />
                      <p className="text-slate-300" style={{ fontWeight: 600, fontSize: '0.9rem' }}>{quiz?.title || cert.quiz_title || 'Unknown Quiz'}</p>
                    </div>

                    <div className="grid grid-cols-3 gap-3 my-4">
                      <div className="bg-slate-700/50 rounded-xl p-3 text-center">
                        <p className="text-green-400" style={{ fontWeight: 700, fontSize: '1.2rem' }}>{pct}%</p>
                        <p className="text-slate-500" style={{ fontSize: '0.7rem' }}>Score</p>
                      </div>
                      <div className="bg-slate-700/50 rounded-xl p-3 text-center">
                        <p className="text-indigo-400" style={{ fontWeight: 700, fontSize: '1rem' }}>{result?.score || 0}/{result?.total_questions || 0}</p>
                        <p className="text-slate-500" style={{ fontSize: '0.7rem' }}>Correct</p>
                      </div>
                      <div className="bg-slate-700/50 rounded-xl p-3 text-center">
                        <p className="text-amber-400" style={{ fontWeight: 700, fontSize: '0.75rem', lineHeight: 1.3 }}>PASS</p>
                        <p className="text-slate-500" style={{ fontSize: '0.7rem' }}>Status</p>
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-slate-400" style={{ fontSize: '0.8rem' }}>
                        <Calendar size={13} />
                        <span>Issued: {new Date(cert.issued_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-400" style={{ fontSize: '0.8rem' }}>
                        <Hash size={13} />
                        <span>ID: {cert.certificate_id}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDownload(cert)}
                      className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:from-amber-400 hover:to-orange-400 transition-all shadow-lg"
                      style={{ fontWeight: 600, fontSize: '0.875rem' }}
                    >
                      <Download size={16} /> Download PDF Certificate
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
