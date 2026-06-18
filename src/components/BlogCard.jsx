import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useAuth } from '../context/AuthContext.jsx';
import { Avatar } from './Avatar.jsx';
import { formatDate } from '../utils/dateUtils.js';
import { ROLES } from '../utils/constants.js';

/**
 * Truncates a string to the specified max length, appending '...' if truncated.
 * @param {string} text - The text to truncate.
 * @param {number} maxLength - The maximum character length.
 * @returns {string} The truncated string.
 */
function truncateText(text, maxLength) {
  if (!text) {
    return '';
  }
  if (text.length <= maxLength) {
    return text;
  }
  return text.substring(0, maxLength) + '...';
}

/**
 * BlogCard component that renders a blog post preview card.
 * Displays post title (truncated), excerpt (first 150 chars of content),
 * author avatar, author display name, formatted date, and conditional edit icon.
 * Edit icon is visible if the current user is an admin or the post owner.
 * Clicking the card navigates to '/blogs/:id'.
 * @param {Object} props
 * @param {Object} props.post - The blog post object.
 * @param {string} props.post.id - The post ID.
 * @param {string} props.post.title - The post title.
 * @param {string} props.post.content - The post content.
 * @param {string} props.post.authorUsername - The author's username.
 * @param {string} props.post.authorDisplayName - The author's display name.
 * @param {string} props.post.authorRole - The author's role.
 * @param {string} props.post.createdAt - The post creation date (ISO string).
 * @returns {React.ReactElement} A styled blog post card element.
 */
export function BlogCard({ post }) {
  const navigate = useNavigate();
  const { session, isAdmin } = useAuth();

  const isOwner =
    session !== null &&
    typeof session === 'object' &&
    session.username === post.authorUsername;

  const canEdit = isAdmin || isOwner;

  const handleCardClick = () => {
    navigate(`/blogs/${post.id}`);
  };

  const handleEditClick = (e) => {
    e.stopPropagation();
    navigate(`/blogs/${post.id}/edit`);
  };

  const excerpt = truncateText(post.content, 150);
  const truncatedTitle = truncateText(post.title, 80);

  return (
    <div
      onClick={handleCardClick}
      className="bg-white rounded-card shadow-card hover:shadow-card-hover transition-shadow duration-200 cursor-pointer overflow-hidden flex flex-col"
      role="article"
    >
      <div className="p-5 flex flex-col flex-1">
        {/* Title + Edit Icon */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <h2 className="text-lg font-bold font-serif text-surface-900 leading-snug">
            {truncatedTitle}
          </h2>
          {canEdit && (
            <button
              onClick={handleEditClick}
              className="flex-shrink-0 p-1 rounded text-surface-400 hover:text-primary-600 hover:bg-primary-50 transition-colors"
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
          )}
        </div>

        {/* Excerpt */}
        <p className="text-sm text-surface-500 leading-relaxed mb-4 flex-1">
          {excerpt}
        </p>

        {/* Author + Date */}
        <div className="flex items-center justify-between pt-3 border-t border-surface-100">
          <div className="flex items-center space-x-2">
            <Avatar role={post.authorRole || ROLES.USER} />
            <span className="text-sm font-medium text-surface-700">
              {post.authorDisplayName}
            </span>
          </div>
          <span className="text-xs text-surface-400">
            {formatDate(post.createdAt)}
          </span>
        </div>
      </div>
    </div>
  );
}

BlogCard.propTypes = {
  post: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    content: PropTypes.string.isRequired,
    authorUsername: PropTypes.string.isRequired,
    authorDisplayName: PropTypes.string.isRequired,
    authorRole: PropTypes.string,
    createdAt: PropTypes.string.isRequired,
  }).isRequired,
};

export default BlogCard;