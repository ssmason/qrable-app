import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { pair, refresh, setSignedOutHandler, signIn as apiSignIn, signOut as apiSignOut } from '@/api/client';

type Status = 'loading' | 'signedOut' | 'signedIn';

type Auth = {
  status: Status;
  signIn: (username: string, password: string) => Promise<void>;
  signInWithCode: (code: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');

  useEffect(() => {
    setSignedOutHandler(() => setStatus('signedOut'));
    // A stored refresh token means this phone is still signed in.
    refresh().then((ok) => setStatus(ok ? 'signedIn' : 'signedOut'));
  }, []);

  const signIn = useCallback(async (username: string, password: string) => {
    await apiSignIn(username, password);
    setStatus('signedIn');
  }, []);

  const signInWithCode = useCallback(async (code: string) => {
    await pair(code);
    setStatus('signedIn');
  }, []);

  const signOut = useCallback(async () => {
    await apiSignOut();
    setStatus('signedOut');
  }, []);

  const value = useMemo(
    () => ({ status, signIn, signInWithCode, signOut }),
    [status, signIn, signInWithCode, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
