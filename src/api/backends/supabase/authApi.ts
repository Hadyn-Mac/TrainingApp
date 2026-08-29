import { supabase } from '../../../lib/supabaseClient';
import type { CurrentUser } from '../../../models';
import type { AuthApi, AuthenticatedUserResponse } from '../../contracts';

function mapUser(user: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
}): CurrentUser {
  return {
    id: user.id,
    email: user.email ?? '',
    firstName: user.user_metadata?.first_name as string | undefined,
    lastName: user.user_metadata?.last_name as string | undefined,
  };
}

export const supabaseAuthApi: AuthApi = {
  async login({ email, password }) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return mapUser(data.user);
  },

  async register({ email, password, firstName, lastName }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { first_name: firstName, last_name: lastName },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });
    if (error) throw error;
    if (!data.user) throw new Error('Account creation did not return a user.');
    return mapUser(data.user);
  },

  async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  async getAuthenticatedUser() {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw error ?? new Error('User is not authenticated');
    return mapUser(data.user);
  },

  async getSessionUser() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session?.user ? mapUser(data.session.user) : null;
  },

  async requestPasswordReset({ email }) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  },

  async updatePassword({ password }) {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  },

  onAuthStateChange(listener) {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const user: AuthenticatedUserResponse | null = session?.user
        ? mapUser(session.user)
        : null;
      listener(user);
    });
    return () => data.subscription.unsubscribe();
  },
};
