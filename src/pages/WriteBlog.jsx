import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getPostById, createPost, updatePost } from '../utils/postRepository.js';
import { validatePostForm } from '../utils/validation.js';
import { ROUTES, ERROR_CODES } from '../utils/constants.js';

/**
 * WriteBlog page component for creating and editing blog posts.
 * Create mode: rendered at '/blogs/new' for any authenticated user.
 * Edit mode: rendered at '/blogs/:id/edit', pre-fills form, enforces ownership
 * (user can only edit own posts, admin can edit any).
 * Form with Title and Content fields, character counter below content textarea.
 * Validates required fields with inline errors.
 * Cancel button navigates back. On submit: calls createPost or updatePost
 * from postRepository, redirects to '/blogs' (create) or '/blogs/:id' (edit).
 * @returns {React.ReactElement} The write/edit blog page element.
 */
export function WriteBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { session, isAdmin } = useAuth();

  const isEditMode = !!id;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(isEditMode);

  useEffect(() => {
    if (!isEditMode) {
      return;
    }

    const post = getPostById(id);

    if (!post) {
      setApiError('Post not found.');
      setLoading(false);
      return;
    }

    const isOwner =
      session !== null &&
      typeof session === 'object' &&
      session.username === post.authorUsername;

    if (!isAdmin && !isOwner) {
      navigate(ROUTES.BLOGS, { replace: true });
      return;
    }

    setTitle(post.title);
    setContent(post.content);
    setLoading(false);
  }, [id, isEditMode, session, isAdmin, navigate]);

  const getErrorMessage = (errorCode) => {
    switch (errorCode) {
      case ERROR_CODES.FIELDS_REQUIRED:
        return 'Please fill in all required fields.';
      case ERROR_CODES.NOT_AUTHORIZED:
        return 'You are not authorized to perform this action.';
      case ERROR_CODES.POST_NOT_FOUND:
        return 'Post not found.';
      case ERROR_CODES.STORAGE_ERROR:
        return 'An unexpected error occurred. Please try again.';
      default:
        return 'Something went wrong. Please try again.';
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setApiError('');

    const validationErrors = validatePostForm(title, content);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    if (isEditMode) {
      const result = updatePost(id, { title, content }, session);

      setSubmitting(false);

      if (!result.success) {
        setApiError(getErrorMessage(result.error));
        return;
      }

      navigate(`/blogs/${id}`, { replace: true });
    } else {
      const result = createPost({ title, content }, session);

      setSubmitting(false);

      if (!result.success) {
        setApiError(getErrorMessage(result.error));
        return;
      }

      navigate(ROUTES.BLOGS, { replace: true });
    }
  };

  const handleCancel = () => {
    if (isEditMode) {
      navigate(`/blogs/${id}`);
    } else {
      navigate(ROUTES.BLOGS);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface-50 flex items-center justify-center">
        <p className="text-surface-500 text-lg">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-surface-900">
            {isEditMode ? 'Edit Post' : 'Write a New Post'}
          </h1>
          <p className="mt-2 text-sm text-surface-500">
            {isEditMode
              ? 'Update your post below.'
              : 'Share your thoughts with the world.'}
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-card shadow-card p-6 sm:p-8">
          {/* API Error */}
          {apiError && (
            <div className="mb-6 p-3 rounded-md bg-red-50 border border-red-200">
              <p className="text-sm text-red-700">{apiError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {/* Title Field */}
            <div className="mb-5">
              <label
                htmlFor="title"
                className="block text-sm font-medium text-surface-700 mb-1.5"
              >
                Title
              </label>
              <input
                id="title"
                name="title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={`w-full px-3 py-2 rounded-md border text-sm text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors ${
                  errors.title ? 'border-red-400' : 'border-surface-300'
                }`}
                placeholder="Enter your post title"
              />
              {errors.title && (
                <p className="mt-1 text-xs text-red-600">{errors.title}</p>
              )}
            </div>

            {/* Content Field */}
            <div className="mb-6">
              <label
                htmlFor="content"
                className="block text-sm font-medium text-surface-700 mb-1.5"
              >
                Content
              </label>
              <textarea
                id="content"
                name="content"
                rows={12}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className={`w-full px-3 py-2 rounded-md border text-sm text-surface-900 placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors resize-y ${
                  errors.content ? 'border-red-400' : 'border-surface-300'
                }`}
                placeholder="Write your post content here..."
              />
              <div className="flex items-center justify-between mt-1">
                {errors.content ? (
                  <p className="text-xs text-red-600">{errors.content}</p>
                ) : (
                  <span />
                )}
                <span className="text-xs text-surface-400">
                  {content.length} characters
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end space-x-3">
              <button
                type="button"
                onClick={handleCancel}
                className="px-4 py-2 rounded-md border border-surface-300 text-sm font-medium text-surface-700 hover:bg-surface-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 rounded-md bg-gradient-primary text-white font-semibold text-sm hover:bg-gradient-primary-hover focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting
                  ? isEditMode
                    ? 'Updating...'
                    : 'Publishing...'
                  : isEditMode
                    ? 'Update Post'
                    : 'Publish Post'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default WriteBlog;