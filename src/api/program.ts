import { supabase } from '../lib/supabaseClient';
import type {
  WorkoutProgramDto,
  ProgramWeekDto,
  ProgramDayDto,
  ProgramDayExerciseDto,
  CodesProgramStatusDto
} from '../models/program';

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

export async function getPrograms(): Promise<WorkoutProgramDto[]> {

  const { data, error } = await supabase
    .from('workout_program')
    .select(`
      *,
      codes_program_status (
        program_status_text
      )
    `)
    .order('program_id', { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return data.map(d => ({
    programId: d.program_id,
    userId: d.user_id,
    programName: d.program_name,
    teamId: d.team_id,
    teamProgramId: d.team_program_id,
    isTemplate: d.is_template,
    coachUserId: d.coach_user_id,
    programStatusCode: d.program_status_code,
    programStatusText:
      d.codes_program_status?.program_status_text ?? '',
    createdAt: d.created_at,
    updatedAt: d.updated_at,
    createdBy: d.created_by,
    updatedBy: d.updated_by
  }));
}

// api/program.ts

export async function getProgramById(
  programId: number
): Promise<WorkoutProgramDto> {

  const { data, error } =
    await supabase
      .from('workout_program')
      .select(`
        *,
        codes_program_status (
          program_status_text
        )
      `)
      .eq('program_id', programId)
      .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    programId: data.program_id,
    userId: data.user_id,
    programName: data.program_name,
    teamId: data.team_id,
    teamProgramId: data.team_program_id,
    isTemplate: data.is_template,
    coachUserId: data.coach_user_id,

    programStatusCode:
      data.program_status_code,

    programStatusText:
      data.codes_program_status
        ?.program_status_text ?? '',

    createdAt: data.created_at,
    updatedAt: data.updated_at,
    createdBy: data.created_by,
    updatedBy: data.updated_by,
  };
}

export async function createProgram(
  programName: string,
  isTemplate: boolean = false
): Promise<WorkoutProgramDto> {

  const {
    data: { user }
  } = await supabase.auth.getUser();

  const { data, error } =
    await supabase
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

  if (error) {
    throw new Error(error.message);
  }

  return {
    programId: data.program_id,
    userId: data.user_id,
    programName: data.program_name,
    teamId: data.team_id,
    teamProgramId: data.team_program_id,
    isTemplate: data.is_template,
    coachUserId: data.coach_user_id,

    programStatusCode:
      data.program_status_code,

    programStatusText:
      data.codes_program_status
        ?.program_status_text ?? '',

    createdAt: data.created_at,
    updatedAt: data.updated_at,
    createdBy: data.created_by,
    updatedBy: data.updated_by
  };
}

export async function updateProgram(programId: number, programName: string, isTemplate: boolean, programStatusCode: number): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase
    .from('workout_program')
    .update({
      program_name: programName,
      is_template: isTemplate,
      program_status_code: programStatusCode,
      updated_by: user!.id
    })
    .eq('program_id', programId);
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

export async function getWeeks(programId: number): Promise<ProgramWeekDto[]> {
  const { data, error } = await supabase
    .from('program_week')
    .select('*')
    .eq('program_id', programId)
    .order('week_number', { ascending: true });
  if (error) throw new Error(error.message);
  return data.map(d => ({
    weekId: d.week_id,
    programId: d.program_id,
    weekNumber: d.week_number,
    createdAt: d.created_at,
    updatedAt: d.updated_at
  }));
}

export async function createWeek(programId: number, weekNumber: number): Promise<ProgramWeekDto> {
  const { data, error } = await supabase
    .from('program_week')
    .insert({ program_id: programId, week_number: weekNumber })
    .select()
    .single();
  if (error) throw new Error(error.message);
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

export async function getDays(weekId: number): Promise<ProgramDayDto[]> {
  const { data, error } = await supabase
    .from('program_day')
    .select('*')
    .eq('week_id', weekId)
    .order('day_number', { ascending: true });
  if (error) throw new Error(error.message);
  return data.map(d => ({
    dayId: d.day_id,
    programId: d.program_id,
    weekId: d.week_id,
    dayNumber: d.day_number,
    createdAt: d.created_at,
    updatedAt: d.updated_at
  }));
}

export async function createDay(programId: number, weekId: number, dayNumber: number): Promise<ProgramDayDto> {
  const { data, error } = await supabase
    .from('program_day')
    .insert({ program_id: programId, week_id: weekId, day_number: dayNumber })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return {
    dayId: data.day_id,
    programId: data.program_id,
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
  return data.map(d => ({
    exerciseId: d.exercise_id,
    programId: d.program_id,
    weekId: d.week_id,
    dayId: d.day_id,
    workoutTypeCode: d.workout_type_code,
    workoutCode: d.workout_code,
    rpe: d.rpe,
    weightPercent: d.weight_percent,
    weight: d.weight,
    comments: d.comments,
    setAmount: d.set_amount,
    repAmount: d.rep_amount,
    actualRpe: d.actual_rpe,
    actualWeight: d.actual_weight,
    actualPercent: d.actual_percent,
    actualSets: d.actual_sets,
    actualReps: d.actual_reps,
    actualComments: d.actual_comments,
    customWorkout: d.custom_workout,
    customWorkoutType: d.custom_workout_type,
    createdAt: d.created_at,
    updatedAt: d.updated_at,
    updatedBy: d.updated_by
  }));
}

export async function createExercise(exercise: Omit<ProgramDayExerciseDto, 'exerciseId' | 'createdAt' | 'updatedAt' | 'updatedBy'>): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase
    .from('program_day_exercise')
    .insert({
      program_id: exercise.programId,
      week_id: exercise.weekId,
      day_id: exercise.dayId,
      workout_type_code: exercise.workoutTypeCode,
      workout_code: exercise.workoutCode,
      rpe: exercise.rpe,
      weight_percent: exercise.weightPercent,
      weight: exercise.weight,
      comments: exercise.comments,
      set_amount: exercise.setAmount,
      rep_amount: exercise.repAmount,
      actual_rpe: exercise.actualRpe,
      actual_weight: exercise.actualWeight,
      actual_percent: exercise.actualPercent,
      actual_sets: exercise.actualSets,
      actual_reps: exercise.actualReps,
      actual_comments: exercise.actualComments,
      updated_by: user!.id
    });
  if (error) throw new Error(error.message);
}

export async function updateExercisePlanned(exercise: ProgramDayExerciseDto): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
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

export async function updateExerciseActuals(exercise: ProgramDayExerciseDto): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser();
  const { error } = await supabase
    .from('program_day_exercise')
    .update({
      actual_rpe: exercise.actualRpe,
      actual_weight: exercise.actualWeight,
      actual_percent: exercise.actualPercent,
      actual_sets: exercise.actualSets,
      actual_reps: exercise.actualReps,
      actual_comments: exercise.actualComments,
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