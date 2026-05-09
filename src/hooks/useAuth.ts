import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import type { CurrentUser } from '../models';

export function useAuth() {
  const [user, setUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user;
      if (u) setUser({ id: u.id, email: u.email! });
    });
    supabase.auth.onAuthStateChange((_e, session) => {
      const u = session?.user;
      setUser(u ? { id: u.id, email: u.email! } : null);
    });
  }, []);

  return { user, setUser };
}