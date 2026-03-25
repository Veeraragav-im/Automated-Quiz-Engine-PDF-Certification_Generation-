import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Plus, Edit2, Trash2, HelpCircle, X, Save, AlertTriangle, ChevronDown } from 'lucide-react';
import { AdminSidebar } from '../../components/AdminSidebar';
import { auth, quizzesDB, questionsDB, Quiz, Question } from '../../store/data';

const emptyForm = { quiz_id: '', question: '', option_a: '', option_b: '', option_c: '', option_d: '', correct_answer: 'A' as 'A' | 'B' | 'C' | 'D' };

export default function ManageQuestions() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [selectedQuiz, setSelectedQuiz] = useState<string>('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editId, setEditId] = useState<string | number | null>(null);
  const [form, setForm] = useState({ ...emptyForm });
  const [deleteId, setDeleteId] = useState<string | number | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadQuizzes = async () => {
    try {
      const data = await quizzesDB.getAll();
      setQuizzes(data);
      if (!selectedQuiz) {
        const preSelect = searchParams.get('quiz') || (data[0]?.id || '');
        setSelectedQuiz(String(preSelect));
      }
    } catch (err) {
      console.error('Failed to load quizzes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!auth.getCurrentAdmin()) { navigate('/admin/login'); return; }
    loadQuizzes();
  }, []);

  const loadQuestions = async (qId: string | number) => {
    if (!qId) return;
    try {
      const data = await questionsDB.getByQuizId(qId);
      setQuestions(data);
    } catch (err) {
      console.error('Failed to load questions:', err);
    }
  };

  useEffect(() => {
    if (selectedQuiz) loadQuestions(selectedQuiz);
  }, [selectedQuiz]);

  const openAdd = () => {
    setEditId(null);
    setForm({ ...emptyForm, quiz_id: String(selectedQuiz) });
    setShowModal(true);
  };

  const openEdit = (q: Question) => {
    setEditId(q.id);
    setForm({ quiz_id: String(q.quiz_id), question: q.question, option_a: q.option_a, option_b: q.option_b, option_c: q.option_c, option_d: q.option_d, correct_answer: q.correct_answer });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.question.trim() || !form.option_a || !form.option_b || !form.option_c || !form.option_d) return;
    setSaving(true);
    try {
      if (editId) {
        await questionsDB.update(editId, form);
      } else {
        await questionsDB.create(form as Omit<Question, 'id'>);
      }
      await loadQuestions(selectedQuiz);
      setShowModal(false);
    } catch (err) {
      alert('Failed to save question');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await questionsDB.delete(deleteId);
      await loadQuestions(selectedQuiz);
    } catch (err) {
      alert('Failed to delete question');
    }
    setDeleteId(null);
  };

  const selectedQuizData = quizzes.find(q => String(q.id) === String(selectedQuiz));

  return (
    <div className="min-h-screen bg-slate-950 flex">
      <AdminSidebar />
      <div className="flex-1 lg:ml-64">
        <div className="lg:hidden h-14" />
        <div className="p-6 lg:p-8">
          <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
            <div>
              <h1 className="text-white" style={{ fontWeight: 700, fontSize: '1.5rem' }}>Manage Questions</h1>
              <p className="text-slate-400" style={{ fontSize: '0.875rem' }}>{questions.length} questions for selected quiz</p>
            </div>
            <button onClick={openAdd} disabled={!selectedQuiz} className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors shadow-lg disabled:opacity-50" style={{ fontWeight: 600 }}>
              <Plus size={18} /> Add Question
            </button>
          </div>

          {/* Quiz selector */}
          <div className="mb-6">
            <label className="block text-slate-400 mb-2" style={{ fontSize: '0.875rem' }}>Select Quiz</label>
            <div className="relative max-w-sm">
              <select
                value={selectedQuiz}
                onChange={e => setSelectedQuiz(e.target.value)}
                className="w-full appearance-none px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors pr-10"
              >
                <option value="">-- Select a Quiz --</option>
                {quizzes.map(q => <option key={q.id} value={q.id}>{q.title}</option>)}
              </select>
              <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
            {selectedQuizData && (
              <div className="mt-2 flex gap-4 text-xs text-slate-500">
                <span>Category: {selectedQuizData.category}</span>
                <span>Time: {selectedQuizData.time_limit}m</span>
                <span>Pass: {selectedQuizData.pass_percentage}%</span>
              </div>
            )}
          </div>

          {/* Questions List */}
          {!selectedQuiz ? (
            <div className="text-center py-16">
              <HelpCircle className="text-slate-700 mx-auto mb-4" size={48} />
              <p className="text-slate-500">Select a quiz to manage its questions</p>
            </div>
          ) : questions.length === 0 ? (
            <div className="text-center py-16">
              <HelpCircle className="text-slate-700 mx-auto mb-4" size={48} />
              <p className="text-slate-400 mb-4">No questions yet for this quiz.</p>
              <button onClick={openAdd} className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors" style={{ fontWeight: 600 }}>Add First Question</button>
            </div>
          ) : (
            <div className="space-y-4">
              {questions.map((q, idx) => (
                <div key={q.id} className="bg-slate-800 rounded-2xl border border-slate-700 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-start gap-3 mb-3">
                        <span className="flex-shrink-0 w-7 h-7 bg-indigo-900/60 rounded-lg flex items-center justify-center text-indigo-400" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                          {idx + 1}
                        </span>
                        <p className="text-white" style={{ fontWeight: 600, lineHeight: 1.5 }}>{q.question}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2 ml-10">
                        {[
                          { key: 'A', text: q.option_a },
                          { key: 'B', text: q.option_b },
                          { key: 'C', text: q.option_c },
                          { key: 'D', text: q.option_d },
                        ].map(opt => (
                          <div key={opt.key} className={`flex items-center gap-2 p-2 rounded-lg ${opt.key === q.correct_answer ? 'bg-green-900/40 border border-green-700/50' : 'bg-slate-700/50'}`}>
                            <span className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 text-xs font-bold ${opt.key === q.correct_answer ? 'bg-green-600 text-white' : 'bg-slate-600 text-slate-300'}`}>
                              {opt.key}
                            </span>
                            <span className={`text-xs ${opt.key === q.correct_answer ? 'text-green-300' : 'text-slate-400'}`}>{opt.text}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <button onClick={() => openEdit(q)} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-900/30 rounded-lg transition-colors">
                        <Edit2 size={15} />
                      </button>
                      <button onClick={() => setDeleteId(q.id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-900/30 rounded-lg transition-colors">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 w-full max-w-xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-white" style={{ fontWeight: 700 }}>{editId ? 'Edit Question' : 'Add New Question'}</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white transition-colors"><X size={20} /></button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-slate-300 mb-1.5" style={{ fontSize: '0.875rem', fontWeight: 500 }}>Question Text *</label>
                <textarea value={form.question} onChange={e => setForm({ ...form, question: e.target.value })}
                  rows={3} className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors resize-none"
                  placeholder="Enter the question..." />
              </div>
              {(['A', 'B', 'C', 'D'] as const).map(key => (
                <div key={key}>
                  <label className="block text-slate-300 mb-1.5" style={{ fontSize: '0.875rem', fontWeight: 500 }}>Option {key}</label>
                  <input type="text"
                    value={form[`option_${key.toLowerCase()}` as keyof typeof form] as string}
                    onChange={e => setForm({ ...form, [`option_${key.toLowerCase()}`]: e.target.value })}
                    className="w-full px-4 py-2.5 bg-slate-700 border border-slate-600 rounded-xl text-white focus:outline-none focus:border-indigo-500 transition-colors"
                    placeholder={`Option ${key}...`} />
                </div>
              ))}
              <div>
                <label className="block text-slate-300 mb-1.5" style={{ fontSize: '0.875rem', fontWeight: 500 }}>Correct Answer</label>
                <div className="flex gap-2">
                  {(['A', 'B', 'C', 'D'] as const).map(key => (
                    <button key={key} onClick={() => setForm({ ...form, correct_answer: key })}
                      className={`flex-1 py-2.5 rounded-xl border transition-all font-bold ${form.correct_answer === key ? 'bg-green-600 border-green-500 text-white' : 'bg-slate-700 border-slate-600 text-slate-400 hover:border-slate-500'}`}>
                      {key}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 border border-slate-600 text-slate-300 rounded-xl hover:bg-slate-700 transition-colors">Cancel</button>
                <button onClick={handleSave} disabled={saving || !form.question.trim()} className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors disabled:opacity-60" style={{ fontWeight: 600 }}>
                  <Save size={16} /> {saving ? 'Saving...' : (editId ? 'Update' : 'Add Question')}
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
            <h3 className="text-white text-center mb-2" style={{ fontWeight: 700 }}>Delete Question?</h3>
            <p className="text-slate-400 text-center mb-6" style={{ fontSize: '0.875rem' }}>This action cannot be undone.</p>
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
