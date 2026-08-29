import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { programHandler, workoutHandler } from '../../../api/handlers';
import type {
  CodesWorkoutDto,
  CodesWorkoutTypeDto,
  ProgramDayDto,
  ProgramDayExerciseDto,
} from '../../../models';

interface UseDayEditorProps {
  showToast: (
    message: string,
    variant?: 'success' | 'danger' | 'warning' | 'info',
  ) => void;
}

export function useDayEditor({ showToast }: UseDayEditorProps) {
  const { weekId, dayId } = useParams();
  const [day, setDay] = useState<ProgramDayDto | null>(null);
  const [exercises, setExercises] = useState<ProgramDayExerciseDto[]>([]);
  const [workoutTypes, setWorkoutTypes] = useState<CodesWorkoutTypeDto[]>([]);
  const [availableWorkouts, setAvailableWorkouts] = useState<Record<number, CodesWorkoutDto[]>>({});
  const [loading, setLoading] = useState(true);
  const initializedRef = useRef(false);
  const loadedTypeCodesRef = useRef(new Set<number>());

  const fetchWorkoutsForType = useCallback(async (typeCode: number) => {
    if (loadedTypeCodesRef.current.has(typeCode)) return;

    try {
      const workouts = await workoutHandler.getWorkoutsByType({ typeCode });
      loadedTypeCodesRef.current.add(typeCode);
      setAvailableWorkouts((current) => ({ ...current, [typeCode]: workouts }));
    } catch {
      showToast('Failed to load workouts for this category.', 'warning');
    }
  }, [showToast]);

  const initialize = useCallback(async (id: number) => {
    try {
      const [days, existingExercises, types] = await Promise.all([
        programHandler.getDays({ weekId: Number(weekId) }),
        programHandler.getExercises({ dayId: id }),
        workoutHandler.getWorkoutTypes(),
      ]);

      setDay(days.find((candidate) => candidate.dayId === id) ?? null);
      setExercises(existingExercises);
      setWorkoutTypes(types);

      const typeCodes = [...new Set(
        existingExercises
          .map((exercise) => exercise.workoutTypeCode)
          .filter((code): code is number => code !== null),
      )];
      await Promise.all(typeCodes.map(fetchWorkoutsForType));
    } catch (error) {
      console.error(error);
      showToast('Failed to load day editor data.', 'danger');
    } finally {
      setLoading(false);
    }
  }, [fetchWorkoutsForType, showToast, weekId]);

  useEffect(() => {
    if (initializedRef.current || !dayId) return;
    initializedRef.current = true;
    void initialize(Number(dayId));
  }, [dayId, initialize]);

  async function addExercise() {
    if (!day) return;
    try {
      const newExercise = await programHandler.createExercise({ dayId: day.dayId });
      setExercises((current) => [...current, newExercise]);
      showToast('Exercise added.', 'success');
    } catch {
      showToast('Failed to add exercise.', 'danger');
    }
  }

  async function handleTypeChange(exerciseId: number, typeCode: number) {
    await fetchWorkoutsForType(typeCode);
    setExercises((current) => current.map((exercise) =>
      exercise.exerciseId === exerciseId
        ? { ...exercise, workoutTypeCode: typeCode, workoutCode: null }
        : exercise,
    ));
  }

  async function updateExercise(exercise: ProgramDayExerciseDto) {
    try {
      await programHandler.updateExercise({ exercise });
      setExercises((current) => current.map((item) =>
        item.exerciseId === exercise.exerciseId ? exercise : item,
      ));
    } catch {
      showToast('Failed to save changes.', 'danger');
    }
  }

  async function deleteExercise(exerciseId: number) {
    try {
      await programHandler.deleteExercise({ exerciseId });
      setExercises((current) => current.filter((exercise) => exercise.exerciseId !== exerciseId));
      showToast('Exercise deleted.', 'success');
    } catch {
      showToast('Failed to delete exercise.', 'danger');
    }
  }

  return {
    day,
    exercises,
    workoutTypes,
    availableWorkouts,
    loading,
    addExercise,
    updateExercise,
    deleteExercise,
    handleTypeChange,
  };
}
