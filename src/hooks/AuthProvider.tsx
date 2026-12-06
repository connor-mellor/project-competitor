import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { auth, getCurrentUser, type MockSession } from '@/lib/mockDb';
import type { User } from '@/lib/types';
import { AuthContext, type AuthContextValue } from '@/hooks/AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<MockSession | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    setUser(await getCurrentUser());
  }, []);

  useEffect(() => {
    auth.getSession().then(async (session) => {
      setSession(session);
      if (session) await refreshUser();
      setLoading(false);
    });

    return auth.onAuthStateChange((session) => {
      setSession(session);
      if (session) refreshUser();
      else setUser(null);
    });
  }, [refreshUser]);

  const value: AuthContextValue = {
    session,
    user,
    isLoggedIn: !!session,
    loading,
    signUp: auth.signUp,
    signIn: auth.signIn,
    signOut: auth.signOut,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
