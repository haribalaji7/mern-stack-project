import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LogOut,
  Menu,
  X,
  User,
  Briefcase,
  FileText,
  BarChart3,
  GraduationCap,
  LayoutDashboard,
  ChevronRight,
} from 'lucide-react';

const Layout = ({ children, sidebarOpen, setSidebarOpen }) => {
  const { user, logout, isAdmin, isStudent } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    ...(isAdmin
      ? [
          { name: 'Analytics Hub', href: '/admin', icon: LayoutDashboard, end: true },
          { name: 'Manage Postings', href: '/admin/jobs', icon: Briefcase },
          { name: 'Student Explorer', href: '/', icon: GraduationCap, end: true },
        ]
      : [
          { name: 'Explore Roles', href: '/', icon: Briefcase, end: true },
          { name: 'My Applications', href: '/my-applications', icon: FileText },
          { name: 'Profile & Resume', href: '/profile', icon: User },
        ]),
  ];

  const getPageTitle = () => {
    const path = location.pathname;
    if (path.startsWith('/admin/jobs/') && path.includes('/applicants')) return 'Candidate Review';
    if (path.startsWith('/admin/jobs')) return 'Manage Postings';
    if (path.startsWith('/admin')) return 'Placement Analytics';
    if (path.startsWith('/my-applications')) return 'Application Tracker';
    if (path.startsWith('/profile')) return 'Profile & Resume Vault';
    if (path.startsWith('/jobs/')) return 'Opportunity Details';
    return 'Explore Opportunities';
  };

  return (
    <div className="min-h-screen bg-canvas text-navy-900">
      {/* Deep Midnight Navy Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 w-64 bg-navy-900 text-white h-full flex flex-col border-r border-navy-800 transform md:translate-x-0 transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-6 py-5 border-b border-navy-800 flex items-center justify-between">
          <Link to={isAdmin ? '/admin' : '/'} className="flex items-center gap-3" onClick={() => setSidebarOpen(false)}>
            <div className="w-9 h-9 bg-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-teal-900/40 ring-1 ring-mist/30">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-display font-bold text-lg tracking-tight text-white block leading-none">
                InternPortal
              </span>
              <span className="text-[11px] font-medium text-mist/80 tracking-wide">
                Campus Placement Cell
              </span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden p-1.5 rounded-lg text-slate-300 hover:bg-navy-800"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-5 flex-1 space-y-1.5 overflow-y-auto">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {isAdmin ? 'Placement Console' : 'Student Workspace'}
          </p>
          {navItems.map((item) => (
            <NavLink
              key={item.href + item.name}
              to={item.href}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-md shadow-teal-950/30'
                    : 'text-slate-300 hover:bg-navy-800 hover:text-mist'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <item.icon className={`w-4 h-4 ${isActive ? 'text-mist' : 'text-slate-400'}`} />
                    {item.name}
                  </span>
                  {isActive && <ChevronRight className="w-4 h-4 text-mist" />}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* User Summary + Sign Out */}
        <div className="p-4 border-t border-navy-800 space-y-3 bg-navy-950/40">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="w-9 h-9 rounded-full bg-mist text-navy-900 flex items-center justify-center font-display font-bold text-sm shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-xs text-mist/80 capitalize">
                  {isAdmin ? 'Placement Admin' : `Student${user?.cgpa ? ` • ${user.cgpa} CGPA` : ''}`}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full px-3.5 py-2 rounded-lg text-xs font-semibold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="md:pl-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/90">
          <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8 h-16">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 rounded-lg hover:bg-slate-100 text-navy-900"
                aria-label="Open menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h2 className="font-display text-lg font-bold text-navy-900 leading-tight">
                  {getPageTitle()}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {isStudent && (
                <Link
                  to="/profile"
                  className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-mist/40 border border-teal-300/60 text-xs font-semibold text-navy-900 hover:bg-mist/70 transition-colors"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-teal-600" />
                  {user?.resumeUrl ? 'Resume Ready' : 'Upload Resume'}
                </Link>
              )}
              {isAdmin && (
                <Link
                  to="/admin/jobs"
                  className="hidden sm:inline-flex btn-primary py-1.5 px-3 text-xs"
                >
                  Manage Jobs
                </Link>
              )}
              <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
                <div className="hidden md:block text-right">
                  <p className="text-xs font-semibold text-navy-900 leading-none">{user?.name}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{user?.email}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-navy-900 text-mist flex items-center justify-center font-display font-bold text-xs">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          {children || <Outlet />}
        </main>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-950/60 backdrop-blur-xs md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;
