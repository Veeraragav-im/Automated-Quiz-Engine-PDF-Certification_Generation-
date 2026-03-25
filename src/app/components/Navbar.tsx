import { Link, useNavigate, useLocation } from 'react-router';
import { BookOpen, LogOut, LayoutDashboard, Award, User, Menu, X } from 'lucide-react';
import { auth } from '../store/data';
import { useState } from 'react';

export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = auth.getCurrentUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    auth.setCurrentUser(null);
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-gradient-to-r from-indigo-900 via-purple-900 to-indigo-900 shadow-2xl border-b border-indigo-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <span className="text-white" style={{ fontWeight: 700, fontSize: '1.2rem' }}>
              Quiz<span className="text-amber-400">Cert</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {currentUser ? (
              <>
                <NavLink to="/dashboard" active={isActive('/dashboard')} icon={<LayoutDashboard size={16} />} label="Dashboard" />
                <NavLink to="/certificates" active={isActive('/certificates')} icon={<Award size={16} />} label="My Certificates" />
                <div className="flex items-center gap-2 ml-4 pl-4 border-l border-indigo-600">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-800/50">
                    <User size={16} className="text-indigo-300" />
                    <span className="text-indigo-200" style={{ fontSize: '0.875rem' }}>{currentUser.name}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-red-300 hover:bg-red-900/30 hover:text-red-200 transition-colors"
                    style={{ fontSize: '0.875rem' }}
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <NavLink to="/login" active={isActive('/login')} label="Login" />
                <Link
                  to="/register"
                  className="ml-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-lg hover:from-amber-400 hover:to-orange-400 transition-all shadow-lg"
                  style={{ fontSize: '0.875rem', fontWeight: 600 }}
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden text-white p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-indigo-900/95 border-t border-indigo-700 px-4 pb-4 pt-2 space-y-2">
          {currentUser ? (
            <>
              <MobileNavLink to="/dashboard" label="Dashboard" onClick={() => setMobileOpen(false)} />
              <MobileNavLink to="/certificates" label="My Certificates" onClick={() => setMobileOpen(false)} />
              <div className="pt-2 border-t border-indigo-700">
                <p className="text-indigo-300 px-3 py-1" style={{ fontSize: '0.75rem' }}>{currentUser.email}</p>
                <button onClick={handleLogout} className="w-full text-left px-3 py-2 text-red-300 hover:bg-red-900/30 rounded-lg transition-colors" style={{ fontSize: '0.875rem' }}>Logout</button>
              </div>
            </>
          ) : (
            <>
              <MobileNavLink to="/login" label="Login" onClick={() => setMobileOpen(false)} />
              <MobileNavLink to="/register" label="Register" onClick={() => setMobileOpen(false)} />
            </>
          )}
        </div>
      )}
    </nav>
  );
}

function NavLink({ to, active, icon, label }: { to: string; active: boolean; icon?: React.ReactNode; label: string }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors ${
        active ? 'bg-indigo-700 text-white' : 'text-indigo-200 hover:bg-indigo-800 hover:text-white'
      }`}
      style={{ fontSize: '0.875rem' }}
    >
      {icon}
      {label}
    </Link>
  );
}

function MobileNavLink({ to, label, onClick }: { to: string; label: string; onClick: () => void }) {
  return (
    <Link to={to} onClick={onClick} className="block px-3 py-2 text-indigo-200 hover:bg-indigo-800 hover:text-white rounded-lg transition-colors" style={{ fontSize: '0.875rem' }}>
      {label}
    </Link>
  );
}
