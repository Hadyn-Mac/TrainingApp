import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { getProfile } from '../api/profile';
import type { CurrentUser, UserRole } from '../models/user';

interface AuthContextType {
  user: CurrentUser | null;
  role: UserRole | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  role: null,
  loading: true
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadUser(supabaseUser: any) {
    try {
      const profile = await getProfile(supabaseUser.id);
      setUser({ id: supabaseUser.id, email: supabaseUser.email! });
      setRole(profile.role);
    } catch {
      setUser({ id: supabaseUser.id, email: supabaseUser.email! });
      setRole('user');
    }
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        loadUser(data.session.user).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    supabase.auth.onAuthStateChange((_e, session) => {
      if (session?.user) {
        loadUser(session.user);
      } else {
        setUser(null);
        setRole(null);
      }
    });
  }, []);

  return (
    <AuthContext.Provider value={{ user, role, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  return useContext(AuthContext);
}