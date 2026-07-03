import { supabase } from '../lib/supabaseClient';
import type { Profile, UserRole } from '../models/user';

export async function getProfile(userId: string): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, first_name, last_name, email, code_roles(role_text)')
    .eq('id', userId)
    .single();

  if (error) throw new Error(error.message);

  const codeRoles = data.code_roles as any;
  const roleText = Array.isArray(codeRoles) ? codeRoles[0]?.role_text : codeRoles?.role_text;

  return {
    id: data.id,
    role: roleText as UserRole,
    firstName: data.first_name,
    lastName: data.last_name,
    email: data.email,
  };
}

export async function getEmailsByRole(role: UserRole): Promise<string[]> {
  const { data, error } = await supabase
    .from('profiles')
    .select('email, code_roles!inner(role_text)')
    .eq('code_roles.role_text', role);

  if (error) throw new Error(error.message);
  return data.map((row) => row.email);
}