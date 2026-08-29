import { apiBackend } from '../backend';
import { handleApiCall } from '../errors';
import type {
  CreateWorkoutRequest,
  CreateWorkoutTypeRequest,
  DeleteWorkoutRequest,
  DeleteWorkoutTypeRequest,
  GetWorkoutsByTypeRequest,
  UpdateWorkoutRequest,
  UpdateWorkoutTypeRequest,
} from '../contracts';

export const workoutHandler = {
  getWorkoutTypes: () =>
    handleApiCall(() => apiBackend.workout.getWorkoutTypes(), 'Unable to load workout types.'),

  createWorkoutType: (request: CreateWorkoutTypeRequest) =>
    handleApiCall(() => apiBackend.workout.createWorkoutType(request), 'Unable to add the workout type.'),

  updateWorkoutType: (request: UpdateWorkoutTypeRequest) =>
    handleApiCall(() => apiBackend.workout.updateWorkoutType(request), 'Unable to update the workout type.'),

  deleteWorkoutType: (request: DeleteWorkoutTypeRequest) =>
    handleApiCall(() => apiBackend.workout.deleteWorkoutType(request), 'Unable to delete the workout type.'),

  getWorkoutsByType: (request: GetWorkoutsByTypeRequest) =>
    handleApiCall(() => apiBackend.workout.getWorkoutsByType(request), 'Unable to load workouts.'),

  createWorkout: (request: CreateWorkoutRequest) =>
    handleApiCall(() => apiBackend.workout.createWorkout(request), 'Unable to add the workout.'),

  updateWorkout: (request: UpdateWorkoutRequest) =>
    handleApiCall(() => apiBackend.workout.updateWorkout(request), 'Unable to update the workout.'),

  deleteWorkout: (request: DeleteWorkoutRequest) =>
    handleApiCall(() => apiBackend.workout.deleteWorkout(request), 'Unable to delete the workout.'),
};
