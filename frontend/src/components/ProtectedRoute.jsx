import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// No token -> "/" (login). If a role is required and doesn't match -> redirectTo.
export default function ProtectedRoute({ children, role, redirectTo = '/' }) {
  const { token, role: userRole } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (role && userRole !== role) return <Navigate to={redirectTo} replace />;
  return children;
}
