import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useAuth } from '../context/AuthContext.jsx';
import { Avatar } from './Avatar.jsx';
import { ROUTES, ROLES } from '../utils/constants.js';

/**
 * Navbar component displayed on all authenticated pages.
 * Shows WriteSpace logo/brand, navigation links, user avatar chip, and logout button.
 * Responsive: hamburger menu on mobile, full nav on desktop.
 * @returns {React.ReactElement} The navigation bar element.
 */
export function Navbar() {
  const { session, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  if (!isAuthenticated) {
    return null;
  }

  const toggleMobileMenu = () => {
    setMobileMenuOpen((prev) => !prev);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  const handleLogout = () => {
    closeMobileMenu();
    logout();
  };

  const navLinks = [
    { to: ROUTES.BLOGS, label: 'Blogs' },
    { to: ROUTES.BLOG_NEW, label: 'Write' },
  ];

  if (isAdmin) {
    navLinks.push({ to: ROUTES.ADMIN_DASHBOARD, label: 'Admin' });
    navLinks.push({ to: ROUTES.ADMIN_USERS, label: 'Users' });
  }

  const isActiveLink = (path) => {
    return location.pathname === path;
  };

  return (
    <nav className="bg-surface-900 text-white shadow-card">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo / Brand */}
          <div className="flex-shrink-0">
            <Link
              to={ROUTES.HOME}
              className="text-xl font-bold font-serif tracking-wide text-primary-300 hover:text-primary-200 transition-colors"
              onClick={closeMobileMenu}
            >
              WriteSpace
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:space-x-4">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActiveLink(link.to)
                    ? 'bg-primary-600 text-white'
                    : 'text-surface-300 hover:bg-surface-700 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop User Chip + Logout */}
          <div className="hidden md:flex md:items-center md:space-x-3">
            <div className="flex items-center space-x-2 bg-surface-800 rounded-full px-3 py-1.5">
              <Avatar role={session.role} />
              <span className="text-sm font-medium text-surface-200">
                {session.displayName}
              </span>
              <span
                className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  session.role === ROLES.ADMIN
                    ? 'bg-admin-200 text-admin-800'
                    : 'bg-user-200 text-user-800'
                }`}
              >
                {session.role}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="px-3 py-2 rounded-md text-sm font-medium text-surface-300 hover:bg-surface-700 hover:text-white transition-colors"
            >
              Logout
            </button>
          </div>

          {/* Mobile Hamburger Button */}
          <div className="md:hidden">
            <button
              onClick={toggleMobileMenu}
              className="inline-flex items-center justify-center p-2 rounded-md text-surface-400 hover:text-white hover:bg-surface-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-surface-700">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={closeMobileMenu}
                className={`block px-3 py-2 rounded-md text-base font-medium transition-colors ${
                  isActiveLink(link.to)
                    ? 'bg-primary-600 text-white'
                    : 'text-surface-300 hover:bg-surface-700 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="border-t border-surface-700 px-4 py-3">
            <div className="flex items-center space-x-3">
              <Avatar role={session.role} />
              <div>
                <p className="text-sm font-medium text-white">{session.displayName}</p>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                    session.role === ROLES.ADMIN
                      ? 'bg-admin-200 text-admin-800'
                      : 'bg-user-200 text-user-800'
                  }`}
                >
                  {session.role}
                </span>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="mt-3 w-full text-left px-3 py-2 rounded-md text-base font-medium text-surface-300 hover:bg-surface-700 hover:text-white transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;