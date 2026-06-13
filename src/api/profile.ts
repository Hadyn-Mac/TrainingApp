import { supabase } from '../lib/supabaseClient';
import type { Profile } from '../models/user';

export async function getProfile(userId: string): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) throw new Error(error.message);
  return {
    id: data.id,
    role: data.role,
  };
}