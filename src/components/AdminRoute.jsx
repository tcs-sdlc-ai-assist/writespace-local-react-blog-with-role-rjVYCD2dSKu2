import { Navigate, Outlet } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useAuth } from '../context/AuthContext.jsx';
import { ROUTES } from '../utils/constants.js';

/**
 * Route guard wrapper component for admin-only routes.
 * Checks if user is authenticated and has admin role via useAuth hook.
 * Redirects non-admins to '/blogs' and guests to '/login'.
 * Renders children or Outlet if admin.
 * Shows nothing while loading session state.
 * @param {Object} props
 * @param {React.ReactNode} [props.children] - Optional child components to render when admin.
 * @returns {React.ReactElement} The children/Outlet if admin, or a Navigate redirect.
 */
export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (!isAdmin) {
    return <Navigate to={ROUTES.BLOGS} replace />;
  }

  return children ? children : <Outlet />;
}

AdminRoute.propTypes = {
  children: PropTypes.node,
};

export default AdminRoute;