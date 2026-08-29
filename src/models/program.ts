export interface CodesProgramStatusDto {
  programStatusCode: number;
  programStatusText: string;
}

export interface WorkoutProgramDto {
  programId: number;
  userId: string;
  programName: string;
  teamId: number | null;
  teamProgramId: number | null;
  isTemplate: boolean;
  coachUserId: string | null;
  programStatusCode: number;
  programStatusText: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;
}

export interface WorkoutProgramSummaryDto extends WorkoutProgramDto {
  weekCount: number;
  dayCount: number;
  exerciseCount: number;
}

export interface WorkoutProgramDetailDto extends WorkoutProgramDto {
  weeks: ProgramWeekWithDaysDto[];
}

export interface ProgramWeekDto {
  weekId: number;
  programId: number;
  weekNumber: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProgramWeekWithDaysDto extends ProgramWeekDto {
  days: ProgramDayWithExercisesDto[];
}

export interface ProgramDayDto {
  dayId: number;
  weekId: number;
  dayNumber: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProgramDayWithExercisesDto extends ProgramDayDto {
  exercises: ProgramDayExerciseWithWorkoutDto[];
}

export interface ProgramDayExerciseDto {
  exerciseId: number;
  dayId: number;
  workoutTypeCode: number | null;
  workoutCode: number | null;
  rpe: number | null;
  weightPercent: number | null;
  weight: number | null;
  comments: string | null;
  setAmount: number | null;
  repAmount: number | null;
  createdAt: string;
  updatedAt: string;
  updatedBy: string | null;
}

export interface ProgramDayExerciseWithWorkoutDto extends ProgramDayExerciseDto {
  workoutName: string;
}

export interface ProgramDayExerciseActualDto {
  actualId: number;
  exerciseId: number;
  userId: string;
  setNumber: number;

  actualRpe: number | null;
  actualWeight: number | null;
  actualPercent: number | null;
  actualReps: number | null;
  actualComments: string | null;
  updatedAt: string;
}

export interface DuplicateProgramWeekResultDto {
  weekId: number;
  programId: number;
  weekNumber: number;
  sourceWeekId: number;
}

export interface DuplicateProgramDayResultDto {
  dayId: number;
  weekId: number;
  dayNumber: number;
  sourceDayId: number;
}
