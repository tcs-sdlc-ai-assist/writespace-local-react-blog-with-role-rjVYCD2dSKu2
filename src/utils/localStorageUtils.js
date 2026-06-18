/**
 * localStorage abstraction layer with graceful error handling.
 * Wraps JSON.parse/stringify with try-catch, returns defaults on failure.
 * Used by all managers/repositories.
 */

/**
 * Retrieves and parses a value from localStorage.
 * @param {string} key - The localStorage key to retrieve.
 * @param {*} [defaultValue=null] - The default value to return on failure or missing key.
 * @returns {*} The parsed value from localStorage, or defaultValue on failure.
 */
export function getItem(key, defaultValue = null) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      return defaultValue;
    }
    return JSON.parse(raw);
  } catch {
    return defaultValue;
  }
}

/**
 * Serializes and stores a value in localStorage.
 * @param {string} key - The localStorage key to set.
 * @param {*} value - The value to serialize and store.
 * @returns {boolean} True if the operation succeeded, false otherwise.
 */
export function setItem(key, value) {
  try {
    const serialized = JSON.stringify(value);
    localStorage.setItem(key, serialized);
    return true;
  } catch {
    return false;
  }
}

/**
 * Removes a key from localStorage.
 * @param {string} key - The localStorage key to remove.
 * @returns {boolean} True if the operation succeeded, false otherwise.
 */
export function removeItem(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}