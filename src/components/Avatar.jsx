import PropTypes from 'prop-types';
import { ROLES } from '../utils/constants.js';

/**
 * Returns an Avatar JSX element styled according to the user's role.
 * Admin gets a gold/amber background with crown emoji.
 * User gets a blue background with person emoji.
 * @param {string} role - The user role ('admin' | 'user').
 * @returns {React.ReactElement} A styled avatar element.
 */
export function getAvatar(role) {
  const isAdmin = role === ROLES.ADMIN;

  const emoji = isAdmin ? '👑' : '👤';

  const className = isAdmin
    ? 'inline-flex items-center justify-center w-8 h-8 rounded-full bg-admin-200 text-admin-800 text-sm font-semibold select-none'
    : 'inline-flex items-center justify-center w-8 h-8 rounded-full bg-user-200 text-user-800 text-sm font-semibold select-none';

  return (
    <span className={className} role="img" aria-label={isAdmin ? 'Admin avatar' : 'User avatar'}>
      {emoji}
    </span>
  );
}

/**
 * Avatar component that renders a role-based avatar with emoji and styled background.
 * Admin gets a gold/amber background with crown emoji.
 * User gets a blue background with person emoji.
 * @param {Object} props
 * @param {string} props.role - The user role ('admin' | 'user').
 * @returns {React.ReactElement} A styled avatar element.
 */
export function Avatar({ role }) {
  return getAvatar(role);
}

Avatar.propTypes = {
  role: PropTypes.string.isRequired,
};

export default Avatar;