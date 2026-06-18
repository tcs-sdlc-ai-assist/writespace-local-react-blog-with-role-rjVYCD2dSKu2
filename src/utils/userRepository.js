/**
 * User data repository.
 * Manages user CRUD operations with localStorage persistence.
 * Validates username uniqueness against both stored users and hard-coded admin.
 */

import { getItem, setItem } from './localStorageUtils.js';
import { STORAGE_KEYS, ADMIN_CREDENTIALS, ERROR_CODES, ROLES } from './constants.js';

/**
 * Generates a unique ID for a new user.
 * @returns {string} A unique user ID string.
 */
function generateUserId() {
  return 'user-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 9);
}

/**
 * Retrieves all users from localStorage.
 * @returns {Array<Object>} Array of user objects, or empty array on failure.
 */
export function getUsers() {
  return getItem(STORAGE_KEYS.USERS, []);
}

/**
 * Persists the users array to localStorage.
 * @param {Array<Object>} users - The users array to persist.
 * @returns {boolean} True if the operation succeeded, false otherwise.
 */
function saveUsers(users) {
  return setItem(STORAGE_KEYS.USERS, users);
}

/**
 * Finds a user by username. Also checks against the hard-coded admin credentials.
 * @param {string} username - The username to search for.
 * @returns {Object|null} The user object if found, or null.
 */
export function getUserByUsername(username) {
  if (!username) {
    return null;
  }

  if (username === ADMIN_CREDENTIALS.username) {
    return {
      id: 'admin',
      username: ADMIN_CREDENTIALS.username,
      displayName: ADMIN_CREDENTIALS.displayName,
      password: ADMIN_CREDENTIALS.password,
      role: ADMIN_CREDENTIALS.role,
      createdAt: ADMIN_CREDENTIALS.createdAt,
    };
  }

  const users = getUsers();
  const found = users.find((u) => u.username === username);
  return found || null;
}

/**
 * Finds a user by their unique ID.
 * @param {string} userId - The user ID to search for.
 * @returns {Object|null} The user object if found, or null.
 */
export function getUserById(userId) {
  if (!userId) {
    return null;
  }

  if (userId === 'admin') {
    return {
      id: 'admin',
      username: ADMIN_CREDENTIALS.username,
      displayName: ADMIN_CREDENTIALS.displayName,
      password: ADMIN_CREDENTIALS.password,
      role: ADMIN_CREDENTIALS.role,
      createdAt: ADMIN_CREDENTIALS.createdAt,
    };
  }

  const users = getUsers();
  const found = users.find((u) => u.id === userId);
  return found || null;
}

/**
 * Creates a new user with generated id and createdAt.
 * Validates that all required fields are present and username is unique.
 * @param {Object} userData - The user data.
 * @param {string} userData.displayName - The user's display name.
 * @param {string} userData.username - The desired username (must be unique).
 * @param {string} userData.password - The user's password (plain text).
 * @returns {{ success: boolean, user?: Object, error?: string }} Result object.
 */
export function createUser(userData) {
  try {
    const { displayName, username, password } = userData || {};

    if (!displayName || !username || !password) {
      return { success: false, error: ERROR_CODES.FIELDS_REQUIRED };
    }

    const trimmedUsername = username.trim().toLowerCase();
    const trimmedDisplayName = displayName.trim();

    if (!trimmedUsername || !trimmedDisplayName) {
      return { success: false, error: ERROR_CODES.FIELDS_REQUIRED };
    }

    if (trimmedUsername === ADMIN_CREDENTIALS.username) {
      return { success: false, error: ERROR_CODES.USER_EXISTS };
    }

    const users = getUsers();
    const existingUser = users.find((u) => u.username === trimmedUsername);

    if (existingUser) {
      return { success: false, error: ERROR_CODES.USER_EXISTS };
    }

    const newUser = {
      id: generateUserId(),
      username: trimmedUsername,
      displayName: trimmedDisplayName,
      password: password,
      role: ROLES.USER,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    const saved = saveUsers(users);

    if (!saved) {
      return { success: false, error: ERROR_CODES.STORAGE_ERROR };
    }

    return { success: true, user: newUser };
  } catch {
    return { success: false, error: ERROR_CODES.STORAGE_ERROR };
  }
}

/**
 * Deletes a user by their unique ID.
 * Prevents deletion of the hard-coded admin user.
 * @param {string} userId - The ID of the user to delete.
 * @returns {{ success: boolean, error?: string }} Result object.
 */
export function deleteUser(userId) {
  try {
    if (!userId) {
      return { success: false, error: ERROR_CODES.FIELDS_REQUIRED };
    }

    if (userId === 'admin') {
      return { success: false, error: ERROR_CODES.NOT_AUTHORIZED };
    }

    const users = getUsers();
    const userIndex = users.findIndex((u) => u.id === userId);

    if (userIndex === -1) {
      return { success: false, error: ERROR_CODES.NOT_AUTHORIZED };
    }

    users.splice(userIndex, 1);
    const saved = saveUsers(users);

    if (!saved) {
      return { success: false, error: ERROR_CODES.STORAGE_ERROR };
    }

    return { success: true };
  } catch {
    return { success: false, error: ERROR_CODES.STORAGE_ERROR };
  }
}