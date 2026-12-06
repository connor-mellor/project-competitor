import { createContext, useContext } from 'react';
import type { MockSession, MockUser } from '@/lib/mockDb';

export interface Member {
  id: number;
  name: string;
  is_admin: boolean;
  days: number;
  last_logged: string | null;
  created_at: string;
  streak: number;
  pb_streak: number;
}

export interface AuthContextValue {
  session: MockSession | null;
  user: MockUser | null;
  member: Member | null;
  isLoggedIn: boolean;
  loading: boolean;
  signUp: (email: string, password: string) => Promise<unknown>;
  signIn: (email: string, password: string) => Promise<unknown>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
