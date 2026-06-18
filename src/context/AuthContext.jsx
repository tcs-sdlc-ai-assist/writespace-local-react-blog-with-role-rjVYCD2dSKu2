import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { login as sessionLogin, logout as sessionLogout, getSession } from '../utils/sessionManager.js';
import { createUser } from '../utils/userRepository.js';
import { STORAGE_KEYS } from '../utils/constants.js';

const AuthContext = createContext(null);

/**
 * AuthProvider component.
 * Provides authentication state and actions to the component tree.
 * Reads session from localStorage on mount and keeps state in sync.
 * @param {Object} props
 * @param {React.ReactNode} props.children - Child components to wrap.
 * @returns {React.ReactElement} The provider-wrapped children.
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const existingSession = getSession();
    if (existingSession) {
      setSession(existingSession);
    }
    setLoading(false);
  }, []);

  /**
   * Attempts to log in with the given credentials.
   * @param {string} username - The username.
   * @param {string} password - The password.
   * @returns {{ success: boolean, session?: Object, error?: string }} Result object.
   */
  const login = useCallback((username, password) => {
    const result = sessionLogin(username, password);
    if (result.success) {
      setSession(result.session);
    }
    return result;
  }, []);

  /**
   * Logs out the current user and clears session state.
   * @returns {void}
   */
  const logout = useCallback(() => {
    sessionLogout();
    setSession(null);
  }, []);

  /**
   * Registers a new user and automatically logs them in on success.
   * @param {string} displayName - The user's display name.
   * @param {string} username - The desired username.
   * @param {string} password - The user's password.
   * @returns {{ success: boolean, session?: Object, error?: string }} Result object.
   */
  const register = useCallback((displayName, username, password) => {
    const createResult = createUser({ displayName, username, password });
    if (!createResult.success) {
      return { success: false, error: createResult.error };
    }

    const loginResult = sessionLogin(username, password);
    if (loginResult.success) {
      setSession(loginResult.session);
    }
    return loginResult;
  }, []);

  const value = {
    session,
    loading,
    login,
    logout,
    register,
    isAuthenticated: session !== null && typeof session === 'object' && !!session.username,
    isAdmin: session !== null && typeof session === 'object' && session.role === 'admin',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * Custom hook to access the authentication context.
 * Must be used within an AuthProvider.
 * @returns {Object} The authentication context value.
 * @throws {Error} If used outside of an AuthProvider.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;