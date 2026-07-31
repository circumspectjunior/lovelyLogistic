import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { getSupabase } from '@/lib/supabase';

interface SignUpParams {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

interface AuthContextValue {
  session: Session | null;
  /** True until the initial session has been resolved from storage. */
  initializing: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (params: SignUpParams) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const supabase = getSupabase();

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setInitializing(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => sub.subscription.unsubscribe();
  }, []);

  const signIn: AuthContextValue['signIn'] = async (email, password) => {
    const { error } = await getSupabase().auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signUp: AuthContextValue['signUp'] = async ({ email, password, fullName, phone }) => {
    // full_name flows into the customers row via the handle_new_user trigger.
    const { error } = await getSupabase().auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, phone, role: 'customer' } },
    });
    if (error) throw error;
  };

  const signOut: AuthContextValue['signOut'] = async () => {
    const { error } = await getSupabase().auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider value={{ session, initializing, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
