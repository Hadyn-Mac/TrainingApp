import { supabase } from '../lib/supabaseClient';
import type { CodesWorkoutDto, CodesWorkoutTypeDto } from '../models';

export async function getWorkoutTypes(): Promise<CodesWorkoutTypeDto[]> {
  const { data, error } = await supabase.from('workout_type').select('*').order('workout_type_code', { ascending: true });
  if (error) throw new Error(error.message);
  return data.map(d => ({
    workoutTypeCode: d.workout_type_code,
    workoutTypeText: d.workout_type_text
  }));
}

export async function createWorkoutType(text: string): Promise<void> {
  const { error } = await supabase.from('workout_type').insert({ workout_type_text: text });
  if (error) throw new Error(error.message);
}

export async function updateWorkoutType(code: number, text: string): Promise<void> {
  const { error } = await supabase.from('workout_type').update({ workout_type_text: text }).eq('workout_type_code', code);
  if (error) throw new Error(error.message);
}

export async function deleteWorkoutType(code: number): Promise<void> {
  const { error } = await supabase.from('workout_type').delete().eq('workout_type_code', code);
  if (error) throw new Error(error.message);
}

export async function getWorkoutsByType(typeCode: number): Promise<CodesWorkoutDto[]> {
  const { data, error } = await supabase.from('workout').select('*').eq('workout_type_code', typeCode);
  if (error) throw new Error(error.message);
  return data.map(d => ({
    workoutCode: d.workout_code,
    workoutTypeCode: d.workout_type_code,
    workoutText: d.workout_text
  }));
}

export async function createWorkout(workoutTypeCode: number, text: string): Promise<void> {
  const { error } = await supabase.from('workout').insert({ workout_type_code: workoutTypeCode, workout_text: text });
  if (error) throw new Error(error.message);
}

export async function updateWorkout(code: number, text: string): Promise<void> {
  const { error } = await supabase.from('workout').update({ workout_text: text }).eq('workout_code', code);
  if (error) throw new Error(error.message);
}

export async function deleteWorkout(code: number): Promise<void> {
  const { error } = await supabase.from('workout').delete().eq('workout_code', code);
  if (error) throw new Error(error.message);
}