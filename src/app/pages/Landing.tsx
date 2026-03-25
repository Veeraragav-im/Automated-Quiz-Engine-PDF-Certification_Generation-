import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { BookOpen, Award, Timer, BarChart3, CheckCircle2, Users, Star, ArrowRight, Shield, Zap } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { quizzesDB, Quiz } from '../store/data';

const heroImg = "https://images.unsplash.com/photo-1673515335586-f9f662c01482?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvbmxpbmUlMjBsZWFybmluZyUyMHF1aXolMjB0ZWNobm9sb2d5fGVufDF8fHx8MTc3MzM5Mjc1Mnww&ixlib=rb-4.1.0&q=80&w=1080";
const certImg = "https://images.unsplash.com/photo-1765005343987-6bf51ae692c4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlZHVjYXRpb24lMjBncmFkdWF0aW9uJTIwY2VydGlmaWNhdGUlMjBhY2hpZXZlbWVudHxlbnwxfHx8fDE3NzMzOTI3NDd8MA&ixlib=rb-4.1.0&q=80&w=1080";

const features = [
  { icon: BookOpen, title: 'Dynamic Quiz Engine', desc: 'Multiple choice questions with timer and progress tracking loaded from database.' },
  { icon: Award, title: 'PDF Certificates', desc: 'Automatically generate professional PDF certificates when you pass a quiz.' },
  { icon: Timer, title: 'Timed Quizzes', desc: 'Each quiz has a configurable time limit to test your knowledge under pressure.' },
  { icon: BarChart3, title: 'Score Analytics', desc: 'Detailed score reports with pass/fail status and performance breakdown.' },
  { icon: Shield, title: 'Secure System', desc: 'Bcrypt password hashing, session management and SQL injection protection.' },
  { icon: Zap, title: 'Instant Results', desc: 'Get your results immediately after quiz submission with certificate download.' },
];

export default function Landing() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    quizzesDB.getAll().then(data => {
      setQuizzes(data.slice(0, 3));
      setLoading(false);
    }).catch(err => {
      console.error('Failed to load quizzes:', err);
      setLoading(false);
    });
  }, []);

  const categoryColors: Record<string, string> = {
    Programming: 'bg-blue-500/20 text-blue-300',
    Database: 'bg-green-500/20 text-green-300',
    Security: 'bg-red-500/20 text-red-300',
    Backend: 'bg-purple-500/20 text-purple-300',
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-900" />
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle at 25px 25px, white 2px, transparent 0)',
          backgroundSize: '50px 50px'
        }} />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-900/60 border border-indigo-700 mb-6">
                <Star size={14} className="text-amber-400 fill-amber-400" />
                <span className="text-indigo-300" style={{ fontSize: '0.8rem' }}>Automated Quiz & Certification Platform</span>
              </div>
              <h1 className="text-white mb-6" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)', fontWeight: 800, lineHeight: 1.1 }}>
                Test Your Skills &{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
                  Earn Certificates
                </span>
              </h1>
              <p className="text-slate-300 mb-8" style={{ fontSize: '1.1rem', lineHeight: 1.7 }}>
                Take professionally crafted quizzes online and automatically receive PDF certificates when you pass. Powered by Node.js, MySQL, and modern web technologies.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/register"
                  className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:from-amber-400 hover:to-orange-400 transition-all shadow-lg shadow-orange-900/40"
                  style={{ fontWeight: 600 }}
                >
                  Start Learning Free <ArrowRight size={18} />
                </Link>
                <Link
                  to="/login"
                  className="flex items-center gap-2 px-6 py-3 border border-indigo-600 text-indigo-300 rounded-xl hover:bg-indigo-900/50 transition-all"
                  style={{ fontWeight: 600 }}
                >
                  Sign In
                </Link>
              </div>
              <div className="flex items-center gap-6 mt-8">
                {[
                  { val: '500+', label: 'Questions' },
                  { val: '95%', label: 'Pass Rate' },
                  { val: '24/7', label: 'Available' },
                ].map(s => (
                  <div key={s.label} className="text-center">
                    <p className="text-amber-400" style={{ fontSize: '1.5rem', fontWeight: 700 }}>{s.val}</p>
                    <p className="text-slate-400" style={{ fontSize: '0.75rem' }}>{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative hidden lg:block">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-indigo-900/50 border border-indigo-700/50">
                <img src={heroImg} alt="Online Learning" className="w-full h-80 object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent" />
                {/* Floating card */}
                <div className="absolute bottom-4 left-4 right-4 bg-slate-900/90 backdrop-blur rounded-xl p-4 border border-slate-700">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="text-green-400" size={20} />
                    </div>
                    <div>
                      <p className="text-white" style={{ fontWeight: 600, fontSize: '0.9rem' }}>Certificate Generated!</p>
                      <p className="text-slate-400" style={{ fontSize: '0.75rem' }}>JavaScript Fundamentals — Score: 90%</p>
                    </div>
                    <span className="ml-auto px-2 py-1 bg-green-500/20 text-green-400 rounded-lg" style={{ fontSize: '0.7rem', fontWeight: 600 }}>PASS</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-white mb-3" style={{ fontWeight: 700, fontSize: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
              Everything You Need to <span className="text-amber-400">Certify Skills</span>
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">A complete quiz certification system with admin panel, PDF generation, and real-time results.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div key={i} className="p-6 bg-slate-800 rounded-2xl border border-slate-700 hover:border-indigo-600 transition-colors group">
                <div className="w-12 h-12 bg-indigo-900/60 rounded-xl flex items-center justify-center mb-4 group-hover:bg-indigo-600 transition-colors">
                  <f.icon className="text-indigo-400 group-hover:text-white transition-colors" size={22} />
                </div>
                <h3 className="text-white mb-2" style={{ fontWeight: 600 }}>{f.title}</h3>
                <p className="text-slate-400" style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Available Quizzes */}
      <section className="py-20 bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="text-white mb-2" style={{ fontWeight: 700, fontSize: 'clamp(1.5rem, 3vw, 2.2rem)' }}>Featured Quizzes</h2>
              <p className="text-slate-400">Choose a quiz and start your certification journey</p>
            </div>
            <Link to="/register" className="hidden sm:flex items-center gap-1 text-indigo-400 hover:text-indigo-300 transition-colors" style={{ fontSize: '0.875rem' }}>
              View All <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {quizzes.map(quiz => (
              <div key={quiz.id} className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden hover:border-indigo-600 hover:-translate-y-1 transition-all group">
                <div className="h-2 bg-gradient-to-r from-indigo-500 to-purple-500" />
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <span className={`px-2 py-1 rounded-lg text-xs font-medium ${categoryColors[quiz.category] || 'bg-slate-700 text-slate-300'}`}>
                      {quiz.category}
                    </span>
                    <div className="flex items-center gap-1 text-slate-400" style={{ fontSize: '0.8rem' }}>
                      <Timer size={14} />
                      {quiz.time_limit}m
                    </div>
                  </div>
                  <h3 className="text-white mb-2" style={{ fontWeight: 600, fontSize: '1rem' }}>{quiz.title}</h3>
                  <p className="text-slate-400 mb-4" style={{ fontSize: '0.8rem', lineHeight: 1.5 }}>{quiz.description}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400" style={{ fontSize: '0.75rem' }}>Pass: {quiz.pass_percentage}%</span>
                    <Link to="/register" className="text-indigo-400 hover:text-indigo-300 transition-colors" style={{ fontSize: '0.8rem', fontWeight: 600 }}>
                      Take Quiz →
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-indigo-900 to-purple-900">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <img src={certImg} alt="Certificate" className="w-24 h-24 object-cover rounded-full mx-auto mb-6 border-4 border-amber-400 shadow-xl" />
          <h2 className="text-white mb-4" style={{ fontWeight: 700, fontSize: 'clamp(1.5rem, 3vw, 2.5rem)' }}>
            Ready to Earn Your Certificate?
          </h2>
          <p className="text-indigo-200 mb-8">Join thousands of learners who have already certified their skills. Start for free today.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/register" className="flex items-center gap-2 px-8 py-3 bg-amber-500 text-white rounded-xl hover:bg-amber-400 transition-all shadow-lg" style={{ fontWeight: 600 }}>
              <Users size={18} /> Register Now
            </Link>
            <Link to="/admin/login" className="flex items-center gap-2 px-8 py-3 border border-white/30 text-white rounded-xl hover:bg-white/10 transition-all" style={{ fontWeight: 600 }}>
              Admin Login
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 border-t border-slate-800 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-500" style={{ fontSize: '0.875rem' }}>
            © 2026 QuizCert Engine | Built with Node.js, Express, MySQL & React | Admin: <code className="text-indigo-400">admin / admin123</code>
          </p>
        </div>
      </footer>
    </div>
  );
}
