import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../context/AuthContext';
import { useLmsData } from '../context/LmsDataContext';
import LoadingState from '../components/common/LoadingState';

function resolvePageTitle(pathname) {
  if (pathname.startsWith('/admin/users')) return 'User Management';
  if (pathname.startsWith('/admin/courses')) return 'Course Access Management';
  if (pathname.startsWith('/admin/profile')) return 'Administrator Profile';
  if (pathname.startsWith('/admin')) return 'Admin Dashboard';

  if (pathname.startsWith('/faculty/courses/')) return 'Course Curriculum Builder';
  if (pathname.startsWith('/faculty/courses')) return 'Course Management';
  if (pathname.startsWith('/faculty/students')) return 'Enrolled Students';
  if (pathname.startsWith('/faculty/assignments')) return 'Assignment Management';
  if (pathname.startsWith('/faculty/quizzes')) return 'Quiz Management';
  if (pathname.startsWith('/faculty/reports')) return 'Academic Reports';
  if (pathname.startsWith('/faculty/profile')) return 'Faculty Profile';
  if (pathname.startsWith('/faculty')) return 'Faculty Dashboard';

  if (pathname.startsWith('/student/browse')) return 'Browse Courses';
  if (pathname.startsWith('/student/course/')) return 'Course Details';
  if (pathname.startsWith('/student/learn/')) return 'Learning Interface';
  if (pathname.startsWith('/student/courses')) return 'My Courses';
  if (pathname.startsWith('/student/assignments')) return 'Assignments';
  if (pathname.startsWith('/student/quizzes')) return 'Quizzes';
  if (pathname.startsWith('/student/progress')) return 'Learning Progress';
  if (pathname.startsWith('/student/profile')) return 'Student Profile';
  if (pathname.startsWith('/student')) return 'Student Dashboard';

  return 'CDAC Learning Management System';
}

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const { loading, error, refreshData } = useLmsData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Sidebar
        role={user?.role}
        userName={user?.name}
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="lg:pl-64 flex min-h-screen flex-col">
        <Navbar
          title={resolvePageTitle(location.pathname)}
          user={user}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onLogout={handleLogout}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          {error ? (
            <div className="rounded-xl border border-red-200 bg-white p-6 text-center">
              <p className="text-sm font-medium text-red-700">{error}</p>
              <button
                type="button"
                onClick={refreshData}
                className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Retry
              </button>
            </div>
          ) : loading ? (
            <LoadingState />
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
