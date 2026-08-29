import type {
  CodesProgramStatusDto,
  DuplicateProgramDayResultDto,
  DuplicateProgramWeekResultDto,
  ProgramDayDto,
  ProgramDayExerciseActualDto,
  ProgramDayExerciseDto,
  ProgramDayWithExercisesDto,
  ProgramWeekDto,
  ProgramWeekWithDaysDto,
  WorkoutProgramDetailDto,
  WorkoutProgramDto,
  WorkoutProgramSummaryDto,
} from '../../models';

export type GetProgramStatusesResponse = CodesProgramStatusDto[];
export type GetProgramsResponse = WorkoutProgramSummaryDto[];

export interface ProgramIdRequest { programId: number }
export interface WeekIdRequest { weekId: number }
export interface DayIdRequest { dayId: number }
export interface ExerciseIdRequest { exerciseId: number }
export interface ActualIdRequest { actualId: number }

export type GetProgramBlueprintResponse = WorkoutProgramDetailDto;
export type GetProgramResponse = WorkoutProgramDto;

export interface CreateProgramRequest {
  programName: string;
  isTemplate?: boolean;
}

export type CreateProgramResponse = WorkoutProgramDto;

export interface CopyProgramTemplateRequest {
  templateProgramId: number;
  programName?: string;
}

export interface CopyProgramTemplateResponse {
  programId: number;
  programName: string;
  sourceTemplateId: number;
}

export interface UpdateProgramRequest {
  programId: number;
  programName: string;
  isTemplate: boolean;
  programStatusCode: number;
}

export type GetWeeksResponse = ProgramWeekWithDaysDto[];
export type CreateWeekResponse = ProgramWeekDto;
export type DuplicateWeekResponse = DuplicateProgramWeekResultDto;
export type GetDaysResponse = ProgramDayWithExercisesDto[];
export type CreateDayResponse = ProgramDayDto;
export type DuplicateDayResponse = DuplicateProgramDayResultDto;
export type GetExercisesResponse = ProgramDayExerciseDto[];
export type CreateExerciseResponse = ProgramDayExerciseDto;

export interface UpdateExerciseRequest {
  exercise: ProgramDayExerciseDto;
}

export type GetActualsForDayResponse = ProgramDayExerciseActualDto[];
export type GetActualResponse = ProgramDayExerciseActualDto | null;
export type CreateActualSetResponse = ProgramDayExerciseActualDto;

export interface UpdateActualSetRequest {
  actual: ProgramDayExerciseActualDto;
}

export interface ProgramApi {
  getProgramStatuses(): Promise<GetProgramStatusesResponse>;
  getProgramBlueprint(request: ProgramIdRequest): Promise<GetProgramBlueprintResponse>;
  getPrograms(): Promise<GetProgramsResponse>;
  getProgram(request: ProgramIdRequest): Promise<GetProgramResponse>;
  createProgram(request: CreateProgramRequest): Promise<CreateProgramResponse>;
  copyProgramTemplate(request: CopyProgramTemplateRequest): Promise<CopyProgramTemplateResponse>;
  updateProgram(request: UpdateProgramRequest): Promise<void>;
  deleteProgram(request: ProgramIdRequest): Promise<void>;
  getWeeks(request: ProgramIdRequest): Promise<GetWeeksResponse>;
  createWeek(request: ProgramIdRequest): Promise<CreateWeekResponse>;
  duplicateWeek(request: WeekIdRequest): Promise<DuplicateWeekResponse>;
  deleteWeek(request: WeekIdRequest): Promise<void>;
  getDays(request: WeekIdRequest): Promise<GetDaysResponse>;
  createDay(request: WeekIdRequest): Promise<CreateDayResponse>;
  duplicateDay(request: DayIdRequest): Promise<DuplicateDayResponse>;
  deleteDay(request: DayIdRequest): Promise<void>;
  getExercises(request: DayIdRequest): Promise<GetExercisesResponse>;
  createExercise(request: DayIdRequest): Promise<CreateExerciseResponse>;
  updateExercise(request: UpdateExerciseRequest): Promise<void>;
  deleteExercise(request: ExerciseIdRequest): Promise<void>;
  getActualsForDay(request: DayIdRequest): Promise<GetActualsForDayResponse>;
  getActual(request: ExerciseIdRequest): Promise<GetActualResponse>;
  createActualSet(request: ExerciseIdRequest): Promise<CreateActualSetResponse>;
  updateActualSet(request: UpdateActualSetRequest): Promise<void>;
  deleteActualSet(request: ActualIdRequest): Promise<void>;
}
