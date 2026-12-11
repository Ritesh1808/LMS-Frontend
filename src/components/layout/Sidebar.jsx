import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  UserCircle,
  GraduationCap,
  FileText,
  CheckSquare,
  BarChart3,
  Compass,
  PlayCircle,
  TrendingUp,
  LogOut,
  X,
} from 'lucide-react';

const NAV_ITEMS_BY_ROLE = {
  ADMIN: [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'User Management', icon: Users },
    { to: '/admin/courses', label: 'Course Access', icon: BookOpen },
    { to: '/admin/profile', label: 'Admin Profile', icon: UserCircle },
  ],
  FACULTY: [
    { to: '/faculty', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/faculty/courses', label: 'Course Management', icon: BookOpen },
    { to: '/faculty/students', label: 'Enrolled Students', icon: GraduationCap },
    { to: '/faculty/assignments', label: 'Assignments', icon: FileText },
    { to: '/faculty/quizzes', label: 'Quizzes', icon: CheckSquare },
    { to: '/faculty/reports', label: 'Reports', icon: BarChart3 },
    { to: '/faculty/profile', label: 'Profile', icon: UserCircle },
  ],
  STUDENT: [
    { to: '/student', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/student/browse', label: 'Browse Courses', icon: Compass },
    { to: '/student/courses', label: 'My Courses', icon: PlayCircle },
    { to: '/student/assignments', label: 'Assignments', icon: FileText },
    { to: '/student/quizzes', label: 'Quizzes', icon: CheckSquare },
    { to: '/student/progress', label: 'Learning Progress', icon: TrendingUp },
    { to: '/student/profile', label: 'Profile', icon: UserCircle },
  ],
};

export default function Sidebar({ role, userName, onLogout, mobileOpen, onCloseMobile }) {
  const links = NAV_ITEMS_BY_ROLE[role] || [];

  const navContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white font-bold text-sm">
            V
          </div>
          <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
            VidyaConnect
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Sidebar navigation" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-xs font-medium text-slate-400">
          {role === 'ADMIN'
            ? 'Administration'
            : role === 'FACULTY'
            ? 'Faculty Workspace'
            : 'Student Portal'}
        </p>
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-4">
        <div className="mb-3 px-1">
          <p className="truncate text-sm font-medium text-slate-900">{userName}</p>
          <p className="text-xs text-slate-500">{role} Account</p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-red-600 transition-colors whitespace-nowrap"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">{navContent}</aside>
        </div>
      )}
    </>
  );
}
