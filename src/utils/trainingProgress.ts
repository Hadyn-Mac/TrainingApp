import type {
  ProgramDayExerciseActualDto,
  ProgramDayWithExercisesDto,
} from '../models';

export interface DayExerciseCompletion {
  completedExercises: number;
  totalExercises: number;
}

export function getDayExerciseCompletion(
  day: ProgramDayWithExercisesDto,
  actuals: ProgramDayExerciseActualDto[],
): DayExerciseCompletion {
  const completedExercises = day.exercises.filter((exercise) => {
    const loggedSets = actuals.filter(
      (actual) => actual.exerciseId === exercise.exerciseId,
    ).length;
    return Boolean(exercise.setAmount && loggedSets >= exercise.setAmount);
  }).length;

  return {
    completedExercises,
    totalExercises: day.exercises.length,
  };
}
