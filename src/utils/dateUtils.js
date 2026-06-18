/**
 * Date formatting utility.
 * Pure functions for formatting date strings — no external dependencies.
 */

/**
 * Converts an ISO date string to 'MMM DD, YYYY' format.
 * @param {string} isoString - An ISO 8601 date string (e.g., '2024-01-15T12:00:00.000Z').
 * @returns {string} The formatted date string (e.g., 'Jan 15, 2024'), or 'Invalid Date' on failure.
 */
export function formatDate(isoString) {
  try {
    const date = new Date(isoString);

    if (isNaN(date.getTime())) {
      return 'Invalid Date';
    }

    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];

    const month = months[date.getUTCMonth()];
    const day = date.getUTCDate();
    const year = date.getUTCFullYear();

    return `${month} ${String(day).padStart(2, '0')}, ${year}`;
  } catch {
    return 'Invalid Date';
  }
}