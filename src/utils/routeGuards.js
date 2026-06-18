/**
 * Route guard logic utilities.
 * Provides functions to check authentication, admin role, and resource ownership.
 * Used by ProtectedRoute and AdminRoute components.
 */

import { ROLES } from './constants.js';

/**
 * Checks whether a valid session exists (user is authenticated).
 * @param {Object|null} session - The current user session object.
 * @returns {boolean} True if the session exists and has a username, false otherwise.
 */
export function requireAuth(session) {
  return session !== null && typeof session === 'object' && !!session.username;
}

/**
 * Checks whether the current session belongs to an admin user.
 * @param {Object|null} session - The current user session object.
 * @returns {boolean} True if the session exists and has admin role, false otherwise.
 */
export function requireAdmin(session) {
  return requireAuth(session) && session.role === ROLES.ADMIN;
}

/**
 * Checks whether the current user is the owner of a resource or is an admin.
 * Admins can access any resource; regular users can only access their own.
 * @param {Object|null} session - The current user session object.
 * @param {string} authorId - The author/owner ID of the resource to check against.
 * @returns {boolean} True if the user is an admin or owns the resource, false otherwise.
 */
export function checkOwnership(session, authorId) {
  if (!requireAuth(session)) {
    return false;
  }

  if (session.role === ROLES.ADMIN) {
    return true;
  }

  return session.userId === authorId;
}