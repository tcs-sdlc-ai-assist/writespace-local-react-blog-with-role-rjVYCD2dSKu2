/**
 * Blog post data repository.
 * Manages post CRUD operations with localStorage persistence.
 * Enforces ownership and role checks for mutations.
 */

import { getItem, setItem } from './localStorageUtils.js';
import { STORAGE_KEYS, ERROR_CODES, ROLES } from './constants.js';

/**
 * Generates a unique ID for a new post.
 * @returns {string} A unique post ID string.
 */
function generatePostId() {
  return 'post-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 9);
}

/**
 * Retrieves all posts from localStorage, sorted by createdAt descending.
 * @returns {Array<Object>} Array of post objects sorted newest first, or empty array on failure.
 */
export function getPosts() {
  const posts = getItem(STORAGE_KEYS.POSTS, []);
  return posts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

/**
 * Persists the posts array to localStorage.
 * @param {Array<Object>} posts - The posts array to persist.
 * @returns {boolean} True if the operation succeeded, false otherwise.
 */
function savePosts(posts) {
  return setItem(STORAGE_KEYS.POSTS, posts);
}

/**
 * Finds a post by its unique ID.
 * @param {string} id - The post ID to search for.
 * @returns {Object|null} The post object if found, or null.
 */
export function getPostById(id) {
  if (!id) {
    return null;
  }

  const posts = getItem(STORAGE_KEYS.POSTS, []);
  const found = posts.find((p) => p.id === id);
  return found || null;
}

/**
 * Creates a new post with generated id, timestamps, and author info from session.
 * @param {Object} postData - The post data.
 * @param {string} postData.title - The post title.
 * @param {string} postData.content - The post content.
 * @param {Object} session - The current user session.
 * @param {string} session.userId - The user's ID.
 * @param {string} session.username - The user's username.
 * @param {string} session.displayName - The user's display name.
 * @param {string} session.role - The user's role ('admin' | 'user').
 * @returns {{ success: boolean, post?: Object, error?: string }} Result object.
 */
export function createPost(postData, session) {
  try {
    if (!session || !session.username) {
      return { success: false, error: ERROR_CODES.NOT_AUTHORIZED };
    }

    const { title, content } = postData || {};

    if (!title || !content) {
      return { success: false, error: ERROR_CODES.FIELDS_REQUIRED };
    }

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle || !trimmedContent) {
      return { success: false, error: ERROR_CODES.FIELDS_REQUIRED };
    }

    const now = new Date().toISOString();

    const newPost = {
      id: generatePostId(),
      title: trimmedTitle,
      content: trimmedContent,
      authorId: session.userId,
      authorUsername: session.username,
      authorDisplayName: session.displayName,
      authorRole: session.role,
      createdAt: now,
      updatedAt: now,
    };

    const posts = getItem(STORAGE_KEYS.POSTS, []);
    posts.push(newPost);
    const saved = savePosts(posts);

    if (!saved) {
      return { success: false, error: ERROR_CODES.STORAGE_ERROR };
    }

    return { success: true, post: newPost };
  } catch {
    return { success: false, error: ERROR_CODES.STORAGE_ERROR };
  }
}

/**
 * Updates an existing post's fields.
 * Only the post owner or an admin can update a post.
 * @param {string} id - The ID of the post to update.
 * @param {Object} updates - The fields to update.
 * @param {string} [updates.title] - The updated title.
 * @param {string} [updates.content] - The updated content.
 * @param {Object} session - The current user session.
 * @returns {{ success: boolean, post?: Object, error?: string }} Result object.
 */
export function updatePost(id, updates, session) {
  try {
    if (!session || !session.username) {
      return { success: false, error: ERROR_CODES.NOT_AUTHORIZED };
    }

    if (!id) {
      return { success: false, error: ERROR_CODES.POST_NOT_FOUND };
    }

    const posts = getItem(STORAGE_KEYS.POSTS, []);
    const postIndex = posts.findIndex((p) => p.id === id);

    if (postIndex === -1) {
      return { success: false, error: ERROR_CODES.POST_NOT_FOUND };
    }

    const post = posts[postIndex];

    // Check ownership: only the author or an admin can update
    if (session.role !== ROLES.ADMIN && post.authorUsername !== session.username) {
      return { success: false, error: ERROR_CODES.NOT_AUTHORIZED };
    }

    const { title, content } = updates || {};

    if (!title && !content) {
      return { success: false, error: ERROR_CODES.FIELDS_REQUIRED };
    }

    if (title !== undefined) {
      const trimmedTitle = title.trim();
      if (!trimmedTitle) {
        return { success: false, error: ERROR_CODES.FIELDS_REQUIRED };
      }
      posts[postIndex].title = trimmedTitle;
    }

    if (content !== undefined) {
      const trimmedContent = content.trim();
      if (!trimmedContent) {
        return { success: false, error: ERROR_CODES.FIELDS_REQUIRED };
      }
      posts[postIndex].content = trimmedContent;
    }

    posts[postIndex].updatedAt = new Date().toISOString();

    const saved = savePosts(posts);

    if (!saved) {
      return { success: false, error: ERROR_CODES.STORAGE_ERROR };
    }

    return { success: true, post: posts[postIndex] };
  } catch {
    return { success: false, error: ERROR_CODES.STORAGE_ERROR };
  }
}

/**
 * Deletes a post by its unique ID.
 * Only the post owner or an admin can delete a post.
 * @param {string} id - The ID of the post to delete.
 * @param {Object} session - The current user session.
 * @returns {{ success: boolean, error?: string }} Result object.
 */
export function deletePost(id, session) {
  try {
    if (!session || !session.username) {
      return { success: false, error: ERROR_CODES.NOT_AUTHORIZED };
    }

    if (!id) {
      return { success: false, error: ERROR_CODES.POST_NOT_FOUND };
    }

    const posts = getItem(STORAGE_KEYS.POSTS, []);
    const postIndex = posts.findIndex((p) => p.id === id);

    if (postIndex === -1) {
      return { success: false, error: ERROR_CODES.POST_NOT_FOUND };
    }

    const post = posts[postIndex];

    // Check ownership: only the author or an admin can delete
    if (session.role !== ROLES.ADMIN && post.authorUsername !== session.username) {
      return { success: false, error: ERROR_CODES.NOT_AUTHORIZED };
    }

    posts.splice(postIndex, 1);
    const saved = savePosts(posts);

    if (!saved) {
      return { success: false, error: ERROR_CODES.STORAGE_ERROR };
    }

    return { success: true };
  } catch {
    return { success: false, error: ERROR_CODES.STORAGE_ERROR };
  }
}