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
  WorkoutProgramDetailDto
} from '../models/program';

import * as authApi from '../api/auth';

// ── Program Statuses ──────────────────────────────────────

export async function getProgramStatuses(): Promise<CodesProgramStatusDto[]> {
  const { data, error } = await supabase
    .from('codes_program_status')
    .select('*')
    .order('program_status_code', { ascending: true });
  if (error) throw new Error(error.message);
  return data.map(d => ({
    programStatusCode: d.program_status_code,
    programStatusText: d.program_status_text
  }));
}

// ── Programs ──────────────────────────────────────────────

export async function getProgramBlueprintTree(programId: number): Promise<WorkoutProgramDetailDto> {
  const { data, error } = await supabase
    .from('workout_program')
    .select(`
      *,
      codes_program_status (
        program_status_text
      ),
      program_week (
        *,
        program_day (
          *,
          program_day_exercise (
            *,
            workout (
              workout_text
            )
          )
        )
      )
    `)
    .eq('program_id', programId)
    .order('week_number', { foreignTable: 'program_week', ascending: true })
    .order('day_number', { foreignTable: 'program_week.program_day', ascending: true })
    .single();

  if (error) throw new Error(error.message);
  return mapProgramDetailTree(data);
}

export async function getPrograms(): Promise<WorkoutProgramDto[]> {

  const user = await authApi.CheckAuth();

  const { data, error } = await supabase
    .from('workout_program')
    .select(`
      *,
      codes_program_status (
        program_status_text
      )
    `)
    .eq('user_id', user.id) // <-- Replace 'user_id' with your actual foreign key column name
    .order('program_id', { ascending: true });
  if (error) throw new Error(error.message);
  return data.map(mapProgram);
}

export async function getProgramById(programId: number): Promise<WorkoutProgramDto> {
  const { data, error } = await supabase
    .from('workout_program')
    .select(`
      *,
      codes_program_status (
        program_status_text
      )
    `)
    .eq('program_id', programId)
    .single();
  if (error) throw new Error(error.message);
  return mapProgram(data);
}

export async function createProgram(
  programName: string,
  isTemplate: boolean = false
): Promise<WorkoutProgramDto> {
  const user = await authApi.CheckAuth();
  const { data, error } = await supabase
    .from('workout_program')
    .insert({
      program_name: programName,
      is_template: isTemplate,
      user_id: user!.id,
      program_status_code: 1,
      created_by: user!.id,
      updated_by: user!.id
    })
    .select(`
      *,
      codes_program_status (
        program_status_text
      )
    `)
    .single();
  if (error) throw new Error(error.message);
  return mapProgram(data);
}

export async function updateProgram(
  programId: number,
  programName: string,
  isTemplate: boolean,
  programStatusCode: number
): Promise<void> {
  const user = await authApi.CheckAuth();
  const { error } = await supabase
    .from('workout_program')
    .update({
      program_name: programName,
      is_template: isTemplate,
      program_status_code: programStatusCode,
      updated_by: user!.id
    })
    .eq('program_id', programId)
    .eq('user_id', user.id);
  if (error) throw new Error(error.message);
}

export async function deleteProgram(programId: number): Promise<void> {
  const { error } = await supabase
    .from('workout_program')
    .delete()
    .eq('program_id', programId);
  if (error) throw new Error(error.message);
}

// ── Weeks ─────────────────────────────────────────────────

export async function getWeeks(programId: number): Promise<ProgramWeekWithDaysDto[]> {
  const { data, error } = await supabase
    .from('program_week')
    .select(`
      *,
      days:program_day(*)
    `) // This pulls the actual day rows from the database
    .eq('program_id', programId)
    .order('week_number', { ascending: true })
    .order('day_number', { foreignTable: 'program_day', ascending: true });

  if (error) throw new Error(error.message);

  return data.map(week => ({
    weekId: week.week_id,
    programId: week.program_id,
    weekNumber: week.week_number,
    createdAt: week.created_at,
    updatedAt: week.updated_at,
    // This part fills the 'days' array defined in your extended interface
    days: (week.days || []).map((d: any) => ({
      dayId: d.day_id,
      weekId: d.week_id,
      dayNumber: d.day_number,
      createdAt: d.created_at,
      updatedAt: d.updated_at,
      exercises: [] // Matches ProgramDayWithExercisesDto
    }))
  }));
}

export async function createWeek(
  programId: number
): Promise<ProgramWeekDto> {

  const { data: latestWeek } = await supabase
    .from('program_week')
    .select('week_number')
    .eq('program_id', programId)
    .order('week_number', { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextWeekNumber =
    (latestWeek?.week_number ?? 0) + 1;

  const { data, error } = await supabase
    .from('program_week')
    .insert({
      program_id: programId,
      week_number: nextWeekNumber
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    weekId: data.week_id,
    programId: data.program_id,
    weekNumber: data.week_number,
    createdAt: data.created_at,
    updatedAt: data.updated_at
  };
}

export async function deleteWeek(weekId: number): Promise<void> {
  const { error } = await supabase
    .from('program_week')
    .delete()
    .eq('week_id', weekId);
  if (error) throw new Error(error.message);
}

// ── Days ──────────────────────────────────────────────────

export async function getDays(weekId: number): Promise<ProgramDayWithExercisesDto[]> {
  const { data, error } = await supabase
    .from('program_day')
    .select(`
      *,
      exercises:program_day_exercise(
        *,
        workout:workout(workout_text) 
      )
    `)
    .eq('week_id', weekId)
    .order('day_number', { ascending: true })
    .order('exercise_id', { foreignTable: 'program_day_exercise', ascending: true });

  if (error) throw new Error(error.message);

  return data.map(d => ({
    dayId: d.day_id,
    weekId: d.week_id,
    dayNumber: d.day_number,
    createdAt: d.created_at,
    updatedAt: d.updated_at,
    exercises: (d.exercises || []).map((ex: any): ProgramDayExerciseWithWorkoutDto => ({
      ...ex, // This spreads all original exercise fields
      exerciseId: ex.exercise_id,
      dayId: ex.day_id,
      workoutTypeCode: ex.workout_type_code,
      workoutCode: ex.workout_code,
      // Map the joined text to our new property
      workoutName: ex.workout?.workout_text || `Movement ${ex.workout_code}`,
      rpe: ex.rpe,
      weightPercent: ex.weight_percent,
      setAmount: ex.set_amount,
      repAmount: ex.rep_amount,
    }))
  }));
}

export async function createDay(
  weekId: number
): Promise<ProgramDayDto> {

  const { data: latestDay } = await supabase
    .from('program_day')
    .select('day_number')
    .eq('week_id', weekId)
    .order('day_number', { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextDayNumber =
    (latestDay?.day_number ?? 0) + 1;

  const { data, error } = await supabase
    .from('program_day')
    .insert({
      week_id: weekId,
      day_number: nextDayNumber
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    dayId: data.day_id,
    weekId: data.week_id,
    dayNumber: data.day_number,
    createdAt: data.created_at,
    updatedAt: data.updated_at
  };
}

export async function deleteDay(dayId: number): Promise<void> {
  const { error } = await supabase
    .from('program_day')
    .delete()
    .eq('day_id', dayId);
  if (error) throw new Error(error.message);
}

// ── Exercises ─────────────────────────────────────────────

export async function getExercises(dayId: number): Promise<ProgramDayExerciseDto[]> {
  const { data, error } = await supabase
    .from('program_day_exercise')
    .select('*')
    .eq('day_id', dayId)
    .order('exercise_id', { ascending: true });
  if (error) throw new Error(error.message);
  return data.map(mapExercise);
}

export async function createExercise(dayId: number): Promise<ProgramDayExerciseDto> {
  const user = await authApi.CheckAuth();

  const { data, error } = await supabase
    .from('program_day_exercise')
    .insert({
      day_id: dayId,
      updated_by: user.id
      // Note: workout_type_code, rpe, weight, set_amount, etc., will 
      // automatically insert as NULL or use your DB defaults!
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return mapExercise(data);
}

export async function updateExercise(exercise: ProgramDayExerciseDto): Promise<void> {
  const user = await authApi.CheckAuth();
  const { error } = await supabase
    .from('program_day_exercise')
    .update({
      workout_type_code: exercise.workoutTypeCode,
      workout_code: exercise.workoutCode,
      rpe: exercise.rpe,
      weight_percent: exercise.weightPercent,
      weight: exercise.weight,
      comments: exercise.comments,
      set_amount: exercise.setAmount,
      rep_amount: exercise.repAmount,
      updated_by: user!.id
    })
    .eq('exercise_id', exercise.exerciseId);
  if (error) throw new Error(error.message);
}

export async function deleteExercise(exerciseId: number): Promise<void> {
  const { error } = await supabase
    .from('program_day_exercise')
    .delete()
    .eq('exercise_id', exerciseId);
  if (error) throw new Error(error.message);
}

// ── Exercise Actuals ──────────────────────────────────────
// One row per (exercise_id, user_id) — created on assignment, updated in place.

export async function getActualsForDay(dayId: number): Promise<ProgramDayExerciseActualDto[]> {
  const user = await authApi.CheckAuth();

  const { data, error } = await supabase
    .from('program_day_exercise_actual')
    .select(`
      *,
      program_day_exercise!inner (
        day_id
      )
    `)
    .eq('user_id', user.id)
    .eq('program_day_exercise.day_id', dayId)
    .order('set_number', { ascending: true });

  if (error) throw new Error(error.message);

  // Return a flat array of mapped rows: ProgramDayExerciseActualDto[]
  return data.map(mapActual);
}

export async function getActual(exerciseId: number): Promise<ProgramDayExerciseActualDto | null> {
  const user = await authApi.CheckAuth();
  const { data, error } = await supabase
    .from('program_day_exercise_actual')
    .select('*')
    .eq('exercise_id', exerciseId)
    .eq('user_id', user!.id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data ? mapActual(data) : null;
}

export async function createActualSet(
  exerciseId: number
): Promise<ProgramDayExerciseActualDto> {
  const user = await authApi.CheckAuth();

  const { data: sets, error: latestSetError } = await supabase
    .from('program_day_exercise_actual')
    .select('set_number')
    .eq('exercise_id', exerciseId)
    .eq('user_id', user!.id)
    .order('set_number', { ascending: false })
    .limit(1); // <-- Safe for any number of existing rows!

  if (latestSetError) throw new Error(latestSetError.message);

  // If array has a row, use it; otherwise default to 0
  const latestSetNumber = sets && sets.length > 0 ? sets[0].set_number : 0;
  const nextSetNumber = latestSetNumber + 1;

  // 3. Insert a new row for this set with the correct set number 
  const { data, error } = await supabase
    .from('program_day_exercise_actual')
    .insert({
      exercise_id: exerciseId,
      user_id: user.id,
      set_number: nextSetNumber
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  return mapActual(data);
}

export async function updateActualSet(actual: ProgramDayExerciseActualDto): Promise<void> {
  // 1. Securely verify the logged-in user session
  const user = await authApi.CheckAuth();

  const { error } = await supabase
    .from('program_day_exercise_actual')
    .update({
      actual_rpe: actual.actualRpe,
      actual_weight: actual.actualWeight,
      actual_percent: actual.actualPercent,
      actual_reps: actual.actualReps,
      actual_comments: actual.actualComments,
      updated_at: new Date().toISOString()
    })
    // 2. Lock down the match constraint: Both the actual_id AND the user_id must match
    .eq('actual_id', actual.actualId)
    .eq('user_id', user.id);

  if (error) throw new Error(error.message);
}

export async function deleteActualSet(actualId: number): Promise<void> {
  const user = await authApi.CheckAuth();
  const { error } = await supabase
    .from('program_day_exercise_actual')
    .delete()
    .eq('actual_id', actualId)
    .eq('user_id', user!.id);
  if (error) throw new Error(error.message);
}

// ── Private mappers ───────────────────────────────────────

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
    programStatusText: d.codes_program_status?.program_status_text ?? '',
    createdAt: d.created_at,
    updatedAt: d.updated_at,
    createdBy: d.created_by,
    updatedBy: d.updated_by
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
    updatedBy: d.updated_by
  };
}

function mapActual(d: any): ProgramDayExerciseActualDto {
  return {
    actualId: d.actual_id,
    exerciseId: d.exercise_id,
    userId: d.user_id,
    actualRpe: d.actual_rpe,
    actualWeight: d.actual_weight,
    actualPercent: d.actual_percent,
    setNumber: d.set_number,
    actualReps: d.actual_reps,
    actualComments: d.actual_comments,
    updatedAt: d.updated_at
  };
}

function mapProgramDetailTree(d: any): WorkoutProgramDetailDto {
  return {
    ...mapProgram(d),
    weeks: (d.program_week || []).map((w: any) => ({
      weekId: w.week_id,
      programId: w.program_id,
      weekOrder: w.week_number,
      createdAt: w.created_at,
      days: (w.program_day || []).map((day: any) => ({
        dayId: day.day_id,
        weekId: day.week_id,
        dayOrder: day.day_number,
        createdAt: day.created_at,
        exercises: (day.program_day_exercise || []).map((ex: any) => ({
          ...mapExercise(ex),
          exerciseId: ex.exercise_id,
          dayId: ex.day_id,
          workoutTypeCode: ex.workout_type_code,
          workoutCode: ex.workout_code,
          rpe: ex.rpe,
          weightPercent: ex.weight_percent,
          setAmount: ex.set_amount,
          repAmount: ex.rep_amount,
          workoutName: ex.workout?.workout_text || `Movement ${ex.workout_code || ''}`,
          actuals: []
        }))
      }))
    }))
  };
}