import { describe, it, expect, beforeEach, vi } from 'vitest';
import { login, logout, getSession, isAuthenticated, isAdmin } from './sessionManager.js';
import { STORAGE_KEYS, ADMIN_CREDENTIALS, ERROR_CODES, ROLES } from './constants.js';

describe('sessionManager', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('login', () => {
    it('successfully logs in with hard-coded admin credentials', () => {
      const result = login(ADMIN_CREDENTIALS.username, ADMIN_CREDENTIALS.password);

      expect(result.success).toBe(true);
      expect(result.session).toBeDefined();
      expect(result.session.userId).toBe('admin');
      expect(result.session.username).toBe(ADMIN_CREDENTIALS.username);
      expect(result.session.displayName).toBe(ADMIN_CREDENTIALS.displayName);
      expect(result.session.role).toBe(ROLES.ADMIN);
      expect(result.session.loginAt).toBeDefined();
    });

    it('persists admin session to localStorage on successful login', () => {
      login(ADMIN_CREDENTIALS.username, ADMIN_CREDENTIALS.password);

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION));

      expect(stored).not.toBeNull();
      expect(stored.username).toBe(ADMIN_CREDENTIALS.username);
      expect(stored.role).toBe(ROLES.ADMIN);
    });

    it('successfully logs in with a localStorage user', () => {
      const testUser = {
        id: 'user-abc123',
        username: 'testuser',
        displayName: 'Test User',
        password: 'password123',
        role: ROLES.USER,
        createdAt: '2024-07-01T12:00:00.000Z',
      };

      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([testUser]));

      const result = login('testuser', 'password123');

      expect(result.success).toBe(true);
      expect(result.session).toBeDefined();
      expect(result.session.userId).toBe('user-abc123');
      expect(result.session.username).toBe('testuser');
      expect(result.session.displayName).toBe('Test User');
      expect(result.session.role).toBe(ROLES.USER);
      expect(result.session.loginAt).toBeDefined();
    });

    it('persists user session to localStorage on successful login', () => {
      const testUser = {
        id: 'user-xyz789',
        username: 'jane',
        displayName: 'Jane Doe',
        password: 'secret456',
        role: ROLES.USER,
        createdAt: '2024-07-01T12:00:00.000Z',
      };

      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([testUser]));

      login('jane', 'secret456');

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.SESSION));

      expect(stored).not.toBeNull();
      expect(stored.username).toBe('jane');
      expect(stored.role).toBe(ROLES.USER);
    });

    it('trims and lowercases the username before checking', () => {
      const result = login('  Admin  ', ADMIN_CREDENTIALS.password);

      expect(result.success).toBe(true);
      expect(result.session.username).toBe(ADMIN_CREDENTIALS.username);
    });

    it('returns INVALID_CREDENTIALS error for wrong password with admin username', () => {
      const result = login(ADMIN_CREDENTIALS.username, 'wrongpassword');

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.INVALID_CREDENTIALS);
    });

    it('returns INVALID_CREDENTIALS error for non-existent username', () => {
      const result = login('nonexistent', 'somepassword');

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.INVALID_CREDENTIALS);
    });

    it('returns INVALID_CREDENTIALS error for wrong password with localStorage user', () => {
      const testUser = {
        id: 'user-abc123',
        username: 'testuser',
        displayName: 'Test User',
        password: 'correctpassword',
        role: ROLES.USER,
        createdAt: '2024-07-01T12:00:00.000Z',
      };

      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([testUser]));

      const result = login('testuser', 'wrongpassword');

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.INVALID_CREDENTIALS);
    });

    it('returns FIELDS_REQUIRED error when username is empty', () => {
      const result = login('', 'password123');

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when password is empty', () => {
      const result = login('admin', '');

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when both fields are empty', () => {
      const result = login('', '');

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when username is null', () => {
      const result = login(null, 'password123');

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when password is null', () => {
      const result = login('admin', null);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when username is only whitespace', () => {
      const result = login('   ', 'password123');

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns STORAGE_ERROR when localStorage.setItem throws during admin login', () => {
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = vi.fn(() => {
        throw new Error('QuotaExceededError');
      });

      const result = login(ADMIN_CREDENTIALS.username, ADMIN_CREDENTIALS.password);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.STORAGE_ERROR);

      localStorage.setItem = originalSetItem;
    });

    it('checks hard-coded admin credentials before localStorage users', () => {
      const fakeAdmin = {
        id: 'user-fake',
        username: 'admin',
        displayName: 'Fake Admin',
        password: 'differentpassword',
        role: ROLES.USER,
        createdAt: '2024-07-01T12:00:00.000Z',
      };

      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([fakeAdmin]));

      const result = login(ADMIN_CREDENTIALS.username, ADMIN_CREDENTIALS.password);

      expect(result.success).toBe(true);
      expect(result.session.userId).toBe('admin');
      expect(result.session.displayName).toBe(ADMIN_CREDENTIALS.displayName);
      expect(result.session.role).toBe(ROLES.ADMIN);
    });
  });

  describe('logout', () => {
    it('removes the session from localStorage', () => {
      login(ADMIN_CREDENTIALS.username, ADMIN_CREDENTIALS.password);

      expect(localStorage.getItem(STORAGE_KEYS.SESSION)).not.toBeNull();

      logout();

      expect(localStorage.getItem(STORAGE_KEYS.SESSION)).toBeNull();
    });

    it('does not throw when no session exists', () => {
      expect(() => logout()).not.toThrow();
    });
  });

  describe('getSession', () => {
    it('returns the session object when a session exists', () => {
      login(ADMIN_CREDENTIALS.username, ADMIN_CREDENTIALS.password);

      const session = getSession();

      expect(session).not.toBeNull();
      expect(session.username).toBe(ADMIN_CREDENTIALS.username);
      expect(session.role).toBe(ROLES.ADMIN);
    });

    it('returns null when no session exists', () => {
      const session = getSession();

      expect(session).toBeNull();
    });

    it('returns null after logout', () => {
      login(ADMIN_CREDENTIALS.username, ADMIN_CREDENTIALS.password);
      logout();

      const session = getSession();

      expect(session).toBeNull();
    });

    it('returns the correct session for a regular user', () => {
      const testUser = {
        id: 'user-session-test',
        username: 'sessionuser',
        displayName: 'Session User',
        password: 'pass123456',
        role: ROLES.USER,
        createdAt: '2024-07-01T12:00:00.000Z',
      };

      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([testUser]));

      login('sessionuser', 'pass123456');

      const session = getSession();

      expect(session).not.toBeNull();
      expect(session.username).toBe('sessionuser');
      expect(session.displayName).toBe('Session User');
      expect(session.role).toBe(ROLES.USER);
    });
  });

  describe('isAuthenticated', () => {
    it('returns true when a valid session exists', () => {
      login(ADMIN_CREDENTIALS.username, ADMIN_CREDENTIALS.password);

      expect(isAuthenticated()).toBe(true);
    });

    it('returns false when no session exists', () => {
      expect(isAuthenticated()).toBe(false);
    });

    it('returns false after logout', () => {
      login(ADMIN_CREDENTIALS.username, ADMIN_CREDENTIALS.password);
      logout();

      expect(isAuthenticated()).toBe(false);
    });

    it('returns true for a regular user session', () => {
      const testUser = {
        id: 'user-auth-test',
        username: 'authuser',
        displayName: 'Auth User',
        password: 'authpass123',
        role: ROLES.USER,
        createdAt: '2024-07-01T12:00:00.000Z',
      };

      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([testUser]));

      login('authuser', 'authpass123');

      expect(isAuthenticated()).toBe(true);
    });

    it('returns false when session data is invalid', () => {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify('not-an-object'));

      expect(isAuthenticated()).toBe(false);
    });

    it('returns false when session object has no username', () => {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify({ role: ROLES.USER }));

      expect(isAuthenticated()).toBe(false);
    });
  });

  describe('isAdmin', () => {
    it('returns true when the session has admin role', () => {
      login(ADMIN_CREDENTIALS.username, ADMIN_CREDENTIALS.password);

      expect(isAdmin()).toBe(true);
    });

    it('returns false when the session has user role', () => {
      const testUser = {
        id: 'user-admin-test',
        username: 'regularuser',
        displayName: 'Regular User',
        password: 'userpass123',
        role: ROLES.USER,
        createdAt: '2024-07-01T12:00:00.000Z',
      };

      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([testUser]));

      login('regularuser', 'userpass123');

      expect(isAdmin()).toBe(false);
    });

    it('returns false when no session exists', () => {
      expect(isAdmin()).toBe(false);
    });

    it('returns false after logout', () => {
      login(ADMIN_CREDENTIALS.username, ADMIN_CREDENTIALS.password);
      logout();

      expect(isAdmin()).toBe(false);
    });

    it('returns false when session data is not an object', () => {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify('string-value'));

      expect(isAdmin()).toBe(false);
    });

    it('returns false when session object has no role', () => {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify({ username: 'someone' }));

      expect(isAdmin()).toBe(false);
    });
  });
});