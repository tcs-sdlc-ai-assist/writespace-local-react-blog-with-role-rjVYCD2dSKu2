import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getPostById, deletePost } from '../utils/postRepository.js';
import { Avatar } from '../components/Avatar.jsx';
import { formatDate } from '../utils/dateUtils.js';
import { ROUTES, ROLES, ERROR_CODES } from '../utils/constants.js';

/**
 * ReadBlog page component rendered at '/blogs/:id'.
 * Displays full post: title, author avatar, author display name, formatted date, and full content.
 * Edit button (links to '/blogs/:id/edit') and Delete button shown based on ownership
 * (admin sees on all, user on own only). Delete shows confirmation dialog before removal,
 * then redirects to '/blogs'. Shows 'Post not found' message for invalid/missing IDs.
 * Back link to '/blogs'.
 * @returns {React.ReactElement} The read blog page element.
 */
export function ReadBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { session, isAdmin } = useAuth();

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const post = getPostById(id);

  if (!post) {
    return (
      <div className="min-h-screen bg-surface-50">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link
            to={ROUTES.BLOGS}
            className="inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-500 transition-colors mb-8"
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
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to Blogs
          </Link>
          <div className="text-center py-16">
            <span className="text-5xl mb-4 block" role="img" aria-label="Not found">
              📄
            </span>
            <h1 className="text-2xl font-bold font-serif text-surface-900 mb-2">
              Post not found
            </h1>
            <p className="text-surface-400 text-base mb-6">
              The post you&apos;re looking for doesn&apos;t exist or has been removed.
            </p>
            <Link
              to={ROUTES.BLOGS}
              className="inline-flex items-center px-6 py-2.5 rounded-lg bg-gradient-primary text-white font-semibold hover:bg-gradient-primary-hover transition-all duration-200"
            >
              Browse all posts
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isOwner =
    session !== null &&
    typeof session === 'object' &&
    session.username === post.authorUsername;

  const canEdit = isAdmin || isOwner;

  const handleEdit = () => {
    navigate(`/blogs/${post.id}/edit`);
  };

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
    setDeleteError('');
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
    setDeleteError('');
  };

  const handleDeleteConfirm = () => {
    const result = deletePost(post.id, session);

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

    navigate(ROUTES.BLOGS, { replace: true });
  };

  return (
    <div className="min-h-screen bg-surface-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Link */}
        <Link
          to={ROUTES.BLOGS}
          className="inline-flex items-center text-sm font-medium text-primary-600 hover:text-primary-500 transition-colors mb-8"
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
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Blogs
        </Link>

        {/* Post Card */}
        <div className="bg-white rounded-card shadow-card p-6 sm:p-8">
          {/* Title */}
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-surface-900 mb-4">
            {post.title}
          </h1>

          {/* Author + Date */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-surface-100">
            <div className="flex items-center space-x-3">
              <Avatar role={post.authorRole || ROLES.USER} />
              <div>
                <p className="text-sm font-medium text-surface-700">
                  {post.authorDisplayName}
                </p>
                <p className="text-xs text-surface-400">
                  {formatDate(post.createdAt)}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            {canEdit && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleEdit}
                  className="inline-flex items-center px-3 py-1.5 rounded-md border border-surface-300 text-sm font-medium text-surface-700 hover:bg-surface-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
                  aria-label="Edit post"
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
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                  Edit
                </button>
                <button
                  onClick={handleDeleteClick}
                  className="inline-flex items-center px-3 py-1.5 rounded-md border border-red-300 text-sm font-medium text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
                  aria-label="Delete post"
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
              </div>
            )}
          </div>

          {/* Content */}
          <div className="prose max-w-none">
            <p className="text-base text-surface-700 leading-relaxed whitespace-pre-wrap">
              {post.content}
            </p>
          </div>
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

export default ReadBlog;