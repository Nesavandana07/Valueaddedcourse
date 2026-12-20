import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AuthUser, Difficulty } from '../types';

const TOKEN_KEY = 'lumi_auth_token_v1';
const DEMO_USER_KEY = 'lumi_auth_user_v1';
const LOCAL_ACCOUNTS_KEY = 'lumi_local_accounts_v1';

interface LocalAccountRecord {
  user: AuthUser;
  salt: string;
  passwordHash: string;
}

interface SignupPayload {
  fullName: string;
  email: string;
  password: string;
  college?: string;
  experienceLevel: Difficulty;
}

interface LoginPayload {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface AuthResult {
  ok: boolean;
  error?: string;
  mode?: 'backend' | 'local-demo';
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  authMode: 'backend' | 'demo' | null;
  authView: 'login' | 'signup';
  setAuthView: (view: 'login' | 'signup') => void;
  login: (payload: LoginPayload) => Promise<AuthResult>;
  signup: (payload: SignupPayload) => Promise<AuthResult>;
  loginDemo: () => void;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ ok: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const DEMO_USER: AuthUser = {
  id: 'demo-user-1',
  fullName: 'Aarav Sharma',
  email: 'aarav.sharma@lumi.ai',
  college: 'National Institute of Technology',
  experienceLevel: 'Intermediate',
  roleGoal: 'Full Stack & AI Engineer',
  isDemo: true,
};

async function sha256Hex(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Minimal deterministic fallback if Web Crypto is unavailable (only used in offline demo mode)
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = (h * 33) ^ text.charCodeAt(i);
  return (h >>> 0).toString(16);
}

function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(DEMO_USER_KEY) || sessionStorage.getItem(DEMO_USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function persistSession(user: AuthUser, token: string | null, rememberMe: boolean) {
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(DEMO_USER_KEY);
    sessionStorage.removeItem(DEMO_USER_KEY);
    const store = rememberMe ? localStorage : sessionStorage;
    if (token) store.setItem(TOKEN_KEY, token);
    store.setItem(DEMO_USER_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage errors
  }
}

function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(DEMO_USER_KEY);
    sessionStorage.removeItem(DEMO_USER_KEY);
  } catch {
    // Ignore
  }
}

function loadLocalAccounts(): Record<string, LocalAccountRecord> {
  try {
    const raw = localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, LocalAccountRecord>) : {};
  } catch {
    return {};
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<'backend' | 'demo' | null>(null);
  const [authView, setAuthView] = useState<'login' | 'signup'>('login');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restore = async () => {
      const savedToken = getStoredToken();
      const savedUser = getStoredUser();

      if (savedToken && savedToken !== 'demo-session') {
        try {
          const res = await fetch('/api/auth/me', {
            headers: { Authorization: `Bearer ${savedToken}` },
          });
          if (res.ok) {
            const data = (await res.json()) as { user: AuthUser };
            setUser(data.user);
            setToken(savedToken);
            setAuthMode('backend');
            setLoading(false);
            return;
          }
          if (res.status === 401) {
            clearSession();
            setLoading(false);
            return;
          }
        } catch {
          // Backend unreachable; fall back cleanly to saved user session if present
        }
      }

      if (savedUser) {
        setUser(savedUser);
        setToken(savedToken || 'demo-session');
        setAuthMode(savedUser.isDemo ? 'demo' : 'backend');
      }
      setLoading(false);
    };
    restore();
  }, []);

  const login = useCallback(async ({ email, password, rememberMe }: LoginPayload): Promise<AuthResult> => {
    const normalized = email.trim().toLowerCase();
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalized, password, rememberMe }),
      });

      if (res.ok) {
        const data = (await res.json()) as { token: string; user: AuthUser };
        persistSession(data.user, data.token, rememberMe);
        setUser(data.user);
        setToken(data.token);
        setAuthMode('backend');
        return { ok: true, mode: 'backend' };
      }

      if (res.status === 401 || res.status === 400) {
        const errData = (await res.json().catch(() => null)) as { detail?: string } | null;
        return { ok: false, error: errData?.detail || 'Invalid email or password.' };
      }
    } catch {
      // Backend offline — check local salted-hash prototype accounts
    }

    const accounts = loadLocalAccounts();
    const record = accounts[normalized];
    if (!record) {
      return {
        ok: false,
        error: 'Auth server is offline and no local account matches this email. Try Demo Login or create an account.',
      };
    }
    const candidateHash = await sha256Hex(`${record.salt}:${password}`);
    if (candidateHash !== record.passwordHash) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }
    persistSession(record.user, 'demo-session', rememberMe);
    setUser(record.user);
    setToken('demo-session');
    setAuthMode('demo');
    return { ok: true, mode: 'local-demo' };
  }, []);

  const signup = useCallback(
    async ({ fullName, email, password, college = '', experienceLevel }: SignupPayload): Promise<AuthResult> => {
      const normalized = email.trim().toLowerCase();
      try {
        const res = await fetch('/api/auth/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fullName: fullName.trim(), email: normalized, password, college: college.trim(), experienceLevel }),
        });

        if (res.ok) {
          const data = (await res.json()) as { token: string; user: AuthUser };
          persistSession(data.user, data.token, true);
          setUser(data.user);
          setToken(data.token);
          setAuthMode('backend');
          return { ok: true, mode: 'backend' };
        }

        if (res.status === 409 || res.status === 400 || res.status === 422) {
          const errData = (await res.json().catch(() => null)) as { detail?: string } | null;
          return { ok: false, error: typeof errData?.detail === 'string' ? errData.detail : 'Could not create account. Check your inputs.' };
        }
      } catch {
        // Backend offline — store locally in prototype demo mode with salted SHA-256 hash (never plaintext)
      }

      const accounts = loadLocalAccounts();
      if (accounts[normalized]) {
        return { ok: false, error: 'An account with this email already exists in this browser.' };
      }
      const salt = `${Date.now().toString(16)}-${Math.random().toString(16).slice(2, 10)}`;
      const passwordHash = await sha256Hex(`${salt}:${password}`);
      const newUser: AuthUser = {
        id: `local-${Date.now()}`,
        fullName: fullName.trim(),
        email: normalized,
        college: college.trim(),
        experienceLevel,
        roleGoal: 'Full Stack & AI Engineer',
        isDemo: true,
      };
      accounts[normalized] = { user: newUser, salt, passwordHash };
      localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
      persistSession(newUser, 'demo-session', true);
      setUser(newUser);
      setToken('demo-session');
      setAuthMode('demo');
      return { ok: true, mode: 'local-demo' };
    },
    [],
  );

  const loginDemo = useCallback(() => {
    persistSession(DEMO_USER, 'demo-session', true);
    setUser(DEMO_USER);
    setToken('demo-session');
    setAuthMode('demo');
  }, []);

  const logout = useCallback(async () => {
    if (token && token !== 'demo-session') {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore network errors on logout
      }
    }
    clearSession();
    setUser(null);
    setToken(null);
    setAuthMode(null);
    setAuthView('login');
  }, [token]);

  const requestPasswordReset = useCallback(async (email: string) => {
    const normalized = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(normalized)) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalized }),
      });
      if (res.ok) {
        const data = (await res.json()) as { message: string };
        return { ok: true, message: data.message };
      }
    } catch {
      // Offline prototype fallback
    }
    return {
      ok: true,
      message: 'Demo prototype note: password reset email sending requires an SMTP backend. Use Demo Login or create a new local account.',
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        authMode,
        authView,
        setAuthView,
        login,
        signup,
        loginDemo,
        logout,
        requestPasswordReset,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
