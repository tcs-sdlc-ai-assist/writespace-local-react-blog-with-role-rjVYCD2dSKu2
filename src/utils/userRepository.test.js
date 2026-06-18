import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getUsers,
  createUser,
  deleteUser,
  getUserByUsername,
  getUserById,
} from './userRepository.js';
import { STORAGE_KEYS, ADMIN_CREDENTIALS, ERROR_CODES, ROLES } from './constants.js';

describe('userRepository', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('getUsers', () => {
    it('returns an empty array when no users are stored', () => {
      const users = getUsers();

      expect(users).toEqual([]);
    });

    it('returns stored users from localStorage', () => {
      const storedUsers = [
        {
          id: 'user-1',
          username: 'alice',
          displayName: 'Alice',
          password: 'pass123',
          role: ROLES.USER,
          createdAt: '2024-07-01T12:00:00.000Z',
        },
        {
          id: 'user-2',
          username: 'bob',
          displayName: 'Bob',
          password: 'pass456',
          role: ROLES.USER,
          createdAt: '2024-07-02T12:00:00.000Z',
        },
      ];

      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(storedUsers));

      const users = getUsers();

      expect(users).toEqual(storedUsers);
      expect(users).toHaveLength(2);
    });

    it('returns an empty array when localStorage contains invalid JSON', () => {
      localStorage.setItem(STORAGE_KEYS.USERS, '{not valid json');

      const users = getUsers();

      expect(users).toEqual([]);
    });
  });

  describe('getUserByUsername', () => {
    it('returns the hard-coded admin when username matches admin credentials', () => {
      const user = getUserByUsername(ADMIN_CREDENTIALS.username);

      expect(user).not.toBeNull();
      expect(user.id).toBe('admin');
      expect(user.username).toBe(ADMIN_CREDENTIALS.username);
      expect(user.displayName).toBe(ADMIN_CREDENTIALS.displayName);
      expect(user.password).toBe(ADMIN_CREDENTIALS.password);
      expect(user.role).toBe(ADMIN_CREDENTIALS.role);
    });

    it('returns a localStorage user when username matches', () => {
      const testUser = {
        id: 'user-abc',
        username: 'testuser',
        displayName: 'Test User',
        password: 'password123',
        role: ROLES.USER,
        createdAt: '2024-07-01T12:00:00.000Z',
      };

      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([testUser]));

      const user = getUserByUsername('testuser');

      expect(user).not.toBeNull();
      expect(user.id).toBe('user-abc');
      expect(user.username).toBe('testuser');
      expect(user.displayName).toBe('Test User');
    });

    it('returns null when username does not exist', () => {
      const user = getUserByUsername('nonexistent');

      expect(user).toBeNull();
    });

    it('returns null when username is null', () => {
      const user = getUserByUsername(null);

      expect(user).toBeNull();
    });

    it('returns null when username is undefined', () => {
      const user = getUserByUsername(undefined);

      expect(user).toBeNull();
    });

    it('returns null when username is an empty string', () => {
      const user = getUserByUsername('');

      expect(user).toBeNull();
    });
  });

  describe('getUserById', () => {
    it('returns the hard-coded admin when userId is "admin"', () => {
      const user = getUserById('admin');

      expect(user).not.toBeNull();
      expect(user.id).toBe('admin');
      expect(user.username).toBe(ADMIN_CREDENTIALS.username);
      expect(user.displayName).toBe(ADMIN_CREDENTIALS.displayName);
      expect(user.role).toBe(ADMIN_CREDENTIALS.role);
    });

    it('returns a localStorage user when userId matches', () => {
      const testUser = {
        id: 'user-xyz',
        username: 'jane',
        displayName: 'Jane Doe',
        password: 'janepass',
        role: ROLES.USER,
        createdAt: '2024-07-01T12:00:00.000Z',
      };

      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify([testUser]));

      const user = getUserById('user-xyz');

      expect(user).not.toBeNull();
      expect(user.id).toBe('user-xyz');
      expect(user.username).toBe('jane');
    });

    it('returns null when userId does not exist', () => {
      const user = getUserById('nonexistent-id');

      expect(user).toBeNull();
    });

    it('returns null when userId is null', () => {
      const user = getUserById(null);

      expect(user).toBeNull();
    });

    it('returns null when userId is undefined', () => {
      const user = getUserById(undefined);

      expect(user).toBeNull();
    });

    it('returns null when userId is an empty string', () => {
      const user = getUserById('');

      expect(user).toBeNull();
    });
  });

  describe('createUser', () => {
    it('successfully creates a new user with valid data', () => {
      const result = createUser({
        displayName: 'New User',
        username: 'newuser',
        password: 'password123',
      });

      expect(result.success).toBe(true);
      expect(result.user).toBeDefined();
      expect(result.user.username).toBe('newuser');
      expect(result.user.displayName).toBe('New User');
      expect(result.user.password).toBe('password123');
      expect(result.user.role).toBe(ROLES.USER);
      expect(result.user.id).toBeDefined();
      expect(result.user.createdAt).toBeDefined();
    });

    it('persists the created user to localStorage', () => {
      createUser({
        displayName: 'Persisted User',
        username: 'persisteduser',
        password: 'pass123',
      });

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS));

      expect(stored).toHaveLength(1);
      expect(stored[0].username).toBe('persisteduser');
    });

    it('trims and lowercases the username', () => {
      const result = createUser({
        displayName: 'Trimmed User',
        username: '  MyUser  ',
        password: 'password123',
      });

      expect(result.success).toBe(true);
      expect(result.user.username).toBe('myuser');
    });

    it('trims the display name', () => {
      const result = createUser({
        displayName: '  Trimmed Name  ',
        username: 'trimuser',
        password: 'password123',
      });

      expect(result.success).toBe(true);
      expect(result.user.displayName).toBe('Trimmed Name');
    });

    it('returns USER_EXISTS error when username matches hard-coded admin', () => {
      const result = createUser({
        displayName: 'Fake Admin',
        username: ADMIN_CREDENTIALS.username,
        password: 'somepassword',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.USER_EXISTS);
    });

    it('returns USER_EXISTS error when username already exists in localStorage', () => {
      createUser({
        displayName: 'First User',
        username: 'duplicate',
        password: 'password123',
      });

      const result = createUser({
        displayName: 'Second User',
        username: 'duplicate',
        password: 'password456',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.USER_EXISTS);
    });

    it('returns USER_EXISTS error when username matches existing user with different casing', () => {
      createUser({
        displayName: 'First User',
        username: 'testuser',
        password: 'password123',
      });

      const result = createUser({
        displayName: 'Second User',
        username: 'TestUser',
        password: 'password456',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.USER_EXISTS);
    });

    it('returns FIELDS_REQUIRED error when displayName is missing', () => {
      const result = createUser({
        username: 'someuser',
        password: 'password123',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when username is missing', () => {
      const result = createUser({
        displayName: 'Some User',
        password: 'password123',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when password is missing', () => {
      const result = createUser({
        displayName: 'Some User',
        username: 'someuser',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when all fields are missing', () => {
      const result = createUser({});

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when userData is null', () => {
      const result = createUser(null);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when userData is undefined', () => {
      const result = createUser(undefined);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when displayName is empty string', () => {
      const result = createUser({
        displayName: '',
        username: 'someuser',
        password: 'password123',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when username is only whitespace', () => {
      const result = createUser({
        displayName: 'Some User',
        username: '   ',
        password: 'password123',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when displayName is only whitespace', () => {
      const result = createUser({
        displayName: '   ',
        username: 'someuser',
        password: 'password123',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('can create multiple users with different usernames', () => {
      const result1 = createUser({
        displayName: 'User One',
        username: 'userone',
        password: 'password123',
      });

      const result2 = createUser({
        displayName: 'User Two',
        username: 'usertwo',
        password: 'password456',
      });

      expect(result1.success).toBe(true);
      expect(result2.success).toBe(true);

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS));

      expect(stored).toHaveLength(2);
    });

    it('assigns the default user role to new users', () => {
      const result = createUser({
        displayName: 'Default Role User',
        username: 'defaultrole',
        password: 'password123',
      });

      expect(result.success).toBe(true);
      expect(result.user.role).toBe(ROLES.USER);
    });

    it('generates a unique id starting with "user-"', () => {
      const result = createUser({
        displayName: 'ID Test User',
        username: 'idtestuser',
        password: 'password123',
      });

      expect(result.success).toBe(true);
      expect(result.user.id).toMatch(/^user-/);
    });

    it('returns STORAGE_ERROR when localStorage.setItem throws', () => {
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = vi.fn(() => {
        throw new Error('QuotaExceededError');
      });

      const result = createUser({
        displayName: 'Storage Error User',
        username: 'storageerror',
        password: 'password123',
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.STORAGE_ERROR);

      localStorage.setItem = originalSetItem;
    });
  });

  describe('deleteUser', () => {
    it('successfully deletes an existing user', () => {
      const createResult = createUser({
        displayName: 'Delete Me',
        username: 'deleteme',
        password: 'password123',
      });

      const userId = createResult.user.id;

      const result = deleteUser(userId);

      expect(result.success).toBe(true);

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS));

      expect(stored).toHaveLength(0);
    });

    it('removes the correct user when multiple users exist', () => {
      createUser({
        displayName: 'User One',
        username: 'userone',
        password: 'password123',
      });

      const createResult2 = createUser({
        displayName: 'User Two',
        username: 'usertwo',
        password: 'password456',
      });

      createUser({
        displayName: 'User Three',
        username: 'userthree',
        password: 'password789',
      });

      const result = deleteUser(createResult2.user.id);

      expect(result.success).toBe(true);

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS));

      expect(stored).toHaveLength(2);
      expect(stored.find((u) => u.username === 'usertwo')).toBeUndefined();
      expect(stored.find((u) => u.username === 'userone')).toBeDefined();
      expect(stored.find((u) => u.username === 'userthree')).toBeDefined();
    });

    it('returns NOT_AUTHORIZED error when trying to delete hard-coded admin', () => {
      const result = deleteUser('admin');

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.NOT_AUTHORIZED);
    });

    it('returns NOT_AUTHORIZED error when userId does not exist in localStorage', () => {
      const result = deleteUser('nonexistent-id');

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.NOT_AUTHORIZED);
    });

    it('returns FIELDS_REQUIRED error when userId is null', () => {
      const result = deleteUser(null);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when userId is undefined', () => {
      const result = deleteUser(undefined);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when userId is an empty string', () => {
      const result = deleteUser('');

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns STORAGE_ERROR when localStorage.setItem throws during delete', () => {
      const createResult = createUser({
        displayName: 'Storage Fail',
        username: 'storagefail',
        password: 'password123',
      });

      const userId = createResult.user.id;

      const originalSetItem = localStorage.setItem;
      localStorage.setItem = vi.fn(() => {
        throw new Error('QuotaExceededError');
      });

      const result = deleteUser(userId);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.STORAGE_ERROR);

      localStorage.setItem = originalSetItem;
    });
  });

  describe('integration: createUser then getUserByUsername', () => {
    it('can retrieve a created user by username', () => {
      createUser({
        displayName: 'Integration User',
        username: 'integrationuser',
        password: 'password123',
      });

      const user = getUserByUsername('integrationuser');

      expect(user).not.toBeNull();
      expect(user.displayName).toBe('Integration User');
      expect(user.username).toBe('integrationuser');
      expect(user.role).toBe(ROLES.USER);
    });

    it('returns null for a deleted user by username', () => {
      const createResult = createUser({
        displayName: 'Deleted User',
        username: 'deleteduser',
        password: 'password123',
      });

      deleteUser(createResult.user.id);

      const user = getUserByUsername('deleteduser');

      expect(user).toBeNull();
    });
  });

  describe('integration: createUser then getUserById', () => {
    it('can retrieve a created user by id', () => {
      const createResult = createUser({
        displayName: 'ID Lookup User',
        username: 'idlookup',
        password: 'password123',
      });

      const user = getUserById(createResult.user.id);

      expect(user).not.toBeNull();
      expect(user.displayName).toBe('ID Lookup User');
      expect(user.username).toBe('idlookup');
    });

    it('returns null for a deleted user by id', () => {
      const createResult = createUser({
        displayName: 'To Be Deleted',
        username: 'tobedeleted',
        password: 'password123',
      });

      const userId = createResult.user.id;

      deleteUser(userId);

      const user = getUserById(userId);

      expect(user).toBeNull();
    });
  });
});