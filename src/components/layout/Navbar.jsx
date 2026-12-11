import { Menu, LogOut } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Navbar({ title, user, onOpenMobileMenu, onLogout }) {
  const profilePath =
    user?.role === 'ADMIN'
      ? '/admin/profile'
      : user?.role === 'FACULTY'
      ? '/faculty/profile'
      : '/student/profile';

  return (
    <header className="sticky top-0 z-20 flex h-14 lg:h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="truncate font-display text-base sm:text-lg font-semibold text-slate-900">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <Link
          to={profilePath}
          className="hidden sm:flex items-center gap-2.5 text-sm text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap"
        >
          <span className="font-medium text-slate-900">{user?.name}</span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="text-xs text-slate-500">{user?.role}</span>
        </Link>
        <button
          type="button"
          onClick={onLogout}
          aria-label="Sign out"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-red-600 transition-colors whitespace-nowrap shrink-0"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Sign Out</span>
        </button>
      </div>
    </header>
  );
}
