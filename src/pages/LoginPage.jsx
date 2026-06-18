import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { validateLoginForm } from '../utils/validation.js';
import { ROUTES, ERROR_CODES } from '../utils/constants.js';

/**
 * Login page component rendered at '/login'.
 * Form with Username and Password fields.
 * On submit: validates via validateLoginForm, calls login from AuthContext,
 * redirects admin to '/admin' and user to '/blogs'.
 * Shows inline error on failure. Link to '/register'.
 * Already-authenticated users redirected to their role-based home.
 * Responsive centered card layout.
 * @returns {React.ReactElement} The login page element.
 */
export function LoginPage() {
  const { login, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      if (isAdmin) {
        navigate(ROUTES.ADMIN_DASHBOARD, { replace: true });
      } else {
        navigate(ROUTES.BLOGS, { replace: true });
      }
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const getErrorMessage = (errorCode) => {
    switch (errorCode) {
      case ERROR_CODES.INVALID_CREDENTIALS:
        return 'Invalid username or password.';
      case ERROR_CODES.FIELDS_REQUIRED:
        return 'Please fill in all required fields.';
      case ERROR_CODES.STORAGE_ERROR:
        return 'An unexpected error occurred. Please try again.';
      default:
        return 'Login failed. Please try again.';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setApiError('');

    const validationErrors = validateLoginForm(username, password);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const result = login(username, password);

    setSubmitting(false);

    if (!result.success) {
      setApiError(getErrorMessage(result.error));
      return;
    }

    if (result.session && result.session.role === 'admin') {
      navigate(ROUTES.ADMIN_DASHBOARD, { replace: true });
    } else {
      navigate(ROUTES.BLOGS, { replace: true });
    }
  };

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-8">
          <Link
            to={ROUTES.HOME}
            className="text-3xl font-bold font-serif tracking-wide text-primary-600 hover:text-primary-500 transition-colors"
          >
            WriteSpace
          </Link>
          <p className="mt-2 text-sm text-surface-500">
            Sign in to your account
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-card shadow-card p-8">
          {/* API Error */}
          {apiError && (
            <div className="mb-6 p-3 rounded-md bg-red-50 border border-red-200">
              <p className="text-sm text-red-700">{apiError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Username Field */}
            <div className="mb-5">
              <label
                htmlFor="username"
                className="block text-sm font-medium text-surface-700 mb-1.5"
              >
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className={`w-full px-3 py-2 rounded-md border text-sm text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors ${
                  errors.username ? 'border-red-400' : 'border-surface-300'
                }`}
                placeholder="Enter your username"
              />
              {errors.username && (
                <p className="mt-1 text-xs text-red-600">{errors.username}</p>
              )}
            </div>

            {/* Password Field */}
            <div className="mb-6">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-surface-700 mb-1.5"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full px-3 py-2 rounded-md border text-sm text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors ${
                  errors.password ? 'border-red-400' : 'border-surface-300'
                }`}
                placeholder="Enter your password"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-red-600">{errors.password}</p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-md bg-gradient-primary text-white font-semibold text-sm hover:bg-gradient-primary-hover focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Register Link */}
          <p className="mt-6 text-center text-sm text-surface-500">
            Don&apos;t have an account?{' '}
            <Link
              to={ROUTES.REGISTER}
              className="font-medium text-primary-600 hover:text-primary-500 transition-colors"
            >
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;