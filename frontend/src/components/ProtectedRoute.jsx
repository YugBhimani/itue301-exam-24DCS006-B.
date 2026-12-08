import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Protects routes against unauthenticated users and unauthorized roles.
 * - No token: redirects to /
 * - Wrong role: redirects to /my-appointments
 */
const ProtectedRoute = ({ children, requiredRole }) => {
  const { token, role } = useAuth();

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/my-appointments" replace />;
  }

  return children;
};

export default ProtectedRoute;
