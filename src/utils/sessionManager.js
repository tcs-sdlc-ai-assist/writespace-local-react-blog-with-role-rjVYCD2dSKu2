/**
 * Session management utility.
 * Handles login, logout, and session state with localStorage persistence.
 * Checks hard-coded admin credentials first, then localStorage users.
 */

import { getItem, setItem, removeItem } from './localStorageUtils.js';
import { getUserByUsername } from './userRepository.js';
import { STORAGE_KEYS, ADMIN_CREDENTIALS, ERROR_CODES, ROLES } from './constants.js';

/**
 * Attempts to log in a user with the given credentials.
 * Checks hard-coded admin credentials first, then localStorage users.
 * On success, creates and persists a session object.
 * @param {string} username - The username to authenticate.
 * @param {string} password - The password to authenticate.
 * @returns {{ success: boolean, session?: Object, error?: string }} Result object.
 */
export function login(username, password) {
  if (!username || !password) {
    return { success: false, error: ERROR_CODES.FIELDS_REQUIRED };
  }

  const trimmedUsername = username.trim().toLowerCase();

  if (!trimmedUsername) {
    return { success: false, error: ERROR_CODES.FIELDS_REQUIRED };
  }

  // Check hard-coded admin credentials first
  if (trimmedUsername === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
    const session = {
      userId: 'admin',
      username: ADMIN_CREDENTIALS.username,
      displayName: ADMIN_CREDENTIALS.displayName,
      role: ADMIN_CREDENTIALS.role,
      loginAt: new Date().toISOString(),
    };

    const saved = setItem(STORAGE_KEYS.SESSION, session);

    if (!saved) {
      return { success: false, error: ERROR_CODES.STORAGE_ERROR };
    }

    return { success: true, session };
  }

  // Check localStorage users
  const user = getUserByUsername(trimmedUsername);

  if (!user || user.password !== password) {
    return { success: false, error: ERROR_CODES.INVALID_CREDENTIALS };
  }

  const session = {
    userId: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role,
    loginAt: new Date().toISOString(),
  };

  const saved = setItem(STORAGE_KEYS.SESSION, session);

  if (!saved) {
    return { success: false, error: ERROR_CODES.STORAGE_ERROR };
  }

  return { success: true, session };
}

/**
 * Logs out the current user by removing the session from localStorage.
 * @returns {void}
 */
export function logout() {
  removeItem(STORAGE_KEYS.SESSION);
}

/**
 * Retrieves the current session from localStorage.
 * @returns {Object|null} The session object if one exists, or null.
 */
export function getSession() {
  return getItem(STORAGE_KEYS.SESSION, null);
}

/**
 * Checks whether a user is currently authenticated.
 * @returns {boolean} True if a valid session exists, false otherwise.
 */
export function isAuthenticated() {
  const session = getSession();
  return session !== null && typeof session === 'object' && !!session.username;
}

/**
 * Checks whether the current session belongs to an admin user.
 * @returns {boolean} True if the current session has admin role, false otherwise.
 */
export function isAdmin() {
  const session = getSession();
  return session !== null && typeof session === 'object' && session.role === ROLES.ADMIN;
}