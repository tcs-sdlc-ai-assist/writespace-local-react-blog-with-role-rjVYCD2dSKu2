# WriteSpace

A modern blogging platform built with React and Vite where your ideas find their space. Create, share, and manage your stories with ease.

## Tech Stack

- **React 18** — UI library
- **Vite 5** — Build tool and dev server
- **Tailwind CSS 3** — Utility-first CSS framework
- **React Router v6** — Client-side routing
- **Vitest** — Unit testing framework
- **Testing Library** — React component testing utilities

## Features

- **Authentication** — Login and registration with session persistence via localStorage
- **Role-Based Access Control** — Admin and User roles with route guards
- **Blog Management** — Create, read, update, and delete blog posts
- **Admin Dashboard** — Platform overview with stats, recent posts, and quick actions
- **User Management** — Admin-only interface to create and delete users
- **Responsive Design** — Mobile-first layout with Tailwind CSS utility classes
- **Landing Page** — Public page with hero section, features, and latest posts preview
- **Client-Side Storage** — All data persisted in localStorage (no backend required)

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm (included with Node.js)

## Getting Started

### Install Dependencies

```bash
npm install
```

### Start Development Server

```bash
npm run dev
```

The app will open at [http://localhost:5173](http://localhost:5173).

### Build for Production

```bash
npm run build
```

The production build will be output to the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

### Run Tests

```bash
npm test
```

## Folder Structure

```
writespace-blog/
├── index.html                  # HTML entry point
├── package.json                # Dependencies and scripts
├── vite.config.js              # Vite configuration
├── vitest.config.js            # Vitest configuration
├── tailwind.config.js          # Tailwind CSS configuration
├── postcss.config.js           # PostCSS configuration
├── vercel.json                 # Vercel deployment configuration
├── src/
│   ├── main.jsx                # React entry point
│   ├── App.jsx                 # Root component with routing
│   ├── index.css               # Tailwind CSS imports
│   ├── components/
│   │   ├── AdminRoute.jsx      # Admin-only route guard
│   │   ├── Avatar.jsx          # Role-based avatar component
│   │   ├── BlogCard.jsx        # Blog post preview card
│   │   ├── Footer.jsx          # Landing page footer
│   │   ├── Navbar.jsx          # Navigation bar (authenticated)
│   │   └── ProtectedRoute.jsx  # Authenticated route guard
│   ├── context/
│   │   └── AuthContext.jsx     # Authentication context provider
│   ├── pages/
│   │   ├── AdminDashboard.jsx  # Admin dashboard page
│   │   ├── BlogList.jsx        # Blog listing page
│   │   ├── LandingPage.jsx     # Public landing page
│   │   ├── LoginPage.jsx       # Login page
│   │   ├── NotFound.jsx        # 404 page
│   │   ├── ReadBlog.jsx        # Single blog post page
│   │   ├── RegisterPage.jsx    # Registration page
│   │   ├── UserManagement.jsx  # Admin user management page
│   │   └── WriteBlog.jsx       # Create/edit blog post page
│   ├── utils/
│   │   ├── constants.js        # App constants (routes, roles, keys)
│   │   ├── dateUtils.js        # Date formatting utilities
│   │   ├── localStorageUtils.js# localStorage abstraction layer
│   │   ├── postRepository.js   # Blog post CRUD operations
│   │   ├── routeGuards.js      # Route guard logic utilities
│   │   ├── sessionManager.js   # Session management utility
│   │   ├── userRepository.js   # User CRUD operations
│   │   └── validation.js       # Form validation utilities
│   └── test/
│       └── setup.js            # Test setup (localStorage mock)
```

## Default Admin Credentials

The app includes a hard-coded admin account for initial access:

- **Username:** `admin`
- **Password:** `admin123`

## Usage Guide

### As a Guest

1. Visit the landing page to see the hero section, features, and latest posts.
2. Click **Get Started** to register a new account or **Login** to sign in.

### As a User

1. Log in with your credentials.
2. Browse all posts on the **Blogs** page.
3. Click **New Post** or **Write** in the navbar to create a blog post.
4. Click any blog card to read the full post.
5. Edit or delete your own posts from the post detail page.

### As an Admin

1. Log in with admin credentials.
2. Access the **Admin Dashboard** for platform statistics and quick actions.
3. Navigate to **Users** to create new users or delete existing ones.
4. Edit or delete any post across the platform.

## Deployment

### Vercel

This project is configured for deployment on [Vercel](https://vercel.com/). The `vercel.json` file includes a rewrite rule to support client-side routing:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

To deploy:

1. Push your repository to GitHub, GitLab, or Bitbucket.
2. Import the project in the Vercel dashboard.
3. Vercel will auto-detect Vite and configure the build settings.
4. The app will be deployed and accessible at your Vercel URL.

### Other Platforms

Run `npm run build` and serve the contents of the `dist/` directory with any static file server. Ensure all routes are redirected to `index.html` for client-side routing to work.

## License

Private