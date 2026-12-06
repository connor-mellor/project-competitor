import { createContext, useContext } from 'react';
import type { MockSession } from '@/lib/mockDb';
import type { User } from '@/lib/types';

export interface AuthContextValue {
  session: MockSession | null;
  /** The signed-in user's profile. */
  user: User | null;
  isLoggedIn: boolean;
  loading: boolean;
  signUp: (email: string, password: string, name?: string) => Promise<unknown>;
  signIn: (email: string, password: string) => Promise<unknown>;
  signOut: () => Promise<void>;
  /** Re-reads the profile after it changes (e.g. name/icon edit). */
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
