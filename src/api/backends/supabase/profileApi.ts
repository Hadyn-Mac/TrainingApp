import { supabase } from '../../../lib/supabaseClient';
import type { UserRole } from '../../../models';
import type { ProfileApi } from '../../contracts';

interface ProfileRow {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email: string;
  code_roles: { role_text?: string } | { role_text?: string }[] | null;
}

export const supabaseProfileApi: ProfileApi = {
  async getProfile({ userId }) {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, first_name, last_name, email, code_roles(role_text)')
      .eq('id', userId)
      .single();
    if (error) throw error;

    const row = data as ProfileRow;
    const roles = row.code_roles;
    const roleText = Array.isArray(roles) ? roles[0]?.role_text : roles?.role_text;

    return {
      id: row.id,
      role: roleText as UserRole,
      firstName: row.first_name ?? undefined,
      lastName: row.last_name ?? undefined,
      email: row.email,
    };
  },

  async getEmailsByRole({ role }) {
    const { data, error } = await supabase
      .from('profiles')
      .select('email, code_roles!inner(role_text)')
      .eq('code_roles.role_text', role);
    if (error) throw error;
    return data.map((row) => row.email);
  },
};
