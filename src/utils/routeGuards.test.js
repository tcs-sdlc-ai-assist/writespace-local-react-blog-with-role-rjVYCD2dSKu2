import { describe, it, expect } from 'vitest';
import { requireAuth, requireAdmin, checkOwnership } from './routeGuards.js';
import { ROLES } from './constants.js';

describe('routeGuards', () => {
  const adminSession = {
    userId: 'admin',
    username: 'admin',
    displayName: 'Admin',
    role: ROLES.ADMIN,
    loginAt: '2024-07-01T12:00:00.000Z',
  };

  const userSession = {
    userId: 'user-abc123',
    username: 'testuser',
    displayName: 'Test User',
    role: ROLES.USER,
    loginAt: '2024-07-01T12:00:00.000Z',
  };

  const otherUserSession = {
    userId: 'user-other456',
    username: 'otheruser',
    displayName: 'Other User',
    role: ROLES.USER,
    loginAt: '2024-07-01T12:00:00.000Z',
  };

  describe('requireAuth', () => {
    it('returns true when session is a valid object with a username', () => {
      const result = requireAuth(userSession);

      expect(result).toBe(true);
    });

    it('returns true when session is a valid admin session', () => {
      const result = requireAuth(adminSession);

      expect(result).toBe(true);
    });

    it('returns false when session is null', () => {
      const result = requireAuth(null);

      expect(result).toBe(false);
    });

    it('returns false when session is undefined', () => {
      const result = requireAuth(undefined);

      expect(result).toBe(false);
    });

    it('returns false when session is a string', () => {
      const result = requireAuth('not-an-object');

      expect(result).toBe(false);
    });

    it('returns false when session is an object without a username', () => {
      const result = requireAuth({ userId: 'user-1', role: ROLES.USER });

      expect(result).toBe(false);
    });

    it('returns false when session has an empty string username', () => {
      const result = requireAuth({ userId: 'user-1', username: '', role: ROLES.USER });

      expect(result).toBe(false);
    });
  });

  describe('requireAdmin', () => {
    it('returns true when session has admin role', () => {
      const result = requireAdmin(adminSession);

      expect(result).toBe(true);
    });

    it('returns false when session has user role', () => {
      const result = requireAdmin(userSession);

      expect(result).toBe(false);
    });

    it('returns false when session is null', () => {
      const result = requireAdmin(null);

      expect(result).toBe(false);
    });

    it('returns false when session is undefined', () => {
      const result = requireAdmin(undefined);

      expect(result).toBe(false);
    });

    it('returns false when session has no role', () => {
      const result = requireAdmin({ userId: 'user-1', username: 'someone' });

      expect(result).toBe(false);
    });

    it('returns false when session is a string', () => {
      const result = requireAdmin('admin');

      expect(result).toBe(false);
    });

    it('returns false when session has no username but has admin role', () => {
      const result = requireAdmin({ userId: 'admin', role: ROLES.ADMIN });

      expect(result).toBe(false);
    });
  });

  describe('checkOwnership', () => {
    it('returns true when admin session checks ownership of any resource', () => {
      const result = checkOwnership(adminSession, 'user-abc123');

      expect(result).toBe(true);
    });

    it('returns true when admin session checks ownership of a different user resource', () => {
      const result = checkOwnership(adminSession, 'user-other456');

      expect(result).toBe(true);
    });

    it('returns true when user session matches the authorId (owner)', () => {
      const result = checkOwnership(userSession, 'user-abc123');

      expect(result).toBe(true);
    });

    it('returns false when user session does not match the authorId (non-owner)', () => {
      const result = checkOwnership(userSession, 'user-other456');

      expect(result).toBe(false);
    });

    it('returns false when session is null', () => {
      const result = checkOwnership(null, 'user-abc123');

      expect(result).toBe(false);
    });

    it('returns false when session is undefined', () => {
      const result = checkOwnership(undefined, 'user-abc123');

      expect(result).toBe(false);
    });

    it('returns false when session has no username', () => {
      const result = checkOwnership({ userId: 'user-abc123', role: ROLES.USER }, 'user-abc123');

      expect(result).toBe(false);
    });

    it('returns false when authorId is null and session is a regular user', () => {
      const result = checkOwnership(userSession, null);

      expect(result).toBe(false);
    });

    it('returns true when authorId is null but session is admin', () => {
      const result = checkOwnership(adminSession, null);

      expect(result).toBe(true);
    });

    it('returns false when authorId is undefined and session is a regular user', () => {
      const result = checkOwnership(userSession, undefined);

      expect(result).toBe(false);
    });

    it('returns true when authorId is undefined but session is admin', () => {
      const result = checkOwnership(adminSession, undefined);

      expect(result).toBe(true);
    });

    it('returns false when other user session checks ownership of a resource they do not own', () => {
      const result = checkOwnership(otherUserSession, 'user-abc123');

      expect(result).toBe(false);
    });
  });
});