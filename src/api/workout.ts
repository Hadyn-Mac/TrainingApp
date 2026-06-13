import { supabase } from '../lib/supabaseClient';
import type { CodesWorkoutDto, CodesWorkoutTypeDto } from '../models';

export async function getWorkoutTypes(): Promise<CodesWorkoutTypeDto[]> {
  const { data, error } = await supabase.rpc('get_workout_types');
  if (error) throw new Error(error.message);
  return data.map((d: any) => ({
    workoutTypeCode: d.workout_type_code,
    workoutTypeText: d.workout_type_text,
  }));
}

export async function createWorkoutType(text: string): Promise<void> {
  const { error } = await supabase.rpc('create_workout_type', { p_text: text });
  if (error) throw new Error(error.message);
}

export async function updateWorkoutType(code: number, text: string): Promise<void> {
  const { error } = await supabase.rpc('update_workout_type', { p_code: code, p_text: text });
  if (error) throw new Error(error.message);
}

export async function deleteWorkoutType(code: number): Promise<void> {
  const { error } = await supabase.rpc('delete_workout_type', { p_code: code });
  if (error) throw new Error(error.message);
}

export async function getWorkoutsByType(typeCode: number): Promise<CodesWorkoutDto[]> {
  const { data, error } = await supabase.rpc('get_workouts_by_type', { p_type_code: typeCode });
  if (error) throw new Error(error.message);
  return data.map((d: any) => ({
    workoutCode: d.workout_code,
    workoutTypeCode: d.workout_type_code,
    workoutText: d.workout_text,
  }));
}

export async function createWorkout(workoutTypeCode: number, text: string): Promise<void> {
  const { error } = await supabase.rpc('create_workout', { p_workout_type_code: workoutTypeCode, p_text: text });
  if (error) throw new Error(error.message);
}

export async function updateWorkout(code: number, text: string): Promise<void> {
  const { error } = await supabase.rpc('update_workout', { p_code: code, p_text: text });
  if (error) throw new Error(error.message);
}

export async function deleteWorkout(code: number): Promise<void> {
  const { error } = await supabase.rpc('delete_workout', { p_code: code });
  if (error) throw new Error(error.message);
}