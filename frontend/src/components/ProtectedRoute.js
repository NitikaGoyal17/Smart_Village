import { Navigate } from 'react-router-dom';
import { getCurrentUser, isLoggedIn } from '../utils/auth';

export default function ProtectedRoute({ children, roles }) {
  const loggedIn = isLoggedIn();

  if (!loggedIn) {
    return <Navigate to="/login" replace />;
  }

  const user = getCurrentUser();
  if (roles && roles.length > 0 && !roles.includes(user?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
