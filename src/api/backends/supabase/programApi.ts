import { supabase } from '../../../lib/supabaseClient';
import type {
  ProgramApi,
  CopyProgramTemplateResponse,
  CreateActualSetResponse,
  CreateDayResponse,
  CreateExerciseResponse,
  CreateWeekResponse,
  GetDaysResponse,
  GetProgramBlueprintResponse,
  GetWeeksResponse,
  DuplicateDayResponse,
  DuplicateWeekResponse,
} from '../../contracts';
import type {
  ProgramDayExerciseActualDto,
  ProgramDayExerciseDto,
  WorkoutProgramDto,
  WorkoutProgramSummaryDto,
} from '../../../models';
import { supabaseAuthApi } from './authApi';

type DataRow = Record<string, unknown>;

function rows(data: unknown): DataRow[] {
  return Array.isArray(data) ? data as DataRow[] : [];
}

function mapProgram(row: DataRow): WorkoutProgramDto {
  return {
    programId: row.program_id as number,
    userId: row.user_id as string,
    programName: row.program_name as string,
    teamId: row.team_id as number | null,
    teamProgramId: row.team_program_id as number | null,
    isTemplate: row.is_template as boolean,
    coachUserId: row.coach_user_id as string | null,
    programStatusCode: row.program_status_code as number,
    programStatusText: row.program_status_text as string,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    createdBy: row.created_by as string | null,
    updatedBy: row.updated_by as string | null,
  };
}

function mapProgramSummary(row: DataRow): WorkoutProgramSummaryDto {
  return {
    ...mapProgram(row),
    weekCount: Number(row.week_count ?? 0),
    dayCount: Number(row.day_count ?? 0),
    exerciseCount: Number(row.exercise_count ?? 0),
  };
}

function mapExercise(row: DataRow): ProgramDayExerciseDto {
  return {
    exerciseId: row.exercise_id as number,
    dayId: row.day_id as number,
    workoutTypeCode: row.workout_type_code as number | null,
    workoutCode: row.workout_code as number | null,
    rpe: row.rpe as number | null,
    weightPercent: row.weight_percent as number | null,
    weight: row.weight as number | null,
    comments: row.comments as string | null,
    setAmount: row.set_amount as number | null,
    repAmount: row.rep_amount as number | null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    updatedBy: row.updated_by as string | null,
  };
}

function mapActual(row: DataRow): ProgramDayExerciseActualDto {
  return {
    actualId: row.actual_id as number,
    exerciseId: row.exercise_id as number,
    userId: row.user_id as string,
    setNumber: row.set_number as number,
    actualRpe: row.actual_rpe as number | null,
    actualWeight: row.actual_weight as number | null,
    actualPercent: row.actual_percent as number | null,
    actualReps: row.actual_reps as number | null,
    actualComments: row.actual_comments as string | null,
    updatedAt: row.updated_at as string,
  };
}

async function getUserId(): Promise<string> {
  return (await supabaseAuthApi.getAuthenticatedUser()).id;
}

export const supabaseProgramApi: ProgramApi = {
  async getProgramStatuses() {
    const { data, error } = await supabase.rpc('get_program_statuses');
    if (error) throw error;
    return rows(data).map((row) => ({
      programStatusCode: row.program_status_code as number,
      programStatusText: row.program_status_text as string,
    }));
  },

  async getProgramBlueprint({ programId }) {
    const { data, error } = await supabase.rpc('get_program_blueprint_tree', {
      p_program_id: programId,
    });
    if (error) throw error;
    return data as GetProgramBlueprintResponse;
  },

  async getPrograms() {
    const { data, error } = await supabase.rpc('get_program_summaries');
    if (error) throw error;
    return rows(data).map(mapProgramSummary);
  },

  async getProgram({ programId }) {
    const { data, error } = await supabase.rpc('get_program_by_id', {
      p_program_id: programId,
    });
    if (error) throw error;
    const program = rows(data)[0];
    if (!program) throw new Error('Program was not found.');
    return mapProgram(program);
  },

  async createProgram({ programName, isTemplate = false }) {
    const { data, error } = await supabase.rpc('create_program', {
      p_program_name: programName,
      p_is_template: isTemplate,
      p_user_id: await getUserId(),
    });
    if (error) throw error;
    const program = rows(data)[0];
    if (!program) throw new Error('Program creation returned no program.');
    return mapProgram(program);
  },

  async copyProgramTemplate({ templateProgramId, programName }) {
    const { data, error } = await supabase.rpc('copy_program_template', {
      p_template_program_id: templateProgramId,
      p_program_name: programName?.trim() || null,
    });
    if (error) throw error;
    if (!data || typeof data !== 'object' || !('programId' in data)) {
      throw new Error('Template copy returned no program.');
    }
    return data as unknown as CopyProgramTemplateResponse;
  },

  async updateProgram({ programId, programName, isTemplate, programStatusCode }) {
    const { error } = await supabase.rpc('update_program', {
      p_program_id: programId,
      p_program_name: programName,
      p_is_template: isTemplate,
      p_program_status_code: programStatusCode,
      p_user_id: await getUserId(),
    });
    if (error) throw error;
  },

  async deleteProgram({ programId }) {
    const { error } = await supabase.rpc('delete_program', { p_program_id: programId });
    if (error) throw error;
  },

  async getWeeks({ programId }) {
    const { data, error } = await supabase.rpc('get_weeks', { p_program_id: programId });
    if (error) throw error;
    return (data ?? []) as GetWeeksResponse;
  },

  async createWeek({ programId }) {
    const { data, error } = await supabase.rpc('create_week', { p_program_id: programId });
    if (error) throw error;
    return data as CreateWeekResponse;
  },

  async duplicateWeek({ weekId }) {
    const { data, error } = await supabase.rpc('duplicate_program_week', {
      p_week_id: weekId,
    });
    if (error) throw error;
    return data as DuplicateWeekResponse;
  },

  async deleteWeek({ weekId }) {
    const { error } = await supabase.rpc('delete_week', { p_week_id: weekId });
    if (error) throw error;
  },

  async getDays({ weekId }) {
    const { data, error } = await supabase.rpc('get_days', { p_week_id: weekId });
    if (error) throw error;
    return (data ?? []) as GetDaysResponse;
  },

  async createDay({ weekId }) {
    const { data, error } = await supabase.rpc('create_day', { p_week_id: weekId });
    if (error) throw error;
    return data as CreateDayResponse;
  },

  async duplicateDay({ dayId }) {
    const { data, error } = await supabase.rpc('duplicate_program_day', {
      p_day_id: dayId,
    });
    if (error) throw error;
    return data as DuplicateDayResponse;
  },

  async deleteDay({ dayId }) {
    const { error } = await supabase.rpc('delete_day', { p_day_id: dayId });
    if (error) throw error;
  },

  async getExercises({ dayId }) {
    const { data, error } = await supabase.rpc('get_exercises', { p_day_id: dayId });
    if (error) throw error;
    return rows(data).map(mapExercise);
  },

  async createExercise({ dayId }) {
    const { data, error } = await supabase.rpc('create_exercise', {
      p_day_id: dayId,
      p_user_id: await getUserId(),
    });
    if (error) throw error;
    return data as CreateExerciseResponse;
  },

  async updateExercise({ exercise }) {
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
      p_user_id: await getUserId(),
    });
    if (error) throw error;
  },

  async deleteExercise({ exerciseId }) {
    const { error } = await supabase.rpc('delete_exercise', { p_exercise_id: exerciseId });
    if (error) throw error;
  },

  async getActualsForDay({ dayId }) {
    const { data, error } = await supabase.rpc('get_actuals_for_day', {
      p_day_id: dayId,
      p_user_id: await getUserId(),
    });
    if (error) throw error;
    return rows(data).map(mapActual);
  },

  async getActual({ exerciseId }) {
    const { data, error } = await supabase.rpc('get_actual', {
      p_exercise_id: exerciseId,
      p_user_id: await getUserId(),
    });
    if (error) throw error;
    const actual = rows(data)[0];
    return actual ? mapActual(actual) : null;
  },

  async createActualSet({ exerciseId }) {
    const { data, error } = await supabase.rpc('create_actual_set', {
      p_exercise_id: exerciseId,
      p_user_id: await getUserId(),
    });
    if (error) throw error;
    return data as CreateActualSetResponse;
  },

  async updateActualSet({ actual }) {
    const { error } = await supabase.rpc('update_actual_set', {
      p_actual_id: actual.actualId,
      p_user_id: await getUserId(),
      p_actual_rpe: actual.actualRpe,
      p_actual_weight: actual.actualWeight,
      p_actual_percent: actual.actualPercent,
      p_actual_reps: actual.actualReps,
      p_actual_comments: actual.actualComments,
    });
    if (error) throw error;
  },

  async deleteActualSet({ actualId }) {
    const { error } = await supabase.rpc('delete_actual_set', {
      p_actual_id: actualId,
      p_user_id: await getUserId(),
    });
    if (error) throw error;
  },
};
