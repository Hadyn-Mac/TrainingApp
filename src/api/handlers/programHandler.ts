import { apiBackend } from '../backend';
import { handleApiCall } from '../errors';
import type {
  ActualIdRequest,
  CopyProgramTemplateRequest,
  CreateProgramRequest,
  DayIdRequest,
  ExerciseIdRequest,
  ProgramIdRequest,
  UpdateActualSetRequest,
  UpdateExerciseRequest,
  UpdateProgramRequest,
  WeekIdRequest,
} from '../contracts';

const call = <T>(operation: () => Promise<T>, message: string) =>
  handleApiCall(operation, message);

export const programHandler = {
  getProgramStatuses: () =>
    call(() => apiBackend.program.getProgramStatuses(), 'Unable to load program statuses.'),
  getProgramBlueprint: (request: ProgramIdRequest) =>
    call(() => apiBackend.program.getProgramBlueprint(request), 'Unable to load the program layout.'),
  getPrograms: () =>
    call(() => apiBackend.program.getPrograms(), 'Unable to load programs.'),
  getProgram: (request: ProgramIdRequest) =>
    call(() => apiBackend.program.getProgram(request), 'Unable to load the program.'),
  createProgram: (request: CreateProgramRequest) =>
    call(() => apiBackend.program.createProgram(request), 'Unable to create the program.'),
  copyProgramTemplate: (request: CopyProgramTemplateRequest) =>
    call(
      () => apiBackend.program.copyProgramTemplate(request),
      'Unable to create a program from this template.',
    ),
  updateProgram: (request: UpdateProgramRequest) =>
    call(() => apiBackend.program.updateProgram(request), 'Unable to update the program.'),
  deleteProgram: (request: ProgramIdRequest) =>
    call(() => apiBackend.program.deleteProgram(request), 'Unable to delete the program.'),
  getWeeks: (request: ProgramIdRequest) =>
    call(() => apiBackend.program.getWeeks(request), 'Unable to load program weeks.'),
  createWeek: (request: ProgramIdRequest) =>
    call(() => apiBackend.program.createWeek(request), 'Unable to add the week.'),
  duplicateWeek: (request: WeekIdRequest) =>
    call(() => apiBackend.program.duplicateWeek(request), 'Unable to duplicate the week.'),
  deleteWeek: (request: WeekIdRequest) =>
    call(() => apiBackend.program.deleteWeek(request), 'Unable to delete the week.'),
  getDays: (request: WeekIdRequest) =>
    call(() => apiBackend.program.getDays(request), 'Unable to load training days.'),
  createDay: (request: WeekIdRequest) =>
    call(() => apiBackend.program.createDay(request), 'Unable to add the day.'),
  duplicateDay: (request: DayIdRequest) =>
    call(() => apiBackend.program.duplicateDay(request), 'Unable to duplicate the day.'),
  deleteDay: (request: DayIdRequest) =>
    call(() => apiBackend.program.deleteDay(request), 'Unable to delete the day.'),
  getExercises: (request: DayIdRequest) =>
    call(() => apiBackend.program.getExercises(request), 'Unable to load exercises.'),
  createExercise: (request: DayIdRequest) =>
    call(() => apiBackend.program.createExercise(request), 'Unable to add the exercise.'),
  updateExercise: (request: UpdateExerciseRequest) =>
    call(() => apiBackend.program.updateExercise(request), 'Unable to save the exercise.'),
  deleteExercise: (request: ExerciseIdRequest) =>
    call(() => apiBackend.program.deleteExercise(request), 'Unable to delete the exercise.'),
  getActualsForDay: (request: DayIdRequest) =>
    call(() => apiBackend.program.getActualsForDay(request), 'Unable to load workout records.'),
  getActual: (request: ExerciseIdRequest) =>
    call(() => apiBackend.program.getActual(request), 'Unable to load the workout record.'),
  createActualSet: (request: ExerciseIdRequest) =>
    call(() => apiBackend.program.createActualSet(request), 'Unable to add the set.'),
  updateActualSet: (request: UpdateActualSetRequest) =>
    call(() => apiBackend.program.updateActualSet(request), 'Unable to save the set.'),
  deleteActualSet: (request: ActualIdRequest) =>
    call(() => apiBackend.program.deleteActualSet(request), 'Unable to delete the set.'),
};
