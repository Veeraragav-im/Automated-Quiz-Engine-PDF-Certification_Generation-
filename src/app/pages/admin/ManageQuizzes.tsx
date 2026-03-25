import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router';
import { Plus, Edit2, Trash2, HelpCircle, Timer, Target, BookOpen, X, Save, AlertTriangle } from 'lucide-react';
import { AdminSidebar } from '../../components/AdminSidebar';
import { auth, quizzesDB, questionsDB, Quiz, Question, request } from '../../store/data';

const CATEGORIES = ['Programming', 'Database', 'Security', 'Backend', 'Frontend', 'DevOps', 'Other'];

const emptyForm = { title: '', category: 'Programming', time_limit: 10, pass_percentage: 70, description: '' };

export default function ManageQuizzes() {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [allQuestions, setAllQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | number | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteId, setDeleteId] = useState<string | number | null>(null);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!auth.getCurrentAdmin()) { navigate('/admin/login'); return; }
    loadData();
  }, [navigate]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [qData, questionsData] = await Promise.all([
        quizzesDB.getAll(),
        request<any[]>('/admin/questions/all')
      ]);
      setQuizzes(qData || []);
      setAllQuestions(questionsData || []);
    } catch (err) {
      console.error('Failed to load quizzes:', err);
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => { setEditId(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (quiz: Quiz) => {
    setEditId(quiz.id);
    setForm({ title: quiz.title, category: quiz.category, time_limit: quiz.time_limit, pass_percentage: quiz.pass_percentage, description: quiz.description || '' });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      if (editId) {
        await quizzesDB.update(editId, form);
      } else {
        await quizzesDB.create(form);
      }
      await loadData();
      setShowModal(false);
    } catch (err) {
      alert('Failed to save quiz');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await quizzesDB.delete(deleteId);
      await loadData();
    } catch (err) {
      alert('Failed to delete quiz');
    }
    setDeleteId(null);
  };

  const filtered = quizzes.filter(q => q.title.toLowerCase().includes(search.toLowerCase()) || q.category.toLowerCase().includes(search.toLowerCase()));

  const categoryColors: Record<string, string> = {
    Programming: 'bg-blue-900/40 text-blue-300 border-blue-700/50',
    Database: 'bg-green-900/40 text-green-300 border-green-700/50',
    Security: 'bg-red-900/40 text-red-300 border-red-700/50',
    Backend: 'bg-purple-900/40 text-purple-300 border-purple-700/50',
    Frontend: 'bg-cyan-900/40 text-cyan-300 border-cyan-700/50',
    DevOps: 'bg-orange-900/40 text-orange-300 border-orange-700/50',
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <AdminSidebar />
      <div className="flex-1 lg:ml-64">
        <div className="lg:hidden h-14" />
        <div className="p-6 lg:p-8">
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <div>
              <h1 className="text-white" style={{ fontWeight: 700, fontSize: '1.5rem' }}>Manage Quizzes</h1>
              <p className="text-slate-400" style={{ fontSize: '0.875rem' }}>{quizzes.length} quizzes total</p>
            </div>
            <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors shadow-lg" style={{ fontWeight: 600 }}>
              <Plus size={18} /> Add Quiz
            </button>
          </div>

          {/* Search */}
          <div className="mb-6">
            <input
              type="text"
              placeholder="Search quizzes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full max-w-sm px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
              style={{ fontSize: '0.875rem' }}
            />
          </div>

          {loading && (
            <div className="text-center py-12">
              <div className="animate-spin w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full mx-auto mb-3" />
              <p className="text-slate-500">Loading quizzes...</p>
            </div>
          )}

          {/* Quiz Cards */}
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {!loading && filtered.map(quiz => {
              const qCount = allQuestions.filter(q => String(q.quiz_id) === String(quiz.id)).length;
              const catColor = categoryColors[quiz.category] || 'bg-slate-700/40 text-slate-300 border-slate-600/50';
              return (
                <div key={quiz.id} className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden hover:border-slate-600 transition-all">
                  <div className="h-1 bg-gradient-to-r from-indigo-500 to-purple-500" />
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <span className={`px-2 py-0.5 rounded-lg text-xs font-medium border ${catColor}`}>{quiz.category}</span>
                      <div className="flex gap-1">
                        <Link to={`/admin/questions?quiz=${quiz.id}`} className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-indigo-900/30 rounded-lg transition-colors" title="Manage Questions">
                          <HelpCircle size={15} />
                        </Link>
                        <button onClick={() => openEdit(quiz)} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-900/30 rounded-lg transition-colors">
                          <Edit2 size={15} />
                        </button>
                        <button onClick={() => setDeleteId(quiz.id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-900/30 rounded-lg transition-colors">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>
                    <h3 className="text-white mb-1" style={{ fontWeight: 600 }}>{quiz.title}</h3>
                    {quiz.description && <p className="text-slate-400 mb-3" style={{ fontSize: '0.78rem', lineHeight: 1.5 }}>{quiz.description}</p>}
                    <div className="flex items-center gap-4 mt-3" style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                      <span className="flex items-center gap-1"><Timer size={13} /> {quiz.time_limit}m</span>
                      <span className="flex items-center gap-1"><Target size={13} /> {quiz.pass_percentage}%</span>
                      <span className="flex items-center gap-1"><BookOpen size={13} /> {qCount} Qs</span>
                    </div>
                    <p className="text-slate-600 mt-2" style={{ fontSize: '0.7rem' }}>Created: {new Date(quiz.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <BookOpen className="text-slate-600 mx-auto mb-4" size={48} />
              <p className="text-slate-400">No quizzes found. Create your first quiz!</p>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 w-full max-w-lg shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-white" style={{ fontWeight: 700, fontSize: '1.2rem' }}>{editId ? 'Edit Quiz' : 'Create New Quiz'}</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white transition-colors"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-slate-300 mb-1.5" style={{ fontSize: '0.875rem', fontWeight: 500 }}>Quiz Title *</label>
                <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors"
                  placeholder="e.g. JavaScript Fundamentals" />
              </div>
              <div>
                <label className="block text-slate-300 mb-1.5" style={{ fontSize: '0.875rem', fontWeight: 500 }}>Category</label>
                <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors">
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 mb-1.5" style={{ fontSize: '0.875rem', fontWeight: 500 }}>Time Limit (minutes)</label>
                  <input type="number" min={1} max={120} value={form.time_limit} onChange={e => setForm({ ...form, time_limit: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors" />
                </div>
                <div>
                  <label className="block text-slate-300 mb-1.5" style={{ fontSize: '0.875rem', fontWeight: 500 }}>Pass % Required</label>
                  <input type="number" min={1} max={100} value={form.pass_percentage} onChange={e => setForm({ ...form, pass_percentage: Number(e.target.value) })}
                    className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors" />
                </div>
              </div>
              <div>
                <label className="block text-slate-300 mb-1.5" style={{ fontSize: '0.875rem', fontWeight: 500 }}>Description</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                  placeholder="Brief description of this quiz..." />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 border border-slate-600 text-slate-300 rounded-xl hover:bg-slate-700 transition-colors">Cancel</button>
                <button onClick={handleSave} disabled={saving || !form.title.trim()} className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors disabled:opacity-60" style={{ fontWeight: 600 }}>
                  <Save size={16} /> {saving ? 'Saving...' : (editId ? 'Update Quiz' : 'Create Quiz')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 max-w-sm w-full">
            <AlertTriangle className="text-red-400 mx-auto mb-3" size={36} />
            <h3 className="text-white text-center mb-2" style={{ fontWeight: 700 }}>Delete Quiz?</h3>
            <p className="text-slate-400 text-center mb-6" style={{ fontSize: '0.875rem' }}>This will permanently delete the quiz and all its questions. This cannot be undone.</p>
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
