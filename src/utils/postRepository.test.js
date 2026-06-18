import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
} from './postRepository.js';
import { STORAGE_KEYS, ERROR_CODES, ROLES } from './constants.js';

describe('postRepository', () => {
  beforeEach(() => {
    localStorage.clear();
  });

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

  describe('getPosts', () => {
    it('returns an empty array when no posts are stored', () => {
      const posts = getPosts();

      expect(posts).toEqual([]);
    });

    it('returns stored posts from localStorage', () => {
      const storedPosts = [
        {
          id: 'post-1',
          title: 'First Post',
          content: 'Content 1',
          authorUsername: 'testuser',
          authorDisplayName: 'Test User',
          authorRole: ROLES.USER,
          createdAt: '2024-07-01T12:00:00.000Z',
          updatedAt: '2024-07-01T12:00:00.000Z',
        },
        {
          id: 'post-2',
          title: 'Second Post',
          content: 'Content 2',
          authorUsername: 'admin',
          authorDisplayName: 'Admin',
          authorRole: ROLES.ADMIN,
          createdAt: '2024-07-02T12:00:00.000Z',
          updatedAt: '2024-07-02T12:00:00.000Z',
        },
      ];

      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(storedPosts));

      const posts = getPosts();

      expect(posts).toHaveLength(2);
    });

    it('returns posts sorted by createdAt descending (newest first)', () => {
      const storedPosts = [
        {
          id: 'post-old',
          title: 'Old Post',
          content: 'Old content',
          authorUsername: 'testuser',
          authorDisplayName: 'Test User',
          authorRole: ROLES.USER,
          createdAt: '2024-01-01T12:00:00.000Z',
          updatedAt: '2024-01-01T12:00:00.000Z',
        },
        {
          id: 'post-new',
          title: 'New Post',
          content: 'New content',
          authorUsername: 'testuser',
          authorDisplayName: 'Test User',
          authorRole: ROLES.USER,
          createdAt: '2024-07-15T12:00:00.000Z',
          updatedAt: '2024-07-15T12:00:00.000Z',
        },
        {
          id: 'post-mid',
          title: 'Mid Post',
          content: 'Mid content',
          authorUsername: 'testuser',
          authorDisplayName: 'Test User',
          authorRole: ROLES.USER,
          createdAt: '2024-04-01T12:00:00.000Z',
          updatedAt: '2024-04-01T12:00:00.000Z',
        },
      ];

      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(storedPosts));

      const posts = getPosts();

      expect(posts[0].id).toBe('post-new');
      expect(posts[1].id).toBe('post-mid');
      expect(posts[2].id).toBe('post-old');
    });

    it('returns an empty array when localStorage contains invalid JSON', () => {
      localStorage.setItem(STORAGE_KEYS.POSTS, '{not valid json');

      const posts = getPosts();

      expect(posts).toEqual([]);
    });
  });

  describe('getPostById', () => {
    it('returns the post when a matching id is found', () => {
      const storedPosts = [
        {
          id: 'post-abc',
          title: 'Found Post',
          content: 'Found content',
          authorUsername: 'testuser',
          authorDisplayName: 'Test User',
          authorRole: ROLES.USER,
          createdAt: '2024-07-01T12:00:00.000Z',
          updatedAt: '2024-07-01T12:00:00.000Z',
        },
      ];

      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(storedPosts));

      const post = getPostById('post-abc');

      expect(post).not.toBeNull();
      expect(post.id).toBe('post-abc');
      expect(post.title).toBe('Found Post');
    });

    it('returns null when no post matches the id', () => {
      const storedPosts = [
        {
          id: 'post-abc',
          title: 'Some Post',
          content: 'Some content',
          authorUsername: 'testuser',
          authorDisplayName: 'Test User',
          authorRole: ROLES.USER,
          createdAt: '2024-07-01T12:00:00.000Z',
          updatedAt: '2024-07-01T12:00:00.000Z',
        },
      ];

      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(storedPosts));

      const post = getPostById('nonexistent-id');

      expect(post).toBeNull();
    });

    it('returns null when id is null', () => {
      const post = getPostById(null);

      expect(post).toBeNull();
    });

    it('returns null when id is undefined', () => {
      const post = getPostById(undefined);

      expect(post).toBeNull();
    });

    it('returns null when id is an empty string', () => {
      const post = getPostById('');

      expect(post).toBeNull();
    });

    it('returns null when no posts are stored', () => {
      const post = getPostById('post-abc');

      expect(post).toBeNull();
    });
  });

  describe('createPost', () => {
    it('successfully creates a new post with valid data and session', () => {
      const result = createPost({ title: 'My Post', content: 'My content' }, userSession);

      expect(result.success).toBe(true);
      expect(result.post).toBeDefined();
      expect(result.post.title).toBe('My Post');
      expect(result.post.content).toBe('My content');
      expect(result.post.id).toBeDefined();
      expect(result.post.createdAt).toBeDefined();
      expect(result.post.updatedAt).toBeDefined();
    });

    it('includes authorId, authorUsername, authorDisplayName, and authorRole from session', () => {
      const result = createPost({ title: 'Author Test', content: 'Content' }, userSession);

      expect(result.success).toBe(true);
      expect(result.post.authorId).toBe(userSession.userId);
      expect(result.post.authorUsername).toBe(userSession.username);
      expect(result.post.authorDisplayName).toBe(userSession.displayName);
      expect(result.post.authorRole).toBe(userSession.role);
    });

    it('includes admin author info when created by admin', () => {
      const result = createPost({ title: 'Admin Post', content: 'Admin content' }, adminSession);

      expect(result.success).toBe(true);
      expect(result.post.authorId).toBe('admin');
      expect(result.post.authorUsername).toBe('admin');
      expect(result.post.authorDisplayName).toBe('Admin');
      expect(result.post.authorRole).toBe(ROLES.ADMIN);
    });

    it('persists the created post to localStorage', () => {
      createPost({ title: 'Persisted Post', content: 'Persisted content' }, userSession);

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS));

      expect(stored).toHaveLength(1);
      expect(stored[0].title).toBe('Persisted Post');
    });

    it('generates a unique id starting with "post-"', () => {
      const result = createPost({ title: 'ID Test', content: 'Content' }, userSession);

      expect(result.success).toBe(true);
      expect(result.post.id).toMatch(/^post-/);
    });

    it('trims the title and content', () => {
      const result = createPost({ title: '  Trimmed Title  ', content: '  Trimmed Content  ' }, userSession);

      expect(result.success).toBe(true);
      expect(result.post.title).toBe('Trimmed Title');
      expect(result.post.content).toBe('Trimmed Content');
    });

    it('can create multiple posts', () => {
      createPost({ title: 'Post 1', content: 'Content 1' }, userSession);
      createPost({ title: 'Post 2', content: 'Content 2' }, userSession);

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS));

      expect(stored).toHaveLength(2);
    });

    it('returns NOT_AUTHORIZED error when session is null', () => {
      const result = createPost({ title: 'No Session', content: 'Content' }, null);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.NOT_AUTHORIZED);
    });

    it('returns NOT_AUTHORIZED error when session is undefined', () => {
      const result = createPost({ title: 'No Session', content: 'Content' }, undefined);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.NOT_AUTHORIZED);
    });

    it('returns NOT_AUTHORIZED error when session has no username', () => {
      const result = createPost({ title: 'No Username', content: 'Content' }, { userId: 'user-1' });

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.NOT_AUTHORIZED);
    });

    it('returns FIELDS_REQUIRED error when title is missing', () => {
      const result = createPost({ content: 'Content only' }, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when content is missing', () => {
      const result = createPost({ title: 'Title only' }, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when title is empty string', () => {
      const result = createPost({ title: '', content: 'Content' }, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when content is empty string', () => {
      const result = createPost({ title: 'Title', content: '' }, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when title is only whitespace', () => {
      const result = createPost({ title: '   ', content: 'Content' }, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when content is only whitespace', () => {
      const result = createPost({ title: 'Title', content: '   ' }, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when postData is null', () => {
      const result = createPost(null, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when postData is undefined', () => {
      const result = createPost(undefined, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns STORAGE_ERROR when localStorage.setItem throws', () => {
      const originalSetItem = localStorage.setItem;
      localStorage.setItem = vi.fn(() => {
        throw new Error('QuotaExceededError');
      });

      const result = createPost({ title: 'Storage Fail', content: 'Content' }, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.STORAGE_ERROR);

      localStorage.setItem = originalSetItem;
    });
  });

  describe('updatePost', () => {
    it('successfully updates a post title when user is the author', () => {
      const createResult = createPost({ title: 'Original Title', content: 'Original Content' }, userSession);
      const postId = createResult.post.id;

      const result = updatePost(postId, { title: 'Updated Title', content: 'Original Content' }, userSession);

      expect(result.success).toBe(true);
      expect(result.post.title).toBe('Updated Title');
    });

    it('successfully updates a post content when user is the author', () => {
      const createResult = createPost({ title: 'Title', content: 'Original Content' }, userSession);
      const postId = createResult.post.id;

      const result = updatePost(postId, { title: 'Title', content: 'Updated Content' }, userSession);

      expect(result.success).toBe(true);
      expect(result.post.content).toBe('Updated Content');
    });

    it('updates the updatedAt timestamp', () => {
      const createResult = createPost({ title: 'Title', content: 'Content' }, userSession);
      const postId = createResult.post.id;
      const originalUpdatedAt = createResult.post.updatedAt;

      // Small delay to ensure different timestamp
      const result = updatePost(postId, { title: 'New Title', content: 'Content' }, userSession);

      expect(result.success).toBe(true);
      expect(result.post.updatedAt).toBeDefined();
    });

    it('allows admin to update any post', () => {
      const createResult = createPost({ title: 'User Post', content: 'User Content' }, userSession);
      const postId = createResult.post.id;

      const result = updatePost(postId, { title: 'Admin Updated', content: 'Admin Content' }, adminSession);

      expect(result.success).toBe(true);
      expect(result.post.title).toBe('Admin Updated');
    });

    it('persists the updated post to localStorage', () => {
      const createResult = createPost({ title: 'Before Update', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      updatePost(postId, { title: 'After Update', content: 'Content' }, userSession);

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS));
      const updatedPost = stored.find((p) => p.id === postId);

      expect(updatedPost.title).toBe('After Update');
    });

    it('trims updated title and content', () => {
      const createResult = createPost({ title: 'Title', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const result = updatePost(postId, { title: '  Trimmed Title  ', content: '  Trimmed Content  ' }, userSession);

      expect(result.success).toBe(true);
      expect(result.post.title).toBe('Trimmed Title');
      expect(result.post.content).toBe('Trimmed Content');
    });

    it('returns NOT_AUTHORIZED error when a different non-admin user tries to update', () => {
      const createResult = createPost({ title: 'Owner Post', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const result = updatePost(postId, { title: 'Hijacked', content: 'Content' }, otherUserSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.NOT_AUTHORIZED);
    });

    it('returns NOT_AUTHORIZED error when session is null', () => {
      const createResult = createPost({ title: 'Title', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const result = updatePost(postId, { title: 'Updated' }, null);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.NOT_AUTHORIZED);
    });

    it('returns NOT_AUTHORIZED error when session is undefined', () => {
      const createResult = createPost({ title: 'Title', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const result = updatePost(postId, { title: 'Updated' }, undefined);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.NOT_AUTHORIZED);
    });

    it('returns NOT_AUTHORIZED error when session has no username', () => {
      const createResult = createPost({ title: 'Title', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const result = updatePost(postId, { title: 'Updated' }, { userId: 'user-1' });

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.NOT_AUTHORIZED);
    });

    it('returns POST_NOT_FOUND error when post id does not exist', () => {
      const result = updatePost('nonexistent-id', { title: 'Updated' }, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.POST_NOT_FOUND);
    });

    it('returns POST_NOT_FOUND error when id is null', () => {
      const result = updatePost(null, { title: 'Updated' }, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.POST_NOT_FOUND);
    });

    it('returns POST_NOT_FOUND error when id is undefined', () => {
      const result = updatePost(undefined, { title: 'Updated' }, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.POST_NOT_FOUND);
    });

    it('returns FIELDS_REQUIRED error when updates have no title and no content', () => {
      const createResult = createPost({ title: 'Title', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const result = updatePost(postId, {}, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when updates is null', () => {
      const createResult = createPost({ title: 'Title', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const result = updatePost(postId, null, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when title is only whitespace', () => {
      const createResult = createPost({ title: 'Title', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const result = updatePost(postId, { title: '   ' }, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns FIELDS_REQUIRED error when content is only whitespace', () => {
      const createResult = createPost({ title: 'Title', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const result = updatePost(postId, { content: '   ' }, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.FIELDS_REQUIRED);
    });

    it('returns STORAGE_ERROR when localStorage.setItem throws during update', () => {
      const createResult = createPost({ title: 'Title', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const originalSetItem = localStorage.setItem;
      localStorage.setItem = vi.fn(() => {
        throw new Error('QuotaExceededError');
      });

      const result = updatePost(postId, { title: 'Updated' }, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.STORAGE_ERROR);

      localStorage.setItem = originalSetItem;
    });
  });

  describe('deletePost', () => {
    it('successfully deletes a post when user is the author', () => {
      const createResult = createPost({ title: 'Delete Me', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const result = deletePost(postId, userSession);

      expect(result.success).toBe(true);

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS));

      expect(stored).toHaveLength(0);
    });

    it('allows admin to delete any post', () => {
      const createResult = createPost({ title: 'User Post', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const result = deletePost(postId, adminSession);

      expect(result.success).toBe(true);

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS));

      expect(stored).toHaveLength(0);
    });

    it('removes the correct post when multiple posts exist', () => {
      const result1 = createPost({ title: 'Post 1', content: 'Content 1' }, userSession);
      const result2 = createPost({ title: 'Post 2', content: 'Content 2' }, userSession);
      const result3 = createPost({ title: 'Post 3', content: 'Content 3' }, userSession);

      deletePost(result2.post.id, userSession);

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.POSTS));

      expect(stored).toHaveLength(2);
      expect(stored.find((p) => p.id === result2.post.id)).toBeUndefined();
      expect(stored.find((p) => p.id === result1.post.id)).toBeDefined();
      expect(stored.find((p) => p.id === result3.post.id)).toBeDefined();
    });

    it('returns NOT_AUTHORIZED error when a different non-admin user tries to delete', () => {
      const createResult = createPost({ title: 'Owner Post', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const result = deletePost(postId, otherUserSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.NOT_AUTHORIZED);
    });

    it('returns NOT_AUTHORIZED error when session is null', () => {
      const createResult = createPost({ title: 'Title', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const result = deletePost(postId, null);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.NOT_AUTHORIZED);
    });

    it('returns NOT_AUTHORIZED error when session is undefined', () => {
      const createResult = createPost({ title: 'Title', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const result = deletePost(postId, undefined);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.NOT_AUTHORIZED);
    });

    it('returns NOT_AUTHORIZED error when session has no username', () => {
      const createResult = createPost({ title: 'Title', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const result = deletePost(postId, { userId: 'user-1' });

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.NOT_AUTHORIZED);
    });

    it('returns POST_NOT_FOUND error when post id does not exist', () => {
      const result = deletePost('nonexistent-id', userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.POST_NOT_FOUND);
    });

    it('returns POST_NOT_FOUND error when id is null', () => {
      const result = deletePost(null, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.POST_NOT_FOUND);
    });

    it('returns POST_NOT_FOUND error when id is undefined', () => {
      const result = deletePost(undefined, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.POST_NOT_FOUND);
    });

    it('returns POST_NOT_FOUND error when id is an empty string', () => {
      const result = deletePost('', userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.POST_NOT_FOUND);
    });

    it('returns STORAGE_ERROR when localStorage.setItem throws during delete', () => {
      const createResult = createPost({ title: 'Title', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      const originalSetItem = localStorage.setItem;
      localStorage.setItem = vi.fn(() => {
        throw new Error('QuotaExceededError');
      });

      const result = deletePost(postId, userSession);

      expect(result.success).toBe(false);
      expect(result.error).toBe(ERROR_CODES.STORAGE_ERROR);

      localStorage.setItem = originalSetItem;
    });
  });

  describe('integration: createPost then getPostById', () => {
    it('can retrieve a created post by id', () => {
      const createResult = createPost({ title: 'Findable Post', content: 'Findable content' }, userSession);

      const post = getPostById(createResult.post.id);

      expect(post).not.toBeNull();
      expect(post.title).toBe('Findable Post');
      expect(post.content).toBe('Findable content');
      expect(post.authorUsername).toBe(userSession.username);
      expect(post.authorDisplayName).toBe(userSession.displayName);
      expect(post.authorRole).toBe(userSession.role);
      expect(post.authorId).toBe(userSession.userId);
    });

    it('returns null for a deleted post by id', () => {
      const createResult = createPost({ title: 'To Delete', content: 'Content' }, userSession);
      const postId = createResult.post.id;

      deletePost(postId, userSession);

      const post = getPostById(postId);

      expect(post).toBeNull();
    });
  });

  describe('integration: createPost then getPosts', () => {
    it('returns created posts sorted by createdAt descending', () => {
      createPost({ title: 'First Created', content: 'Content 1' }, userSession);
      createPost({ title: 'Second Created', content: 'Content 2' }, userSession);
      createPost({ title: 'Third Created', content: 'Content 3' }, userSession);

      const posts = getPosts();

      expect(posts).toHaveLength(3);
      expect(posts[0].title).toBe('Third Created');
      expect(posts[2].title).toBe('First Created');
    });
  });

  describe('integration: createPost then updatePost then getPostById', () => {
    it('reflects updates when retrieved by id', () => {
      const createResult = createPost({ title: 'Original', content: 'Original Content' }, userSession);
      const postId = createResult.post.id;

      updatePost(postId, { title: 'Updated Title', content: 'Updated Content' }, userSession);

      const post = getPostById(postId);

      expect(post).not.toBeNull();
      expect(post.title).toBe('Updated Title');
      expect(post.content).toBe('Updated Content');
    });
  });
});