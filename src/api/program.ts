import { supabase } from '../lib/supabaseClient';
import type {
  WorkoutProgramDto,
  ProgramWeekDto,
  ProgramWeekWithDaysDto,
  ProgramDayDto,
  ProgramDayExerciseDto,
  ProgramDayExerciseActualDto,
  CodesProgramStatusDto,
  ProgramDayWithExercisesDto,
  ProgramDayExerciseWithWorkoutDto,
  WorkoutProgramDetailDto,
} from '../models/program';

import * as authService from './auth';

// ── Program Statuses ──────────────────────────────────────

export async function getProgramStatuses(): Promise<CodesProgramStatusDto[]> {
  const { data, error } = await supabase.rpc('get_program_statuses');
  if (error) throw new Error(error.message);
  return data.map((d: any) => ({
    programStatusCode: d.program_status_code,
    programStatusText: d.program_status_text,
  }));
}

// ── Programs ──────────────────────────────────────────────

// Returns WorkoutProgramDetailDto (camelCase keys direct from JSONB)
export async function getProgramBlueprintTree(programId: number): Promise<WorkoutProgramDetailDto> {
  const { data, error } = await supabase.rpc('get_program_blueprint_tree', { p_program_id: programId });
  if (error) throw new Error(error.message);
  return data as WorkoutProgramDetailDto;
}

export async function getPrograms(): Promise<WorkoutProgramDto[]> {
  const user = await authService.checkAuth();
  const { data, error } = await supabase.rpc('get_programs', { p_user_id: user.id });
  if (error) throw new Error(error.message);
  return (data as any[]).map(mapProgram);
}

export async function getProgramById(programId: number): Promise<WorkoutProgramDto> {
  const { data, error } = await supabase.rpc('get_program_by_id', { p_program_id: programId });
  if (error) throw new Error(error.message);
  return mapProgram((data as any[])[0]);
}

export async function createProgram(
  programName: string,
  isTemplate: boolean = false
): Promise<WorkoutProgramDto> {
  const user = await authService.checkAuth();
  const { data, error } = await supabase.rpc('create_program', {
    p_program_name: programName,
    p_is_template: isTemplate,
    p_user_id: user.id,
  });
  if (error) throw new Error(error.message);
  return mapProgram((data as any[])[0]);
}

export async function updateProgram(
  programId: number,
  programName: string,
  isTemplate: boolean,
  programStatusCode: number
): Promise<void> {
  const user = await authService.checkAuth();
  const { error } = await supabase.rpc('update_program', {
    p_program_id: programId,
    p_program_name: programName,
    p_is_template: isTemplate,
    p_program_status_code: programStatusCode,
    p_user_id: user.id,
  });
  if (error) throw new Error(error.message);
}

export async function deleteProgram(programId: number): Promise<void> {
  const { error } = await supabase.rpc('delete_program', { p_program_id: programId });
  if (error) throw new Error(error.message);
}

// ── Weeks ─────────────────────────────────────────────────
// get_weeks / create_week return JSONB (camelCase keys) — no row mapping needed.

export async function getWeeks(programId: number): Promise<ProgramWeekWithDaysDto[]> {
  const { data, error } = await supabase.rpc('get_weeks', { p_program_id: programId });
  if (error) throw new Error(error.message);
  return (data ?? []) as ProgramWeekWithDaysDto[];
}

export async function createWeek(programId: number): Promise<ProgramWeekDto> {
  const { data, error } = await supabase.rpc('create_week', { p_program_id: programId });
  if (error) throw new Error(error.message);
  return data as ProgramWeekDto;
}

export async function deleteWeek(weekId: number): Promise<void> {
  const { error } = await supabase.rpc('delete_week', { p_week_id: weekId });
  if (error) throw new Error(error.message);
}

// ── Days ──────────────────────────────────────────────────
// get_days / create_day return JSONB (camelCase keys) — no row mapping needed.

export async function getDays(weekId: number): Promise<ProgramDayWithExercisesDto[]> {
  const { data, error } = await supabase.rpc('get_days', { p_week_id: weekId });
  if (error) throw new Error(error.message);
  return (data ?? []) as ProgramDayWithExercisesDto[];
}

export async function createDay(weekId: number): Promise<ProgramDayDto> {
  const { data, error } = await supabase.rpc('create_day', { p_week_id: weekId });
  if (error) throw new Error(error.message);
  return data as ProgramDayDto;
}

export async function deleteDay(dayId: number): Promise<void> {
  const { error } = await supabase.rpc('delete_day', { p_day_id: dayId });
  if (error) throw new Error(error.message);
}

// ── Exercises ─────────────────────────────────────────────

export async function getExercises(dayId: number): Promise<ProgramDayExerciseDto[]> {
  const { data, error } = await supabase.rpc('get_exercises', { p_day_id: dayId });
  if (error) throw new Error(error.message);
  return (data as any[]).map(mapExercise);
}

// create_exercise returns JSONB (camelCase keys) — cast directly.
export async function createExercise(dayId: number): Promise<ProgramDayExerciseDto> {
  const user = await authService.checkAuth();
  const { data, error } = await supabase.rpc('create_exercise', {
    p_day_id: dayId,
    p_user_id: user.id,
  });
  if (error) throw new Error(error.message);
  return data as ProgramDayExerciseDto;
}

export async function updateExercise(exercise: ProgramDayExerciseDto): Promise<void> {
  const user = await authService.checkAuth();
  const { error } = await supabase.rpc('update_exercise', {
    p_exercise_id: exercise.exerciseId,
    p_workout_type_code: exercise.workoutTypeCode,
    p_workout_code: exercise.workoutCode,
    p_rpe: exercise.rpe,
    p_weight_percent: exercise.weightPercent,
    p_weight: exercise.weight,
    p_comments: exercise.comments,
    p_set_amount: exercise.setAmount,
    p_rep_amount: exercise.repAmount,
    p_user_id: user.id,
  });
  if (error) throw new Error(error.message);
}

export async function deleteExercise(exerciseId: number): Promise<void> {
  const { error } = await supabase.rpc('delete_exercise', { p_exercise_id: exerciseId });
  if (error) throw new Error(error.message);
}

// ── Exercise Actuals ──────────────────────────────────────

export async function getActualsForDay(dayId: number): Promise<ProgramDayExerciseActualDto[]> {
  const user = await authService.checkAuth();
  const { data, error } = await supabase.rpc('get_actuals_for_day', {
    p_day_id: dayId,
    p_user_id: user.id,
  });
  if (error) throw new Error(error.message);
  return (data as any[]).map(mapActual);
}

export async function getActual(exerciseId: number): Promise<ProgramDayExerciseActualDto | null> {
  const user = await authService.checkAuth();
  const { data, error } = await supabase.rpc('get_actual', {
    p_exercise_id: exerciseId,
    p_user_id: user.id,
  });
  if (error) throw new Error(error.message);
  const rows = data as any[];
  return rows.length ? mapActual(rows[0]) : null;
}

// create_actual_set returns JSONB (camelCase keys) — cast directly.
export async function createActualSet(exerciseId: number): Promise<ProgramDayExerciseActualDto> {
  const user = await authService.checkAuth();
  const { data, error } = await supabase.rpc('create_actual_set', {
    p_exercise_id: exerciseId,
    p_user_id: user.id,
  });
  if (error) throw new Error(error.message);
  return data as ProgramDayExerciseActualDto;
}

export async function updateActualSet(actual: ProgramDayExerciseActualDto): Promise<void> {
  const user = await authService.checkAuth();
  const { error } = await supabase.rpc('update_actual_set', {
    p_actual_id: actual.actualId,
    p_user_id: user.id,
    p_actual_rpe: actual.actualRpe,
    p_actual_weight: actual.actualWeight,
    p_actual_percent: actual.actualPercent,
    p_actual_reps: actual.actualReps,
    p_actual_comments: actual.actualComments,
  });
  if (error) throw new Error(error.message);
}

export async function deleteActualSet(actualId: number): Promise<void> {
  const user = await authService.checkAuth();
  const { error } = await supabase.rpc('delete_actual_set', {
    p_actual_id: actualId,
    p_user_id: user.id,
  });
  if (error) throw new Error(error.message);
}

// ── Private mappers (snake_case rows → camelCase DTOs) ────
// Only used for functions that return RETURNS TABLE (snake_case columns).
// Functions returning JSONB already emit camelCase and are cast directly above.

function mapProgram(d: any): WorkoutProgramDto {
  return {
    programId: d.program_id,
    userId: d.user_id,
    programName: d.program_name,
    teamId: d.team_id,
    teamProgramId: d.team_program_id,
    isTemplate: d.is_template,
    coachUserId: d.coach_user_id,
    programStatusCode: d.program_status_code,
    programStatusText: d.program_status_text,
    createdAt: d.created_at,
    updatedAt: d.updated_at,
    createdBy: d.created_by,
    updatedBy: d.updated_by,
  };
}

function mapExercise(d: any): ProgramDayExerciseDto {
  return {
    exerciseId: d.exercise_id,
    dayId: d.day_id,
    workoutTypeCode: d.workout_type_code,
    workoutCode: d.workout_code,
    rpe: d.rpe,
    weightPercent: d.weight_percent,
    weight: d.weight,
    comments: d.comments,
    setAmount: d.set_amount,
    repAmount: d.rep_amount,
    createdAt: d.created_at,
    updatedAt: d.updated_at,
    updatedBy: d.updated_by,
  };
}

function mapActual(d: any): ProgramDayExerciseActualDto {
  return {
    actualId: d.actual_id,
    exerciseId: d.exercise_id,
    userId: d.user_id,
    setNumber: d.set_number,
    actualRpe: d.actual_rpe,
    actualWeight: d.actual_weight,
    actualPercent: d.actual_percent,
    actualReps: d.actual_reps,
    actualComments: d.actual_comments,
    updatedAt: d.updated_at,
  };
}