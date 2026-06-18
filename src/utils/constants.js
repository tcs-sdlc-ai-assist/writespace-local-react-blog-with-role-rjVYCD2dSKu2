export const STORAGE_KEYS = {
  POSTS: 'writespace_posts',
  USERS: 'writespace_users',
  SESSION: 'writespace_session',
};

export const ADMIN_CREDENTIALS = {
  username: 'admin',
  password: 'admin123',
  displayName: 'Admin',
  role: 'admin',
  createdAt: '2024-06-01T12:00:00.000Z',
};

export const ROLES = {
  ADMIN: 'admin',
  USER: 'user',
};

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  BLOGS: '/blogs',
  BLOG_NEW: '/blogs/new',
  BLOG_READ: '/blogs/:id',
  BLOG_EDIT: '/blogs/:id/edit',
  ADMIN_DASHBOARD: '/admin',
  ADMIN_USERS: '/admin/users',
};

export const ERROR_CODES = {
  FIELDS_REQUIRED: 'FIELDS_REQUIRED',
  USER_EXISTS: 'USER_EXISTS',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  POST_NOT_FOUND: 'POST_NOT_FOUND',
  NOT_AUTHORIZED: 'NOT_AUTHORIZED',
  STORAGE_ERROR: 'STORAGE_ERROR',
};