import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getItem, setItem, removeItem } from './localStorageUtils.js';

describe('localStorageUtils', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('getItem', () => {
    it('returns parsed value for a valid JSON string stored in localStorage', () => {
      localStorage.setItem('test_key', JSON.stringify({ name: 'Alice', age: 30 }));

      const result = getItem('test_key');

      expect(result).toEqual({ name: 'Alice', age: 30 });
    });

    it('returns an array when an array is stored', () => {
      localStorage.setItem('test_arr', JSON.stringify([1, 2, 3]));

      const result = getItem('test_arr');

      expect(result).toEqual([1, 2, 3]);
    });

    it('returns a string when a JSON string is stored', () => {
      localStorage.setItem('test_str', JSON.stringify('hello'));

      const result = getItem('test_str');

      expect(result).toBe('hello');
    });

    it('returns a number when a JSON number is stored', () => {
      localStorage.setItem('test_num', JSON.stringify(42));

      const result = getItem('test_num');

      expect(result).toBe(42);
    });

    it('returns a boolean when a JSON boolean is stored', () => {
      localStorage.setItem('test_bool', JSON.stringify(true));

      const result = getItem('test_bool');

      expect(result).toBe(true);
    });

    it('returns null as default when key does not exist', () => {
      const result = getItem('nonexistent_key');

      expect(result).toBeNull();
    });

    it('returns provided defaultValue when key does not exist', () => {
      const result = getItem('nonexistent_key', []);

      expect(result).toEqual([]);
    });

    it('returns provided defaultValue when key does not exist and default is a string', () => {
      const result = getItem('missing', 'fallback');

      expect(result).toBe('fallback');
    });

    it('returns defaultValue when localStorage contains invalid JSON', () => {
      localStorage.setItem('bad_json', '{not valid json!!!');

      const result = getItem('bad_json', 'default_val');

      expect(result).toBe('default_val');
    });

    it('returns null when localStorage contains invalid JSON and no default is provided', () => {
      localStorage.setItem('bad_json', 'not json');

      const result = getItem('bad_json');

      expect(result).toBeNull();
    });

    it('returns defaultValue when localStorage.getItem throws an error', () => {
      const originalGetItem = localStorage.getItem;
      localStorage.getItem = vi.fn(() => {
        throw new Error('localStorage unavailable');
      });

      const result = getItem('any_key', 'safe_default');

      expect(result).toBe('safe_default');

      localStorage.getItem = originalGetItem;
    });
  });

  describe('setItem', () => {
    it('stores a serialized object in localStorage and returns true', () => {
      const data = { id: 1, name: 'Test' };

      const result = setItem('test_key', data);

      expect(result).toBe(true);
      expect(localStorage.getItem('test_key')).toBe(JSON.stringify(data));
    });

    it('stores a serialized array in localStorage and returns true', () => {
      const data = [1, 2, 3];

      const result = setItem('test_arr', data);

      expect(result).toBe(true);
      expect(localStorage.getItem('test_arr')).toBe(JSON.stringify(data));
    });

    it('stores a serialized string in localStorage and returns true', () => {
      const result = setItem('test_str', 'hello world');

      expect(result).toBe(true);
      expect(localStorage.getItem('test_str')).toBe('"hello world"');
    });

    it('stores a serialized number in localStorage and returns true', () => {
      const result = setItem('test_num', 99);

      expect(result).toBe(true);
      expect(localStorage.getItem('test_num')).toBe('99');
    });

    it('stores null in localStorage and returns true', () => {
      const result = setItem('test_null', null);

      expect(result).toBe(true);
      expect(localStorage.getItem('test_null')).toBe('null');
    });

    it('overwrites existing value in localStorage', () => {
      setItem('overwrite_key', 'first');
      setItem('overwrite_key', 'second');

      const stored = getItem('overwrite_key');

      expect(stored).toBe('second');
    });

    it('returns false when localStorage.setItem throws an error', () => {
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = vi.fn(() => {
        throw new Error('QuotaExceededError');
      });

      const result = setItem('any_key', { data: 'value' });

      expect(result).toBe(false);

      localStorage.setItem = originalSetItem;
    });
  });

  describe('removeItem', () => {
    it('removes an existing key from localStorage and returns true', () => {
      localStorage.setItem('remove_me', JSON.stringify('value'));

      const result = removeItem('remove_me');

      expect(result).toBe(true);
      expect(localStorage.getItem('remove_me')).toBeNull();
    });

    it('returns true even when the key does not exist', () => {
      const result = removeItem('nonexistent_key');

      expect(result).toBe(true);
    });

    it('returns false when localStorage.removeItem throws an error', () => {
      const originalRemoveItem = localStorage.removeItem;
      localStorage.removeItem = vi.fn(() => {
        throw new Error('localStorage unavailable');
      });

      const result = removeItem('any_key');

      expect(result).toBe(false);

      localStorage.removeItem = originalRemoveItem;
    });
  });

  describe('integration: setItem then getItem', () => {
    it('can round-trip a complex object through localStorage', () => {
      const complexData = {
        users: [
          { id: 1, name: 'Alice', roles: ['admin', 'user'] },
          { id: 2, name: 'Bob', roles: ['user'] },
        ],
        metadata: {
          total: 2,
          page: 1,
        },
      };

      setItem('complex', complexData);
      const retrieved = getItem('complex');

      expect(retrieved).toEqual(complexData);
    });

    it('returns defaultValue after item is removed', () => {
      setItem('temp_key', { temporary: true });
      removeItem('temp_key');

      const result = getItem('temp_key', 'gone');

      expect(result).toBe('gone');
    });
  });
});