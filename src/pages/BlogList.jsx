import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getPosts } from '../utils/postRepository.js';
import { BlogCard } from '../components/BlogCard.jsx';
import { ROUTES } from '../utils/constants.js';

/**
 * Authenticated blog list page component rendered at '/blogs'.
 * Displays all posts in a responsive grid (1-col mobile, 2-col tablet, 3-col desktop)
 * using BlogCard components. Admin sees edit icon on all cards; user sees edit icon
 * only on own posts. Empty state with 'Write your first post' CTA if no posts.
 * 'New Post' button in header. Uses postRepository.getPosts() and AuthContext for session.
 * @returns {React.ReactElement} The blog list page element.
 */
export function BlogList() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const posts = getPosts();

  const handleNewPost = () => {
    navigate(ROUTES.BLOG_NEW);
  };

  return (
    <div className="min-h-screen bg-surface-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-surface-900">
            All Posts
          </h1>
          {isAuthenticated && (
            <button
              onClick={handleNewPost}
              className="inline-flex items-center px-4 py-2 rounded-md bg-gradient-primary text-white font-semibold text-sm hover:bg-gradient-primary-hover focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-all duration-200"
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
              New Post
            </button>
          )}
        </div>

        {/* Posts Grid or Empty State */}
        {posts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <BlogCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <span className="text-5xl mb-4 block" role="img" aria-label="No posts">
              ✍️
            </span>
            <h2 className="text-xl font-bold font-serif text-surface-900 mb-2">
              No posts yet
            </h2>
            <p className="text-surface-400 text-base mb-6">
              Be the first to share your story with the world.
            </p>
            {isAuthenticated && (
              <button
                onClick={handleNewPost}
                className="inline-flex items-center px-6 py-2.5 rounded-lg bg-gradient-primary text-white font-semibold hover:bg-gradient-primary-hover transition-all duration-200"
              >
                Write your first post
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default BlogList;