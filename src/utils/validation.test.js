import { describe, it, expect } from 'vitest';
import { validateLoginForm, validateRegistrationForm, validatePostForm } from './validation.js';

describe('validation', () => {
  describe('validateLoginForm', () => {
    it('returns an empty object when both username and password are valid', () => {
      const errors = validateLoginForm('testuser', 'password123');

      expect(errors).toEqual({});
    });

    it('returns username error when username is empty string', () => {
      const errors = validateLoginForm('', 'password123');

      expect(errors.username).toBe('Username is required.');
      expect(errors.password).toBeUndefined();
    });

    it('returns password error when password is empty string', () => {
      const errors = validateLoginForm('testuser', '');

      expect(errors.password).toBe('Password is required.');
      expect(errors.username).toBeUndefined();
    });

    it('returns both errors when both fields are empty', () => {
      const errors = validateLoginForm('', '');

      expect(errors.username).toBe('Username is required.');
      expect(errors.password).toBe('Password is required.');
    });

    it('returns username error when username is null', () => {
      const errors = validateLoginForm(null, 'password123');

      expect(errors.username).toBe('Username is required.');
    });

    it('returns password error when password is null', () => {
      const errors = validateLoginForm('testuser', null);

      expect(errors.password).toBe('Password is required.');
    });

    it('returns username error when username is undefined', () => {
      const errors = validateLoginForm(undefined, 'password123');

      expect(errors.username).toBe('Username is required.');
    });

    it('returns password error when password is undefined', () => {
      const errors = validateLoginForm('testuser', undefined);

      expect(errors.password).toBe('Password is required.');
    });

    it('returns both errors when both fields are null', () => {
      const errors = validateLoginForm(null, null);

      expect(errors.username).toBe('Username is required.');
      expect(errors.password).toBe('Password is required.');
    });

    it('returns both errors when both fields are undefined', () => {
      const errors = validateLoginForm(undefined, undefined);

      expect(errors.username).toBe('Username is required.');
      expect(errors.password).toBe('Password is required.');
    });

    it('returns username error when username is only whitespace', () => {
      const errors = validateLoginForm('   ', 'password123');

      expect(errors.username).toBe('Username is required.');
    });

    it('returns password error when password is only whitespace', () => {
      const errors = validateLoginForm('testuser', '   ');

      expect(errors.password).toBe('Password is required.');
    });

    it('returns both errors when both fields are only whitespace', () => {
      const errors = validateLoginForm('   ', '   ');

      expect(errors.username).toBe('Username is required.');
      expect(errors.password).toBe('Password is required.');
    });

    it('returns an empty object when fields have leading/trailing spaces but are non-empty', () => {
      const errors = validateLoginForm('  testuser  ', '  password123  ');

      expect(errors).toEqual({});
    });
  });

  describe('validateRegistrationForm', () => {
    it('returns an empty object when all fields are valid', () => {
      const errors = validateRegistrationForm('Test User', 'testuser', 'password123', 'password123');

      expect(errors).toEqual({});
    });

    it('returns displayName error when displayName is empty', () => {
      const errors = validateRegistrationForm('', 'testuser', 'password123', 'password123');

      expect(errors.displayName).toBe('Display name is required.');
    });

    it('returns displayName error when displayName is null', () => {
      const errors = validateRegistrationForm(null, 'testuser', 'password123', 'password123');

      expect(errors.displayName).toBe('Display name is required.');
    });

    it('returns displayName error when displayName is undefined', () => {
      const errors = validateRegistrationForm(undefined, 'testuser', 'password123', 'password123');

      expect(errors.displayName).toBe('Display name is required.');
    });

    it('returns displayName error when displayName is only whitespace', () => {
      const errors = validateRegistrationForm('   ', 'testuser', 'password123', 'password123');

      expect(errors.displayName).toBe('Display name is required.');
    });

    it('returns username error when username is empty', () => {
      const errors = validateRegistrationForm('Test User', '', 'password123', 'password123');

      expect(errors.username).toBe('Username is required.');
    });

    it('returns username error when username is null', () => {
      const errors = validateRegistrationForm('Test User', null, 'password123', 'password123');

      expect(errors.username).toBe('Username is required.');
    });

    it('returns username error when username is undefined', () => {
      const errors = validateRegistrationForm('Test User', undefined, 'password123', 'password123');

      expect(errors.username).toBe('Username is required.');
    });

    it('returns username error when username is only whitespace', () => {
      const errors = validateRegistrationForm('Test User', '   ', 'password123', 'password123');

      expect(errors.username).toBe('Username is required.');
    });

    it('returns username error when username is less than 3 characters', () => {
      const errors = validateRegistrationForm('Test User', 'ab', 'password123', 'password123');

      expect(errors.username).toBe('Username must be at least 3 characters.');
    });

    it('returns no username error when username is exactly 3 characters', () => {
      const errors = validateRegistrationForm('Test User', 'abc', 'password123', 'password123');

      expect(errors.username).toBeUndefined();
    });

    it('returns username error when username is 1 character', () => {
      const errors = validateRegistrationForm('Test User', 'a', 'password123', 'password123');

      expect(errors.username).toBe('Username must be at least 3 characters.');
    });

    it('returns password error when password is empty', () => {
      const errors = validateRegistrationForm('Test User', 'testuser', '', '');

      expect(errors.password).toBe('Password is required.');
    });

    it('returns password error when password is null', () => {
      const errors = validateRegistrationForm('Test User', 'testuser', null, 'password123');

      expect(errors.password).toBe('Password is required.');
    });

    it('returns password error when password is undefined', () => {
      const errors = validateRegistrationForm('Test User', 'testuser', undefined, 'password123');

      expect(errors.password).toBe('Password is required.');
    });

    it('returns password error when password is less than 6 characters', () => {
      const errors = validateRegistrationForm('Test User', 'testuser', '12345', '12345');

      expect(errors.password).toBe('Password must be at least 6 characters.');
    });

    it('returns no password error when password is exactly 6 characters', () => {
      const errors = validateRegistrationForm('Test User', 'testuser', '123456', '123456');

      expect(errors.password).toBeUndefined();
    });

    it('returns password error when password is 1 character', () => {
      const errors = validateRegistrationForm('Test User', 'testuser', 'a', 'a');

      expect(errors.password).toBe('Password must be at least 6 characters.');
    });

    it('returns confirmPassword error when confirmPassword is empty', () => {
      const errors = validateRegistrationForm('Test User', 'testuser', 'password123', '');

      expect(errors.confirmPassword).toBe('Please confirm your password.');
    });

    it('returns confirmPassword error when confirmPassword is null', () => {
      const errors = validateRegistrationForm('Test User', 'testuser', 'password123', null);

      expect(errors.confirmPassword).toBe('Please confirm your password.');
    });

    it('returns confirmPassword error when confirmPassword is undefined', () => {
      const errors = validateRegistrationForm('Test User', 'testuser', 'password123', undefined);

      expect(errors.confirmPassword).toBe('Please confirm your password.');
    });

    it('returns confirmPassword error when passwords do not match', () => {
      const errors = validateRegistrationForm('Test User', 'testuser', 'password123', 'password456');

      expect(errors.confirmPassword).toBe('Passwords do not match.');
    });

    it('returns no confirmPassword error when passwords match', () => {
      const errors = validateRegistrationForm('Test User', 'testuser', 'password123', 'password123');

      expect(errors.confirmPassword).toBeUndefined();
    });

    it('returns all errors when all fields are empty', () => {
      const errors = validateRegistrationForm('', '', '', '');

      expect(errors.displayName).toBe('Display name is required.');
      expect(errors.username).toBe('Username is required.');
      expect(errors.password).toBe('Password is required.');
      expect(errors.confirmPassword).toBe('Please confirm your password.');
    });

    it('returns all errors when all fields are null', () => {
      const errors = validateRegistrationForm(null, null, null, null);

      expect(errors.displayName).toBe('Display name is required.');
      expect(errors.username).toBe('Username is required.');
      expect(errors.password).toBe('Password is required.');
      expect(errors.confirmPassword).toBe('Please confirm your password.');
    });

    it('returns multiple errors for multiple invalid fields', () => {
      const errors = validateRegistrationForm('', 'ab', 'short', 'mismatch');

      expect(errors.displayName).toBe('Display name is required.');
      expect(errors.username).toBe('Username must be at least 3 characters.');
      expect(errors.password).toBe('Password must be at least 6 characters.');
      expect(errors.confirmPassword).toBe('Passwords do not match.');
    });

    it('does not return confirmPassword mismatch error when password is null', () => {
      const errors = validateRegistrationForm('Test User', 'testuser', null, 'password123');

      expect(errors.password).toBe('Password is required.');
      expect(errors.confirmPassword).toBeUndefined();
    });

    it('returns an empty object with valid fields including long values', () => {
      const longName = 'A'.repeat(100);
      const longUsername = 'a'.repeat(50);
      const longPassword = 'p'.repeat(100);

      const errors = validateRegistrationForm(longName, longUsername, longPassword, longPassword);

      expect(errors).toEqual({});
    });
  });

  describe('validatePostForm', () => {
    it('returns an empty object when both title and content are valid', () => {
      const errors = validatePostForm('My Post Title', 'This is the content of my post.');

      expect(errors).toEqual({});
    });

    it('returns title error when title is empty string', () => {
      const errors = validatePostForm('', 'Some content');

      expect(errors.title).toBe('Title is required.');
      expect(errors.content).toBeUndefined();
    });

    it('returns content error when content is empty string', () => {
      const errors = validatePostForm('Some Title', '');

      expect(errors.content).toBe('Content is required.');
      expect(errors.title).toBeUndefined();
    });

    it('returns both errors when both fields are empty', () => {
      const errors = validatePostForm('', '');

      expect(errors.title).toBe('Title is required.');
      expect(errors.content).toBe('Content is required.');
    });

    it('returns title error when title is null', () => {
      const errors = validatePostForm(null, 'Some content');

      expect(errors.title).toBe('Title is required.');
    });

    it('returns content error when content is null', () => {
      const errors = validatePostForm('Some Title', null);

      expect(errors.content).toBe('Content is required.');
    });

    it('returns title error when title is undefined', () => {
      const errors = validatePostForm(undefined, 'Some content');

      expect(errors.title).toBe('Title is required.');
    });

    it('returns content error when content is undefined', () => {
      const errors = validatePostForm('Some Title', undefined);

      expect(errors.content).toBe('Content is required.');
    });

    it('returns both errors when both fields are null', () => {
      const errors = validatePostForm(null, null);

      expect(errors.title).toBe('Title is required.');
      expect(errors.content).toBe('Content is required.');
    });

    it('returns both errors when both fields are undefined', () => {
      const errors = validatePostForm(undefined, undefined);

      expect(errors.title).toBe('Title is required.');
      expect(errors.content).toBe('Content is required.');
    });

    it('returns title error when title is only whitespace', () => {
      const errors = validatePostForm('   ', 'Some content');

      expect(errors.title).toBe('Title is required.');
    });

    it('returns content error when content is only whitespace', () => {
      const errors = validatePostForm('Some Title', '   ');

      expect(errors.content).toBe('Content is required.');
    });

    it('returns both errors when both fields are only whitespace', () => {
      const errors = validatePostForm('   ', '   ');

      expect(errors.title).toBe('Title is required.');
      expect(errors.content).toBe('Content is required.');
    });

    it('returns an empty object when fields have leading/trailing spaces but are non-empty', () => {
      const errors = validatePostForm('  My Title  ', '  My Content  ');

      expect(errors).toEqual({});
    });

    it('returns an empty object with single character valid inputs', () => {
      const errors = validatePostForm('T', 'C');

      expect(errors).toEqual({});
    });

    it('returns an empty object with long valid inputs', () => {
      const longTitle = 'T'.repeat(500);
      const longContent = 'C'.repeat(10000);

      const errors = validatePostForm(longTitle, longContent);

      expect(errors).toEqual({});
    });
  });
});