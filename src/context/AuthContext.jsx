import { createContext, useContext, useState } from 'react';
import { readJSON, writeJSON, removeKey } from '../utils/storage.js';

// Demo-only authentication. It runs entirely in the browser and is NOT secure.
// Passwords are never stored or verified.
const AuthContext = createContext(null);
const USERS = 'placementHub:users';
const SESSION = 'placementHub:session';

export const DEMO_USER = { name: 'Niha', email: 'demo@placementhub.app' };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readJSON(SESSION, null));

  const startSession = (account) => {
    writeJSON(SESSION, account);
    setUser(account);
  };

  const login = (email) => {
    const account = readJSON(USERS, []).find((u) => u.email === email.trim().toLowerCase());
    if (!account) return 'No account found for this email. Please register first.';
    startSession(account);
    return '';
  };

  const register = (name, email) => {
    const users = readJSON(USERS, []);
    const account = { name: name.trim(), email: email.trim().toLowerCase() };
    if (account.email === DEMO_USER.email || users.some((u) => u.email === account.email)) {
      return 'An account with this email already exists.';
    }
    if (!writeJSON(USERS, [...users, account])) return 'Your browser is blocking storage.';
    startSession(account);
    return '';
  };

  const logout = () => {
    removeKey(SESSION);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, loginDemo: () => startSession(DEMO_USER) }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);