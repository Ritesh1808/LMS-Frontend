import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function getRoleHomePath(role) {
  if (role === 'ADMIN') return '/admin';
  if (role === 'FACULTY') return '/faculty';
  return '/student';
}

export function ProtectedRoute({ allowedRoles }) {
  const { user, authReady, isAuthenticated } = useAuth();

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500">Verifying session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const { user, authReady, isAuthenticated } = useAuth();

  if (!authReady) return null;
  if (isAuthenticated && user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }
  return <Outlet />;
}
