import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Timer, ChevronRight, ChevronLeft, CheckCircle2, AlertTriangle, BookOpen } from 'lucide-react';
import { auth, quizzesDB, questionsDB, resultsDB, certificatesDB, Question, Quiz, Certificate, Result } from '../store/data';

export default function QuizPage() {
  const { quizId } = useParams<{ quizId: string }>();
  const navigate = useNavigate();
  const user = auth.getCurrentUser();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(600);
  const [submitted, setSubmitted] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    
    const loadQuizData = async () => {
      try {
        const [qData, questionsData] = await Promise.all([
          quizzesDB.getById(quizId!),
          questionsDB.getByQuizId(quizId!)
        ]);
        setQuiz(qData);
        setQuestions(questionsData);
        setTimeLeft(qData.time_limit * 60);
      } catch (err) {
        console.error('Failed to load quiz:', err);
      } finally {
        setLoading(false);
      }
    };
    loadQuizData();
  }, [quizId, user, navigate]);

  const handleSubmit = useCallback(async () => {
    if (!user || !quiz || submitted) return;
    setSubmitted(true);

    try {
      const res = await resultsDB.submit(quiz.id, answers);
      if (res.success) {
        navigate(`/result/${res.resultId}`);
      }
    } catch (err: any) {
      alert(err.message || 'Submission failed');
      setSubmitted(false);
    }
  }, [user, quiz, answers, submitted, navigate]);

  // Timer
  useEffect(() => {
    if (submitted) return;
    if (timeLeft <= 0) { handleSubmit(); return; }
    const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, submitted, handleSubmit]);

  if (!quiz || questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="text-slate-600 mx-auto mb-4" size={48} />
          <p className="text-white" style={{ fontWeight: 600 }}>Quiz not found or has no questions.</p>
          <button onClick={() => navigate('/dashboard')} className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-xl">Back to Dashboard</button>
        </div>
      </div>
    );
  }

  const current: Question = questions[currentIndex];
  const options = [
    { key: 'A', text: current.option_a },
    { key: 'B', text: current.option_b },
    { key: 'C', text: current.option_c },
    { key: 'D', text: current.option_d },
  ];
  const progress = ((currentIndex + 1) / questions.length) * 100;
  const answeredCount = Object.keys(answers).length;
  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;
  const timeWarning = timeLeft < 60;
  const timeCritical = timeLeft < 30;

  return (
    <div className="min-h-screen bg-slate-950 py-6 px-4">
      {/* Confirm submit modal */}
      {confirmSubmit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">
          <div className="bg-slate-800 rounded-2xl border border-slate-700 p-8 max-w-sm w-full shadow-2xl">
            <AlertTriangle className="text-amber-400 mx-auto mb-4" size={40} />
            <h3 className="text-white text-center mb-2" style={{ fontWeight: 700, fontSize: '1.2rem' }}>Submit Quiz?</h3>
            <p className="text-slate-400 text-center mb-6" style={{ fontSize: '0.875rem' }}>
              You've answered {answeredCount} of {questions.length} questions. Are you sure you want to submit?
            </p>
            <div className="flex gap-3">
              <button onClick={() => setConfirmSubmit(false)} className="flex-1 py-3 border border-slate-600 text-slate-300 rounded-xl hover:bg-slate-700 transition-colors">
                Continue Quiz
              </button>
              <button onClick={handleSubmit} className="flex-1 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors" style={{ fontWeight: 600 }}>
                Submit Now
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-white" style={{ fontWeight: 700, fontSize: '1.1rem' }}>{quiz.title}</h1>
            <p className="text-slate-400" style={{ fontSize: '0.8rem' }}>Question {currentIndex + 1} of {questions.length}</p>
          </div>
          <div className={`flex items-center gap-2 px-4 py-2 rounded-xl border ${timeCritical ? 'border-red-500 bg-red-900/30 animate-pulse' : timeWarning ? 'border-amber-500 bg-amber-900/20' : 'border-slate-700 bg-slate-800'}`}>
            <Timer size={16} className={timeCritical ? 'text-red-400' : timeWarning ? 'text-amber-400' : 'text-slate-400'} />
            <span className={`font-mono ${timeCritical ? 'text-red-400' : timeWarning ? 'text-amber-400' : 'text-white'}`} style={{ fontWeight: 700, fontSize: '1.1rem' }}>
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex justify-between text-xs text-slate-500 mb-2">
            <span>{answeredCount} answered</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          {/* Question dots */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {questions.map((q, i) => (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(i)}
                className={`w-7 h-7 rounded-lg text-xs font-medium transition-all ${
                  i === currentIndex ? 'bg-indigo-600 text-white scale-110 shadow-lg' :
                  answers[q.id] ? 'bg-green-600/50 text-green-300 border border-green-600/50' :
                  'bg-slate-800 text-slate-500 border border-slate-700 hover:border-indigo-500'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Question Card */}
        <div className="bg-slate-800 rounded-2xl border border-slate-700 p-6 mb-6 shadow-xl">
          <div className="flex items-start gap-3 mb-6">
            <span className="flex-shrink-0 w-8 h-8 bg-indigo-900/60 rounded-xl flex items-center justify-center text-indigo-400" style={{ fontSize: '0.8rem', fontWeight: 700 }}>
              Q{currentIndex + 1}
            </span>
            <p className="text-white" style={{ fontSize: '1.05rem', lineHeight: 1.6, fontWeight: 500 }}>{current.question}</p>
          </div>

          <div className="space-y-3">
            {options.map(opt => {
              const selected = answers[current.id] === opt.key;
              return (
                <button
                  key={opt.key}
                  onClick={() => setAnswers(prev => ({ ...prev, [current.id]: opt.key }))}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all ${
                    selected
                      ? 'bg-indigo-900/50 border-indigo-500 shadow-lg shadow-indigo-900/30'
                      : 'bg-slate-700/50 border-slate-600 hover:border-slate-500 hover:bg-slate-700'
                  }`}
                >
                  <span className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center border font-bold transition-colors ${
                    selected ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-slate-800 border-slate-600 text-slate-400'
                  }`} style={{ fontSize: '0.875rem' }}>
                    {opt.key}
                  </span>
                  <span className={selected ? 'text-white' : 'text-slate-300'} style={{ fontSize: '0.95rem', lineHeight: 1.4 }}>
                    {opt.text}
                  </span>
                  {selected && <CheckCircle2 size={18} className="ml-auto text-indigo-400 flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
            disabled={currentIndex === 0}
            className="flex items-center gap-2 px-5 py-3 border border-slate-700 text-slate-300 rounded-xl hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            style={{ fontSize: '0.875rem' }}
          >
            <ChevronLeft size={16} /> Previous
          </button>

          <span className="text-slate-500" style={{ fontSize: '0.8rem' }}>
            {currentIndex + 1} / {questions.length}
          </span>

          {currentIndex < questions.length - 1 ? (
            <button
              onClick={() => setCurrentIndex(currentIndex + 1)}
              className="flex items-center gap-2 px-5 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors"
              style={{ fontSize: '0.875rem', fontWeight: 600 }}
            >
              Next <ChevronRight size={16} />
            </button>
          ) : (
            <button
              onClick={() => setConfirmSubmit(true)}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-500 hover:to-emerald-500 transition-all shadow-lg"
              style={{ fontSize: '0.875rem', fontWeight: 600 }}
            >
              <CheckCircle2 size={16} /> Submit Quiz
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
