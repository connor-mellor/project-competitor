import { useEffect, useState, type ReactNode } from 'react';
import { auth, getMemberByAuthId, type MockSession } from '@/lib/mockDb';
import { AuthContext, type AuthContextValue, type Member } from '@/hooks/AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<MockSession | null>(null);
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchMember(userId: string) {
    setMember(await getMemberByAuthId(userId));
  }

  useEffect(() => {
    auth.getSession().then((session) => {
      setSession(session);
      if (session?.user) {
        fetchMember(session.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    return auth.onAuthStateChange((session) => {
      setSession(session);
      if (session?.user) {
        fetchMember(session.user.id);
      } else {
        setMember(null);
      }
    });
  }, []);

  async function signUp() {
    return auth.signUp();
  }

  async function signIn(email: string, password: string) {
    return auth.signIn(email, password);
  }

  async function signOut() {
    await auth.signOut();
  }

  const value: AuthContextValue = {
    session,
    user: session?.user ?? null,
    member,
    isLoggedIn: !!session,
    loading,
    signUp,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
