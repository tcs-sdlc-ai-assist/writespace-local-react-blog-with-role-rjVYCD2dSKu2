/**
 * Form validation utilities.
 * Pure functions for validating form inputs — no external dependencies.
 * Each validator returns an object with field-keyed error messages, or an empty object if valid.
 */

/**
 * Validates login form fields.
 * @param {string} username - The username input value.
 * @param {string} password - The password input value.
 * @returns {Object} An object with field-keyed error messages, or empty object if valid.
 */
export function validateLoginForm(username, password) {
  const errors = {};

  if (!username || !username.trim()) {
    errors.username = 'Username is required.';
  }

  if (!password || !password.trim()) {
    errors.password = 'Password is required.';
  }

  return errors;
}

/**
 * Validates registration form fields.
 * @param {string} displayName - The display name input value.
 * @param {string} username - The username input value.
 * @param {string} password - The password input value.
 * @param {string} confirmPassword - The confirm password input value.
 * @returns {Object} An object with field-keyed error messages, or empty object if valid.
 */
export function validateRegistrationForm(displayName, username, password, confirmPassword) {
  const errors = {};

  if (!displayName || !displayName.trim()) {
    errors.displayName = 'Display name is required.';
  }

  if (!username || !username.trim()) {
    errors.username = 'Username is required.';
  } else if (username.trim().length < 3) {
    errors.username = 'Username must be at least 3 characters.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password && confirmPassword !== password) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return errors;
}

/**
 * Validates blog post form fields.
 * @param {string} title - The post title input value.
 * @param {string} content - The post content input value.
 * @returns {Object} An object with field-keyed error messages, or empty object if valid.
 */
export function validatePostForm(title, content) {
  const errors = {};

  if (!title || !title.trim()) {
    errors.title = 'Title is required.';
  }

  if (!content || !content.trim()) {
    errors.content = 'Content is required.';
  }

  return errors;
}