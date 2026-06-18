# Changelog

All notable changes to the WriteSpace project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.0.0] - 2024-07-01

### Added

- **Public Landing Page** — Hero section with app branding, tagline, and call-to-action buttons. Features section highlighting Create, Share, and Manage capabilities. Latest posts preview showing up to 3 recent blog posts. Footer with navigation links and copyright.
- **Authentication** — Login page with username and password fields, inline validation errors, and API error display. Registration page with Display Name, Username, Password, and Confirm Password fields. Session persistence via localStorage. Automatic redirect for already-authenticated users based on role.
- **Role-Based Access Control** — Admin and User roles with distinct permissions. ProtectedRoute component for authenticated-only routes. AdminRoute component for admin-only routes. Route guards redirect unauthenticated users to login and non-admin users to the blogs page.
- **Blog CRUD with Ownership** — Create new blog posts with title and content fields, character counter, and inline validation. Read full blog posts with author avatar, display name, and formatted date. Edit existing posts with pre-filled form (owner or admin only). Delete posts with confirmation dialog (owner or admin only). Blog listing page with responsive grid layout (1-col mobile, 2-col tablet, 3-col desktop). BlogCard component with truncated title, excerpt, author info, and conditional edit icon. Empty state with call-to-action when no posts exist.
- **Admin Dashboard** — Platform overview with stat cards for Total Posts, Total Users, Total Admins, and Regular Users. Quick action buttons for Write New Post and Manage Users. Recent posts section showing latest 5 posts with edit and delete controls. Delete confirmation dialog with error handling.
- **User Management** — Admin-only interface to view all users in a responsive table (desktop) and card layout (mobile). Create User form with Display Name, Username, Password, and Role dropdown. Delete user functionality with confirmation dialog. Protection against deleting the hard-coded admin account and the currently logged-in user.
- **Avatar System** — Role-based avatar component with emoji indicators. Admin users display a crown emoji (👑) with gold/amber background. Regular users display a person emoji (👤) with blue background.
- **localStorage Persistence** — All data persisted in localStorage with no backend required. Abstraction layer with graceful error handling for JSON parse/stringify operations. Separate storage keys for posts, users, and session data. Hard-coded admin account (username: `admin`, password: `admin123`) available on first launch.
- **Responsive Tailwind UI** — Mobile-first layout with Tailwind CSS utility classes. Custom color palette with primary, accent, admin, user, and surface color scales. Custom font families (Inter, Merriweather, Fira Code). Gradient backgrounds for primary actions. Card-style shadows and rounded corners. Responsive navigation bar with hamburger menu on mobile and full nav on desktop. User chip with avatar, display name, and role badge.
- **Vercel Deployment** — Configuration file with rewrite rules to support client-side routing. Compatible with automatic Vite detection on Vercel.
- **Testing** — Unit tests for localStorage utilities, post repository, user repository, session manager, route guards, and form validation using Vitest and Testing Library. localStorage mock in test setup with automatic cleanup between tests.
- **Navigation** — Authenticated navbar with WriteSpace branding, navigation links (Blogs, Write, Admin, Users), user chip, and logout button. Active link highlighting based on current route. Mobile-responsive hamburger menu.
- **404 Page** — Friendly not-found page with role-aware redirect link (guests to home, authenticated users to blogs).
- **Date Formatting** — Utility function to convert ISO date strings to human-readable `MMM DD, YYYY` format with error handling for invalid dates.
- **Form Validation** — Pure validation functions for login, registration, and blog post forms with field-keyed error messages.