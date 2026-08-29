import { useEffect, useState } from 'react';
import { authHandler, profileHandler } from '../api/handlers';
import type { CurrentUser, UserRole } from '../models/user';
import { AuthContext } from './AuthContextValue';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const userId = user?.id;

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    async function initializeAuth() {
      try {
        const sessionUser = await authHandler.getSessionUser();
        if (!active) return;

        setUser(sessionUser);
        if (!sessionUser) {
          setRole(null);
          setLoading(false);
        }
      } catch {
        if (!active) return;

        setUser(null);
        setRole(null);
        setLoading(false);
      }

      if (!active) return;

      // Register only after session initialization releases Supabase's auth lock.
      unsubscribe = authHandler.onAuthStateChange((authenticatedUser) => {
        setUser(authenticatedUser);

        if (authenticatedUser) {
          setLoading(true);
        } else {
          setRole(null);
          setLoading(false);
        }
      });
    }

    void initializeAuth();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  useEffect(() => {
    if (!userId) return;
    const profileUserId = userId;
    let active = true;

    async function loadProfile() {
      try {
        const profile = await profileHandler.getProfile({ userId: profileUserId });
        if (active) {
          setRole(profile.role);
          setUser((currentUser) => {
            if (!currentUser || currentUser.id !== profile.id) return currentUser;
            if (
              currentUser.firstName === profile.firstName
              && currentUser.lastName === profile.lastName
            ) {
              return currentUser;
            }
            return {
              ...currentUser,
              firstName: profile.firstName,
              lastName: profile.lastName,
            };
          });
        }
      } catch {
        if (active) setRole('user');
      } finally {
        if (active) setLoading(false);
      }
    }

    // Effects run after the auth callback returns, so this request cannot hold its lock.
    void loadProfile();

    return () => {
      active = false;
    };
  }, [userId]);

  return (
    <AuthContext.Provider value={{ user, role, loading }}>
      {children}
    </AuthContext.Provider>
  );
}
