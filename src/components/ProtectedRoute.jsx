import { Navigate, Outlet } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useAuth } from '../context/AuthContext.jsx';
import { ROUTES } from '../utils/constants.js';

/**
 * Route guard wrapper component for authenticated routes.
 * Checks if user is authenticated via useAuth hook; if not, redirects to '/login' using Navigate.
 * Renders children or Outlet if authenticated.
 * Shows nothing while loading session state.
 * @param {Object} props
 * @param {React.ReactNode} [props.children] - Optional child components to render when authenticated.
 * @returns {React.ReactElement} The children/Outlet if authenticated, or a Navigate redirect.
 */
export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  return children ? children : <Outlet />;
}

ProtectedRoute.propTypes = {
  children: PropTypes.node,
};

export default ProtectedRoute;