import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { programHandler, workoutHandler } from '../../../api/handlers';
import type {
  CodesWorkoutDto,
  CodesWorkoutTypeDto,
  ProgramDayDto,
  ProgramDayExerciseDto,
} from '../../../models';
import type { SaveState } from '../../../components/common/SaveStateIndicator';

interface UseDayEditorProps {
  showToast: (
    message: string,
    variant?: 'success' | 'danger' | 'warning' | 'info',
  ) => void;
}

export function useDayEditor({ showToast }: UseDayEditorProps) {
  const { programId, weekId, dayId } = useParams();
  const [programName, setProgramName] = useState('');
  const [weekNumber, setWeekNumber] = useState<number | null>(null);
  const [day, setDay] = useState<ProgramDayDto | null>(null);
  const [exercises, setExercises] = useState<ProgramDayExerciseDto[]>([]);
  const [workoutTypes, setWorkoutTypes] = useState<CodesWorkoutTypeDto[]>([]);
  const [availableWorkouts, setAvailableWorkouts] = useState<Record<number, CodesWorkoutDto[]>>({});
  const [loading, setLoading] = useState(true);
  const [saveStates, setSaveStates] = useState<Record<number, SaveState>>({});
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
      const [program, weeks, days, existingExercises, types] = await Promise.all([
        programHandler.getProgram({ programId: Number(programId) }),
        programHandler.getWeeks({ programId: Number(programId) }),
        programHandler.getDays({ weekId: Number(weekId) }),
        programHandler.getExercises({ dayId: id }),
        workoutHandler.getWorkoutTypes(),
      ]);

      setProgramName(program.programName);
      setWeekNumber(
        weeks.find((candidate) => candidate.weekId === Number(weekId))?.weekNumber ?? null,
      );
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
  }, [fetchWorkoutsForType, programId, showToast, weekId]);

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

  async function handleTypeChange(exerciseId: number, typeCode: number | null) {
    if (typeCode !== null) await fetchWorkoutsForType(typeCode);
    const exercise = exercises.find((item) => item.exerciseId === exerciseId);
    if (!exercise) return;
    await updateExercise({
      ...exercise,
      workoutTypeCode: typeCode,
      workoutCode: null,
    });
  }

  async function updateExercise(exercise: ProgramDayExerciseDto) {
    const previousExercise = exercises.find((item) => item.exerciseId === exercise.exerciseId);
    setExercises((current) => current.map((item) =>
      item.exerciseId === exercise.exerciseId ? exercise : item,
    ));
    setSaveStates((current) => ({ ...current, [exercise.exerciseId]: 'saving' }));
    try {
      await programHandler.updateExercise({ exercise });
      setSaveStates((current) => ({ ...current, [exercise.exerciseId]: 'saved' }));
    } catch {
      if (previousExercise) {
        setExercises((current) => current.map((item) =>
          item.exerciseId === previousExercise.exerciseId ? previousExercise : item,
        ));
      }
      setSaveStates((current) => ({ ...current, [exercise.exerciseId]: 'error' }));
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
    programName,
    weekNumber,
    day,
    exercises,
    workoutTypes,
    availableWorkouts,
    saveStates,
    loading,
    addExercise,
    updateExercise,
    deleteExercise,
    handleTypeChange,
  };
}
