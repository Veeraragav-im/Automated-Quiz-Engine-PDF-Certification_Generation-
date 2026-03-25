import { Link, useNavigate, useLocation } from 'react-router';
import {
  LayoutDashboard, Users, BookOpen, HelpCircle, ClipboardList, Award, LogOut, BookOpenCheck, ChevronRight, Menu, X
} from 'lucide-react';
import { auth } from '../store/data';
import { useState } from 'react';

const navItems = [
  { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/admin/quizzes', icon: BookOpen, label: 'Manage Quizzes' },
  { path: '/admin/questions', icon: HelpCircle, label: 'Manage Questions' },
  { path: '/admin/users', icon: Users, label: 'Manage Users' },
  { path: '/admin/results', icon: ClipboardList, label: 'View Results' },
  { path: '/admin/certificates', icon: Award, label: 'Certificates' },
];

export function AdminSidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const admin = auth.getCurrentAdmin();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    auth.setCurrentAdmin(null);
    navigate('/admin/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-slate-700 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-9 h-9 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center flex-shrink-0">
          <BookOpenCheck className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <p className="text-white" style={{ fontWeight: 700, fontSize: '1rem' }}>Quiz<span className="text-amber-400">Cert</span></p>
            <p className="text-slate-400" style={{ fontSize: '0.7rem' }}>Admin Panel</p>
          </div>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(item => {
          const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all group relative ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50'
                  : 'text-slate-400 hover:bg-slate-700 hover:text-white'
              }`}
            >
              <item.icon size={18} className="flex-shrink-0" />
              {!collapsed && (
                <>
                  <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{item.label}</span>
                  {isActive && <ChevronRight size={14} className="ml-auto" />}
                </>
              )}
              {collapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-slate-900 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
                  {item.label}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom: Admin info + logout */}
      <div className="border-t border-slate-700 px-3 py-4">
        {!collapsed && (
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white" style={{ fontSize: '0.75rem', fontWeight: 700 }}>
                {admin?.username?.charAt(0).toUpperCase() || 'A'}
              </span>
            </div>
            <div>
              <p className="text-white" style={{ fontSize: '0.8rem', fontWeight: 600 }}>{admin?.username || 'Admin'}</p>
              <p className="text-slate-400" style={{ fontSize: '0.7rem' }}>Administrator</p>
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-red-400 hover:bg-red-900/30 hover:text-red-300 transition-colors ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut size={18} />
          {!collapsed && <span style={{ fontSize: '0.875rem' }}>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className={`hidden lg:flex flex-col fixed left-0 top-0 h-full bg-slate-800 border-r border-slate-700 transition-all duration-300 z-40 ${collapsed ? 'w-16' : 'w-64'}`}>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 w-6 h-6 bg-slate-700 border border-slate-600 rounded-full flex items-center justify-center text-slate-400 hover:text-white z-50"
        >
          {collapsed ? <ChevronRight size={12} /> : <ChevronRight size={12} className="rotate-180" />}
        </button>
        <SidebarContent />
      </div>

      {/* Mobile topbar */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-slate-800 border-b border-slate-700 px-4 h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center">
            <BookOpenCheck className="w-4 h-4 text-white" />
          </div>
          <span className="text-white" style={{ fontWeight: 700 }}>Quiz<span className="text-amber-400">Cert</span> Admin</span>
        </div>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="text-slate-400 hover:text-white">
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 bg-slate-800">
            <SidebarContent />
          </div>
        </div>
      )}
    </>
  );
}
