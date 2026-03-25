import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { Award, Download, Trash2, Search, RefreshCw, Calendar, Hash, User, BookOpen } from 'lucide-react';
import { AdminSidebar } from '../../components/AdminSidebar';
import { auth, certificatesDB, usersDB, quizzesDB, resultsDB, Certificate } from '../../store/data';
import { generateCertificatePDF } from '../../utils/certificateGenerator';

interface EnrichedCert extends Certificate {
  userName: string;
  userEmail: string;
  quizTitle: string;
  score: number;
  totalQuestions: number;
}

export default function CertificateManagement() {
  const navigate = useNavigate();
  const [certs, setCerts] = useState<EnrichedCert[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | number | null>(null);

  useEffect(() => {
    if (!auth.getCurrentAdmin()) { navigate('/admin/login'); return; }
    loadCerts();
  }, [navigate]);

  const loadCerts = async () => {
    setLoading(true);
    try {
      const [raw, allUsers, allQuizzes, allResults] = await Promise.all([
        certificatesDB.getAll(),
        usersDB.getAll(),
        quizzesDB.getAll(),
        resultsDB.getAll()
      ]);

      const enriched = raw.map(c => {
        const user = allUsers.find(u => String(u.id) === String(c.user_id));
        const quiz = allQuizzes.find(q => String(q.id) === String(c.quiz_id));
        const res = allResults.find(r => r.certificate_id === c.certificate_id);
        return {
          ...c,
          userName: user?.name || 'Unknown',
          userEmail: user?.email || '',
          quizTitle: quiz?.title || 'Unknown',
          score: res?.score || 0,
          totalQuestions: res?.total_questions || 0,
        };
      }).reverse();
      setCerts(enriched);
    } catch (err) {
      console.error('Failed to load certificates:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (cert: EnrichedCert) => {
    generateCertificatePDF({
      userName: cert.userName,
      quizTitle: cert.quizTitle,
      score: cert.score,
      totalQuestions: cert.totalQuestions,
      completionDate: new Date(cert.issued_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      certificateId: cert.certificate_id,
    });
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await certificatesDB.delete(deleteId);
      loadCerts();
    } catch (err) {
      alert('Failed to delete certificate');
    }
    setDeleteId(null);
  };

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <div className="animate-pulse text-indigo-400">Loading Certificates...</div>
    </div>
  );

  const filtered = certs.filter(c =>
    c.userName.toLowerCase().includes(search.toLowerCase()) ||
    c.quizTitle.toLowerCase().includes(search.toLowerCase()) ||
    c.certificate_id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <AdminSidebar />
      <div className="flex-1 lg:ml-64">
        <div className="lg:hidden h-14" />
        <div className="p-6 lg:p-8">
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <div>
              <h1 className="text-white" style={{ fontWeight: 700, fontSize: '1.5rem' }}>Certificate Management</h1>
              <p className="text-slate-400" style={{ fontSize: '0.875rem' }}>{certs.length} certificates issued</p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2.5 bg-amber-900/30 border border-amber-700/40 rounded-xl">
              <Award className="text-amber-400" size={18} />
              <span className="text-amber-300" style={{ fontWeight: 700 }}>{certs.length}</span>
              <span className="text-amber-500" style={{ fontSize: '0.8rem' }}>Certificates</span>
            </div>
          </div>

          {/* Search */}
          <div className="relative mb-6 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input type="text" placeholder="Search certificates..." value={search} onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              style={{ fontSize: '0.875rem' }} />
          </div>

          {/* Certificates Grid */}
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <Award className="text-slate-700 mx-auto mb-4" size={56} />
              <p className="text-slate-500">No certificates found</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map(cert => {
                const pct = cert.totalQuestions > 0 ? Math.round((cert.score / cert.totalQuestions) * 100) : 0;
                return (
                  <div key={cert.id} className="bg-slate-800 rounded-2xl border border-amber-700/30 overflow-hidden hover:border-amber-600/50 transition-all">
                    {/* Gold top bar */}
                    <div className="h-1.5 bg-gradient-to-r from-amber-500 to-orange-500" />
                    <div className="p-5">
                      {/* Badge */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <div className="w-10 h-10 bg-amber-900/40 rounded-xl flex items-center justify-center border border-amber-700/40">
                            <Award className="text-amber-400" size={20} />
                          </div>
                          <div>
                            <p className="text-amber-300" style={{ fontSize: '0.7rem', fontWeight: 600 }}>CERTIFICATE</p>
                            <p className="text-amber-500" style={{ fontSize: '0.65rem' }}>OF ACHIEVEMENT</p>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 bg-green-900/40 text-green-300 rounded-lg border border-green-700/30 text-xs font-bold">VERIFIED</span>
                      </div>

                      {/* Info */}
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2">
                          <User size={13} className="text-slate-500 flex-shrink-0" />
                          <span className="text-white" style={{ fontWeight: 600, fontSize: '0.9rem' }}>{cert.userName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <BookOpen size={13} className="text-slate-500 flex-shrink-0" />
                          <span className="text-slate-300" style={{ fontSize: '0.875rem' }}>{cert.quizTitle}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Hash size={13} className="text-slate-500 flex-shrink-0" />
                          <span className="text-slate-400" style={{ fontSize: '0.8rem' }}>{cert.certificate_id}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar size={13} className="text-slate-500 flex-shrink-0" />
                          <span className="text-slate-400" style={{ fontSize: '0.8rem' }}>{new Date(cert.issued_date).toLocaleDateString()}</span>
                        </div>
                      </div>

                      {/* Score */}
                      {cert.totalQuestions > 0 && (
                        <div className="mb-4">
                          <div className="flex justify-between text-xs text-slate-500 mb-1">
                            <span>Score: {cert.score}/{cert.totalQuestions}</span>
                            <span>{pct}%</span>
                          </div>
                          <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                            <div className="h-full bg-amber-500 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      )}

                      {/* Actions */}
                      <div className="flex gap-2">
                        <button onClick={() => handleDownload(cert)}
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-amber-500/20 border border-amber-700/40 text-amber-300 rounded-xl hover:bg-amber-500/30 transition-colors"
                          style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                          <Download size={14} /> Download
                        </button>
                        <button onClick={() => handleDownload(cert)}
                          className="flex items-center justify-center gap-1 px-3 py-2 bg-indigo-900/40 border border-indigo-700/40 text-indigo-300 rounded-xl hover:bg-indigo-900/60 transition-colors"
                          style={{ fontSize: '0.8rem' }} title="Regenerate">
                          <RefreshCw size={14} />
                        </button>
                        <button onClick={() => setDeleteId(cert.id)}
                          className="flex items-center justify-center gap-1 px-3 py-2 bg-red-900/30 border border-red-700/30 text-red-400 rounded-xl hover:bg-red-900/50 transition-colors"
                          style={{ fontSize: '0.8rem' }} title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 max-w-sm w-full">
            <Award className="text-amber-400 mx-auto mb-3" size={36} />
            <h3 className="text-white text-center mb-2" style={{ fontWeight: 700 }}>Delete Certificate?</h3>
            <p className="text-slate-400 text-center mb-6" style={{ fontSize: '0.875rem' }}>This will permanently remove the certificate record.</p>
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
