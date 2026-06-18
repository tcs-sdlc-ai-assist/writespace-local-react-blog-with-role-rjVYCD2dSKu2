import { Link } from 'react-router-dom';
import { ROUTES } from '../utils/constants.js';

/**
 * Footer component for the landing page.
 * Contains navigation links (Home, Login, Register), copyright text with current year,
 * and WriteSpace branding. Responsive layout with Tailwind utility classes.
 * @returns {React.ReactElement} The footer element.
 */
export function Footer() {
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    { to: ROUTES.HOME, label: 'Home' },
    { to: ROUTES.LOGIN, label: 'Login' },
    { to: ROUTES.REGISTER, label: 'Register' },
  ];

  return (
    <footer className="bg-surface-900 text-surface-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col items-center space-y-6 sm:flex-row sm:justify-between sm:space-y-0">
          {/* Branding */}
          <div className="flex-shrink-0">
            <Link
              to={ROUTES.HOME}
              className="text-xl font-bold font-serif tracking-wide text-primary-300 hover:text-primary-200 transition-colors"
            >
              WriteSpace
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center space-x-6" aria-label="Footer navigation">
            {footerLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="text-sm font-medium text-surface-400 hover:text-white transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Divider */}
        <div className="mt-6 border-t border-surface-700 pt-6">
          <p className="text-center text-sm text-surface-500">
            &copy; {currentYear} WriteSpace. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;