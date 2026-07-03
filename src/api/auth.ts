import { supabase } from '../lib/supabaseClient';
import type { CurrentUser, LoginPayload, RegisterPayload } from '../models';

export async function loginUser({ email, password }: LoginPayload): Promise<CurrentUser> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  const user = data.user;
  return {
    id: user.id,
    email: user.email!,
    firstName: user.user_metadata?.first_name,
    lastName: user.user_metadata?.last_name,
  };
}

export async function registerUser({ email, password, firstName, lastName }: RegisterPayload): Promise<CurrentUser> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { first_name: firstName, last_name: lastName },
      emailRedirectTo: `${window.location.origin}/login`,
    }
  });
  if (error) throw new Error(error.message);
  const user = data.user!;
  return { id: user.id, email: user.email!, firstName, lastName };
}

export async function logoutUser(): Promise<void> {
  await supabase.auth.signOut();
}

export async function checkAuth() {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) throw new Error('User is not authenticated');
  return user;
}

export async function requestPasswordReset(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  if (error) throw new Error(error.message);
}

export async function updatePassword(newPassword: string): Promise<void> {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) throw new Error(error.message);
}