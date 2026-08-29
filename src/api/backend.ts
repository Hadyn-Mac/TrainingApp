import { supabaseAuthApi } from './backends/supabase/authApi';
import { supabaseProfileApi } from './backends/supabase/profileApi';
import { supabaseProgramApi } from './backends/supabase/programApi';
import { supabaseWorkoutApi } from './backends/supabase/workoutApi';
import type { AuthApi, ProfileApi, ProgramApi, WorkoutApi } from './contracts';

// This is the single composition point to replace when moving away from Supabase.
export const apiBackend: {
  auth: AuthApi;
  profile: ProfileApi;
  program: ProgramApi;
  workout: WorkoutApi;
} = {
  auth: supabaseAuthApi,
  profile: supabaseProfileApi,
  program: supabaseProgramApi,
  workout: supabaseWorkoutApi,
};
