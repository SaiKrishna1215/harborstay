import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ roles, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="page empty">Loading…</div>;
  }

  if (!user) {
    const adminArea = location.pathname.startsWith('/admin');
    return <Navigate to={adminArea ? '/admin/login' : '/login'} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin/users" replace />;
    if (user.role === 'supplier') return <Navigate to="/opportunities" replace />;
    return <Navigate to="/requests" replace />;
  }

  return children;
}
