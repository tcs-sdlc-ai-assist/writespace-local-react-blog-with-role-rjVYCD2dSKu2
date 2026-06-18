import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getPosts, deletePost } from '../utils/postRepository.js';
import { getUsers } from '../utils/userRepository.js';
import { Avatar } from '../components/Avatar.jsx';
import { formatDate } from '../utils/dateUtils.js';
import { ROUTES, ROLES, ERROR_CODES } from '../utils/constants.js';

/**
 * Admin dashboard page component rendered at '/admin'.
 * Displays four stat cards: Total Posts, Total Users, Total Admins, Total Regular Users.
 * Quick-action buttons: 'Write New Post' and 'Manage Users'.
 * Recent posts section showing latest 5 posts with edit/delete controls.
 * Uses postRepository, userRepository, and AuthContext.
 * Admin-only access enforced by AdminRoute wrapper.
 * @returns {React.ReactElement} The admin dashboard page element.
 */
export function AdminDashboard() {
  const navigate = useNavigate();
  const { session } = useAuth();

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const posts = getPosts();
  const users = getUsers();

  const totalPosts = posts.length;
  const totalUsers = users.length + 1; // +1 for hard-coded admin
  const totalAdmins = users.filter((u) => u.role === ROLES.ADMIN).length + 1; // +1 for hard-coded admin
  const totalRegularUsers = users.filter((u) => u.role === ROLES.USER).length;

  const recentPosts = posts.slice(0, 5);

  const stats = [
    {
      label: 'Total Posts',
      value: totalPosts,
      emoji: '📝',
      bgClass: 'bg-primary-50',
      textClass: 'text-primary-700',
    },
    {
      label: 'Total Users',
      value: totalUsers,
      emoji: '👥',
      bgClass: 'bg-user-50',
      textClass: 'text-user-700',
    },
    {
      label: 'Total Admins',
      value: totalAdmins,
      emoji: '👑',
      bgClass: 'bg-admin-50',
      textClass: 'text-admin-700',
    },
    {
      label: 'Regular Users',
      value: totalRegularUsers,
      emoji: '👤',
      bgClass: 'bg-accent-50',
      textClass: 'text-accent-700',
    },
  ];

  const handleWriteNewPost = () => {
    navigate(ROUTES.BLOG_NEW);
  };

  const handleManageUsers = () => {
    navigate(ROUTES.ADMIN_USERS);
  };

  const handleEditPost = (postId) => {
    navigate(`/blogs/${postId}/edit`);
  };

  const handleDeleteClick = (postId) => {
    setDeleteTargetId(postId);
    setShowDeleteConfirm(true);
    setDeleteError('');
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
    setDeleteTargetId(null);
    setDeleteError('');
  };

  const handleDeleteConfirm = () => {
    const result = deletePost(deleteTargetId, session);

    if (!result.success) {
      switch (result.error) {
        case ERROR_CODES.NOT_AUTHORIZED:
          setDeleteError('You are not authorized to delete this post.');
          break;
        case ERROR_CODES.POST_NOT_FOUND:
          setDeleteError('Post not found.');
          break;
        case ERROR_CODES.STORAGE_ERROR:
          setDeleteError('An unexpected error occurred. Please try again.');
          break;
        default:
          setDeleteError('Failed to delete post. Please try again.');
          break;
      }
      return;
    }

    setShowDeleteConfirm(false);
    setDeleteTargetId(null);
    setDeleteError('');
  };

  return (
    <div className="min-h-screen bg-surface-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-surface-900">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-sm text-surface-500">
            Overview of your WriteSpace platform.
          </p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className={`${stat.bgClass} rounded-card shadow-card p-6 flex items-center space-x-4`}
            >
              <span className="text-3xl" role="img" aria-label={stat.label}>
                {stat.emoji}
              </span>
              <div>
                <p className="text-sm font-medium text-surface-500">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.textClass}`}>{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-lg font-bold font-serif text-surface-900 mb-4">
            Quick Actions
          </h2>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleWriteNewPost}
              className="inline-flex items-center px-6 py-2.5 rounded-md bg-gradient-primary text-white font-semibold text-sm hover:bg-gradient-primary-hover focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all duration-200"
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Write New Post
            </button>
            <button
              onClick={handleManageUsers}
              className="inline-flex items-center px-6 py-2.5 rounded-md border border-surface-300 text-sm font-semibold text-surface-700 hover:bg-surface-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
            >
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
              Manage Users
            </button>
          </div>
        </div>

        {/* Recent Posts */}
        <div>
          <h2 className="text-lg font-bold font-serif text-surface-900 mb-4">
            Recent Posts
          </h2>
          {recentPosts.length > 0 ? (
            <div className="bg-white rounded-card shadow-card overflow-hidden">
              <div className="divide-y divide-surface-100">
                {recentPosts.map((post) => (
                  <div
                    key={post.id}
                    className="p-4 sm:p-5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center space-x-3 min-w-0 flex-1">
                      <Avatar role={post.authorRole || ROLES.USER} />
                      <div className="min-w-0 flex-1">
                        <p
                          className="text-sm font-semibold text-surface-900 truncate cursor-pointer hover:text-primary-600 transition-colors"
                          onClick={() => navigate(`/blogs/${post.id}`)}
                        >
                          {post.title}
                        </p>
                        <p className="text-xs text-surface-400">
                          {post.authorDisplayName} &middot; {formatDate(post.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 flex-shrink-0">
                      <button
                        onClick={() => handleEditPost(post.id)}
                        className="p-1.5 rounded text-surface-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
                        aria-label="Edit post"
                      >
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                          />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteClick(post.id)}
                        className="p-1.5 rounded text-surface-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        aria-label="Delete post"
                      >
                        <svg
                          className="w-4 h-4"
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
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-card shadow-card p-8 text-center">
              <span className="text-5xl mb-4 block" role="img" aria-label="No posts">
                ✍️
              </span>
              <h3 className="text-xl font-bold font-serif text-surface-900 mb-2">
                No posts yet
              </h3>
              <p className="text-surface-400 text-base mb-6">
                Get started by writing your first post.
              </p>
              <button
                onClick={handleWriteNewPost}
                className="inline-flex items-center px-6 py-2.5 rounded-lg bg-gradient-primary text-white font-semibold hover:bg-gradient-primary-hover transition-all duration-200"
              >
                Write your first post
              </button>
            </div>
          )}
        </div>

        {/* Delete Confirmation Dialog */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4">
            <div className="bg-white rounded-card shadow-card-hover p-6 w-full max-w-md">
              <h2 className="text-lg font-bold font-serif text-surface-900 mb-2">
                Delete Post
              </h2>
              <p className="text-sm text-surface-500 mb-6">
                Are you sure you want to delete this post? This action cannot be undone.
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

export default AdminDashboard;