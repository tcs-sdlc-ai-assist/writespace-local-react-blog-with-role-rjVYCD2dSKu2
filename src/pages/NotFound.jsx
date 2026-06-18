import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ROUTES } from '../utils/constants.js';

/**
 * 404 Not Found page component for unmatched routes.
 * Displays a friendly message and a link back to home ('/' for guests,
 * '/blogs' for authenticated users). Uses AuthContext to determine redirect target.
 * @returns {React.ReactElement} The 404 page element.
 */
export function NotFound() {
  const { isAuthenticated } = useAuth();

  const redirectTo = isAuthenticated ? ROUTES.BLOGS : ROUTES.HOME;
  const redirectLabel = isAuthenticated ? 'Back to Blogs' : 'Back to Home';

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-50 px-4 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-6xl mb-6 block" role="img" aria-label="Not found">
          🔍
        </span>
        <h1 className="text-4xl sm:text-5xl font-bold font-serif text-surface-900 mb-4">
          404
        </h1>
        <h2 className="text-xl sm:text-2xl font-bold font-serif text-surface-700 mb-4">
          Page Not Found
        </h2>
        <p className="text-surface-500 text-base max-w-md mx-auto mb-8">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <Link
          to={redirectTo}
          className="inline-flex items-center px-6 py-2.5 rounded-lg bg-gradient-primary text-white font-semibold hover:bg-gradient-primary-hover transition-all duration-200"
        >
          <svg
            className="w-4 h-4 mr-2"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
          {redirectLabel}
        </Link>
      </div>
    </div>
  );
}

export default NotFound;