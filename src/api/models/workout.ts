import type { CodesWorkoutDto, CodesWorkoutTypeDto } from '../../models';

export type GetWorkoutTypesResponse = CodesWorkoutTypeDto[];

export interface CreateWorkoutTypeRequest {
  text: string;
}

export interface UpdateWorkoutTypeRequest extends CreateWorkoutTypeRequest {
  code: number;
}

export interface DeleteWorkoutTypeRequest {
  code: number;
}

export interface GetWorkoutsByTypeRequest {
  typeCode: number;
}

export type GetWorkoutsByTypeResponse = CodesWorkoutDto[];

export interface CreateWorkoutRequest {
  workoutTypeCode: number;
  text: string;
}

export interface UpdateWorkoutRequest {
  code: number;
  text: string;
}

export interface DeleteWorkoutRequest {
  code: number;
}

export interface WorkoutApi {
  getWorkoutTypes(): Promise<GetWorkoutTypesResponse>;
  createWorkoutType(request: CreateWorkoutTypeRequest): Promise<void>;
  updateWorkoutType(request: UpdateWorkoutTypeRequest): Promise<void>;
  deleteWorkoutType(request: DeleteWorkoutTypeRequest): Promise<void>;
  getWorkoutsByType(request: GetWorkoutsByTypeRequest): Promise<GetWorkoutsByTypeResponse>;
  createWorkout(request: CreateWorkoutRequest): Promise<void>;
  updateWorkout(request: UpdateWorkoutRequest): Promise<void>;
  deleteWorkout(request: DeleteWorkoutRequest): Promise<void>;
}
