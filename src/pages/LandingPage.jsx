import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getPosts } from '../utils/postRepository.js';
import { BlogCard } from '../components/BlogCard.jsx';
import { Footer } from '../components/Footer.jsx';
import { ROUTES } from '../utils/constants.js';

/**
 * Public landing page component rendered at '/'.
 * Displays hero section with app name, tagline, and CTA buttons.
 * Shows a features section with three cards.
 * Previews up to 3 most recent blog posts from localStorage.
 * Includes Footer component at the bottom.
 * If user is authenticated, shows a link to '/blogs' instead of register/login CTAs.
 * @returns {React.ReactElement} The landing page element.
 */
export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const allPosts = getPosts();
  const latestPosts = allPosts.slice(0, 3);

  const features = [
    {
      title: 'Create',
      description: 'Write and publish beautiful blog posts with our intuitive editor. Express your ideas effortlessly.',
      emoji: '✍️',
    },
    {
      title: 'Share',
      description: 'Share your stories with the world. Connect with readers who appreciate your unique perspective.',
      emoji: '🌍',
    },
    {
      title: 'Manage',
      description: 'Organize and manage your content with powerful tools. Edit, update, or remove posts anytime.',
      emoji: '⚙️',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="bg-gradient-primary text-white py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-serif tracking-tight mb-6">
            WriteSpace
          </h1>
          <p className="text-lg sm:text-xl text-primary-100 max-w-2xl mx-auto mb-10">
            A modern blogging platform where your ideas find their space. Create, share, and manage your stories with ease.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {isAuthenticated ? (
              <Link
                to={ROUTES.BLOGS}
                className="inline-flex items-center px-8 py-3 rounded-lg bg-white text-primary-700 font-semibold text-lg shadow-card hover:shadow-card-hover hover:bg-primary-50 transition-all duration-200"
              >
                Go to Blogs
              </Link>
            ) : (
              <>
                <Link
                  to={ROUTES.REGISTER}
                  className="inline-flex items-center px-8 py-3 rounded-lg bg-white text-primary-700 font-semibold text-lg shadow-card hover:shadow-card-hover hover:bg-primary-50 transition-all duration-200"
                >
                  Get Started
                </Link>
                <Link
                  to={ROUTES.LOGIN}
                  className="inline-flex items-center px-8 py-3 rounded-lg border-2 border-white text-white font-semibold text-lg hover:bg-white hover:text-primary-700 transition-all duration-200"
                >
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 sm:py-20 bg-surface-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-surface-900 text-center mb-12">
            Everything you need to blog
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="bg-white rounded-card shadow-card hover:shadow-card-hover transition-shadow duration-200 p-6 text-center"
              >
                <span className="text-4xl mb-4 block" role="img" aria-label={feature.title}>
                  {feature.emoji}
                </span>
                <h3 className="text-xl font-bold font-serif text-surface-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-sm text-surface-500 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Posts Section */}
      <section className="py-16 sm:py-20 bg-white flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-bold font-serif text-surface-900 text-center mb-12">
            Latest Posts
          </h2>
          {latestPosts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {latestPosts.map((post) => (
                <BlogCard key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-surface-400 text-lg">
                No posts yet. Be the first to share your story!
              </p>
              {!isAuthenticated && (
                <Link
                  to={ROUTES.REGISTER}
                  className="inline-flex items-center mt-6 px-6 py-2.5 rounded-lg bg-gradient-primary text-white font-semibold hover:bg-gradient-primary-hover transition-all duration-200"
                >
                  Get Started
                </Link>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default LandingPage;