import { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { getUsers, createUser, deleteUser } from '../utils/userRepository.js';
import { Avatar } from '../components/Avatar.jsx';
import { formatDate } from '../utils/dateUtils.js';
import { ROLES, ERROR_CODES, ADMIN_CREDENTIALS } from '../utils/constants.js';

/**
 * Admin user management page component rendered at '/admin/users'.
 * Displays all users in a responsive table (desktop) / cards (mobile) with avatar,
 * display name, username, role badge, created date, and delete button.
 * Includes a Create User form with Display Name, Username, Password, and Role dropdown.
 * Hard-coded admin cannot be deleted. Logged-in user cannot delete own account.
 * Uses userRepository and AuthContext.
 * Admin-only access enforced by AdminRoute wrapper.
 * @returns {React.ReactElement} The user management page element.
 */
export function UserManagement() {
  const { session } = useAuth();

  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(ROLES.USER);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleteTargetName, setDeleteTargetName] = useState('');
  const [deleteError, setDeleteError] = useState('');

  // Re-read users on every render to reflect changes
  const storedUsers = getUsers();

  // Build full user list including hard-coded admin
  const adminUser = {
    id: 'admin',
    username: ADMIN_CREDENTIALS.username,
    displayName: ADMIN_CREDENTIALS.displayName,
    role: ADMIN_CREDENTIALS.role,
    createdAt: ADMIN_CREDENTIALS.createdAt,
  };

  const allUsers = [adminUser, ...storedUsers];

  const validateForm = () => {
    const formErrors = {};

    if (!displayName || !displayName.trim()) {
      formErrors.displayName = 'Display name is required.';
    }

    if (!username || !username.trim()) {
      formErrors.username = 'Username is required.';
    } else if (username.trim().length < 3) {
      formErrors.username = 'Username must be at least 3 characters.';
    }

    if (!password) {
      formErrors.password = 'Password is required.';
    } else if (password.length < 6) {
      formErrors.password = 'Password must be at least 6 characters.';
    }

    return formErrors;
  };

  const getCreateErrorMessage = (errorCode) => {
    switch (errorCode) {
      case ERROR_CODES.USER_EXISTS:
        return 'Username is already taken. Please choose another.';
      case ERROR_CODES.FIELDS_REQUIRED:
        return 'Please fill in all required fields.';
      case ERROR_CODES.STORAGE_ERROR:
        return 'An unexpected error occurred. Please try again.';
      default:
        return 'Failed to create user. Please try again.';
    }
  };

  const handleCreateUser = (e) => {
    e.preventDefault();
    setApiError('');
    setSuccessMessage('');

    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    const result = createUser({
      displayName: displayName.trim(),
      username: username.trim().toLowerCase(),
      password,
      role,
    });

    setSubmitting(false);

    if (!result.success) {
      setApiError(getCreateErrorMessage(result.error));
      return;
    }

    setSuccessMessage(`User "${result.user.displayName}" created successfully.`);
    setDisplayName('');
    setUsername('');
    setPassword('');
    setRole(ROLES.USER);
  };

  const handleDeleteClick = (userId, userDisplayName) => {
    setDeleteTargetId(userId);
    setDeleteTargetName(userDisplayName);
    setShowDeleteConfirm(true);
    setDeleteError('');
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
    setDeleteTargetId(null);
    setDeleteTargetName('');
    setDeleteError('');
  };

  const handleDeleteConfirm = () => {
    const result = deleteUser(deleteTargetId);

    if (!result.success) {
      switch (result.error) {
        case ERROR_CODES.NOT_AUTHORIZED:
          setDeleteError('This user cannot be deleted.');
          break;
        case ERROR_CODES.FIELDS_REQUIRED:
          setDeleteError('Invalid user ID.');
          break;
        case ERROR_CODES.STORAGE_ERROR:
          setDeleteError('An unexpected error occurred. Please try again.');
          break;
        default:
          setDeleteError('Failed to delete user. Please try again.');
          break;
      }
      return;
    }

    setShowDeleteConfirm(false);
    setDeleteTargetId(null);
    setDeleteTargetName('');
    setDeleteError('');
  };

  const canDeleteUser = (user) => {
    // Hard-coded admin cannot be deleted
    if (user.id === 'admin') {
      return false;
    }
    // Logged-in user cannot delete own account
    if (session && session.username === user.username) {
      return false;
    }
    return true;
  };

  return (
    <div className="min-h-screen bg-surface-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-surface-900">
            User Management
          </h1>
          <p className="mt-2 text-sm text-surface-500">
            Manage users on your WriteSpace platform.
          </p>
        </div>

        {/* Create User Form */}
        <div className="bg-white rounded-card shadow-card p-6 sm:p-8 mb-8">
          <h2 className="text-lg font-bold font-serif text-surface-900 mb-4">
            Create New User
          </h2>

          {/* API Error */}
          {apiError && (
            <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200">
              <p className="text-sm text-red-700">{apiError}</p>
            </div>
          )}

          {/* Success Message */}
          {successMessage && (
            <div className="mb-4 p-3 rounded-md bg-green-50 border border-green-200">
              <p className="text-sm text-green-700">{successMessage}</p>
            </div>
          )}

          <form onSubmit={handleCreateUser} noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              {/* Display Name */}
              <div>
                <label
                  htmlFor="create-displayName"
                  className="block text-sm font-medium text-surface-700 mb-1.5"
                >
                  Display Name
                </label>
                <input
                  id="create-displayName"
                  name="displayName"
                  type="text"
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className={`w-full px-3 py-2 rounded-md border text-sm text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors ${
                    errors.displayName ? 'border-red-400' : 'border-surface-300'
                  }`}
                  placeholder="Enter display name"
                />
                {errors.displayName && (
                  <p className="mt-1 text-xs text-red-600">{errors.displayName}</p>
                )}
              </div>

              {/* Username */}
              <div>
                <label
                  htmlFor="create-username"
                  className="block text-sm font-medium text-surface-700 mb-1.5"
                >
                  Username
                </label>
                <input
                  id="create-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={`w-full px-3 py-2 rounded-md border text-sm text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors ${
                    errors.username ? 'border-red-400' : 'border-surface-300'
                  }`}
                  placeholder="Choose a username"
                />
                {errors.username && (
                  <p className="mt-1 text-xs text-red-600">{errors.username}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="create-password"
                  className="block text-sm font-medium text-surface-700 mb-1.5"
                >
                  Password
                </label>
                <input
                  id="create-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full px-3 py-2 rounded-md border text-sm text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors ${
                    errors.password ? 'border-red-400' : 'border-surface-300'
                  }`}
                  placeholder="Create a password"
                />
                {errors.password && (
                  <p className="mt-1 text-xs text-red-600">{errors.password}</p>
                )}
              </div>

              {/* Role */}
              <div>
                <label
                  htmlFor="create-role"
                  className="block text-sm font-medium text-surface-700 mb-1.5"
                >
                  Role
                </label>
                <select
                  id="create-role"
                  name="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border border-surface-300 text-sm text-surface-900 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white"
                >
                  <option value={ROLES.USER}>User</option>
                  <option value={ROLES.ADMIN}>Admin</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center px-6 py-2.5 rounded-md bg-gradient-primary text-white font-semibold text-sm hover:bg-gradient-primary-hover focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </form>
        </div>

        {/* Users List */}
        <div>
          <h2 className="text-lg font-bold font-serif text-surface-900 mb-4">
            All Users ({allUsers.length})
          </h2>

          {allUsers.length > 0 ? (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block bg-white rounded-card shadow-card overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-surface-50 border-b border-surface-200">
                      <th className="px-6 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">
                        Username
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-surface-500 uppercase tracking-wider">
                        Created
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-surface-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-100">
                    {allUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-surface-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-3">
                            <Avatar role={user.role} />
                            <span className="text-sm font-medium text-surface-900">
                              {user.displayName}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-surface-500">
                            {user.username}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              user.role === ROLES.ADMIN
                                ? 'bg-admin-200 text-admin-800'
                                : 'bg-user-200 text-user-800'
                            }`}
                          >
                            {user.role}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-surface-400">
                            {formatDate(user.createdAt)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {canDeleteUser(user) ? (
                            <button
                              onClick={() => handleDeleteClick(user.id, user.displayName)}
                              className="inline-flex items-center px-3 py-1.5 rounded-md border border-red-300 text-sm font-medium text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                              aria-label={`Delete user ${user.displayName}`}
                            >
                              <svg
                                className="w-4 h-4 mr-1"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                              Delete
                            </button>
                          ) : (
                            <span className="text-xs text-surface-400 italic">
                              Protected
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden space-y-4">
                {allUsers.map((user) => (
                  <div
                    key={user.id}
                    className="bg-white rounded-card shadow-card p-4"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <Avatar role={user.role} />
                        <div>
                          <p className="text-sm font-semibold text-surface-900">
                            {user.displayName}
                          </p>
                          <p className="text-xs text-surface-400">
                            @{user.username}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          user.role === ROLES.ADMIN
                            ? 'bg-admin-200 text-admin-800'
                            : 'bg-user-200 text-user-800'
                        }`}
                      >
                        {user.role}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-surface-100">
                      <span className="text-xs text-surface-400">
                        Joined {formatDate(user.createdAt)}
                      </span>
                      {canDeleteUser(user) ? (
                        <button
                          onClick={() => handleDeleteClick(user.id, user.displayName)}
                          className="inline-flex items-center px-3 py-1.5 rounded-md border border-red-300 text-sm font-medium text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                          aria-label={`Delete user ${user.displayName}`}
                        >
                          <svg
                            className="w-4 h-4 mr-1"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                            />
                          </svg>
                          Delete
                        </button>
                      ) : (
                        <span className="text-xs text-surface-400 italic">
                          Protected
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="bg-white rounded-card shadow-card p-8 text-center">
              <span className="text-5xl mb-4 block" role="img" aria-label="No users">
                👥
              </span>
              <h3 className="text-xl font-bold font-serif text-surface-900 mb-2">
                No users yet
              </h3>
              <p className="text-surface-400 text-base">
                Create your first user using the form above.
              </p>
            </div>
          )}
        </div>

        {/* Delete Confirmation Dialog */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4">
            <div className="bg-white rounded-card shadow-card-hover p-6 w-full max-w-md">
              <h2 className="text-lg font-bold font-serif text-surface-900 mb-2">
                Delete User
              </h2>
              <p className="text-sm text-surface-500 mb-6">
                Are you sure you want to delete <span className="font-semibold text-surface-700">{deleteTargetName}</span>? This action cannot be undone.
              </p>

              {deleteError && (
                <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200">
                  <p className="text-sm text-red-700">{deleteError}</p>
                </div>
              )}

              <div className="flex items-center justify-end space-x-3">
                <button
                  onClick={handleDeleteCancel}
                  className="px-4 py-2 rounded-md border border-surface-300 text-sm font-medium text-surface-700 hover:bg-surface-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  className="px-4 py-2 rounded-md bg-red-600 text-white text-sm font-semibold hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default UserManagement;