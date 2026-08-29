import { supabase } from '../../../lib/supabaseClient';
import type { WorkoutApi } from '../../contracts';

export const supabaseWorkoutApi: WorkoutApi = {
  async getWorkoutTypes() {
    const { data, error } = await supabase.rpc('get_workout_types');
    if (error) throw error;
    return data.map((row: { workout_type_code: number; workout_type_text: string }) => ({
      workoutTypeCode: row.workout_type_code,
      workoutTypeText: row.workout_type_text,
    }));
  },

  async createWorkoutType({ text }) {
    const { error } = await supabase.rpc('create_workout_type', { p_text: text });
    if (error) throw error;
  },

  async updateWorkoutType({ code, text }) {
    const { error } = await supabase.rpc('update_workout_type', { p_code: code, p_text: text });
    if (error) throw error;
  },

  async deleteWorkoutType({ code }) {
    const { error } = await supabase.rpc('delete_workout_type', { p_code: code });
    if (error) throw error;
  },

  async getWorkoutsByType({ typeCode }) {
    const { data, error } = await supabase.rpc('get_workouts_by_type', { p_type_code: typeCode });
    if (error) throw error;
    return data.map((row: {
      workout_code: number;
      workout_type_code: number;
      workout_text: string;
    }) => ({
      workoutCode: row.workout_code,
      workoutTypeCode: row.workout_type_code,
      workoutText: row.workout_text,
    }));
  },

  async createWorkout({ workoutTypeCode, text }) {
    const { error } = await supabase.rpc('create_workout', {
      p_workout_type_code: workoutTypeCode,
      p_text: text,
    });
    if (error) throw error;
  },

  async updateWorkout({ code, text }) {
    const { error } = await supabase.rpc('update_workout', { p_code: code, p_text: text });
    if (error) throw error;
  },

  async deleteWorkout({ code }) {
    const { error } = await supabase.rpc('delete_workout', { p_code: code });
    if (error) throw error;
  },
};
