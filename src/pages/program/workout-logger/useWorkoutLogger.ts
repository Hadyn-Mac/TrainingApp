import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import type {
  ProgramDayExerciseActualDto,
  WorkoutProgramDetailDto,
} from '../../../models';
import { programHandler } from '../../../api/handlers';
import type { SaveState } from '../../../components/common/SaveStateIndicator';
import { getDayExerciseCompletion } from '../../../utils/trainingProgress';

interface UseWorkoutLoggerProps {
  showToast: (
    message: string,
    variant?: 'success' | 'danger' | 'warning' | 'info',
  ) => void;
}

interface StoredWorkoutSelection {
  weekId: number;
  dayId: number;
}

function getSelectionKey(programId: string) {
  return `workout-selection:${programId}`;
}

function readStoredSelection(programId: string): StoredWorkoutSelection | null {
  try {
    const value = sessionStorage.getItem(getSelectionKey(programId));
    return value ? JSON.parse(value) as StoredWorkoutSelection : null;
  } catch {
    return null;
  }
}

export function useWorkoutLogger({ showToast }: UseWorkoutLoggerProps) {
  const { programId } = useParams();
  const [program, setProgram] = useState<WorkoutProgramDetailDto | null>(null);
  const [actualsByDay, setActualsByDay] = useState<Record<number, ProgramDayExerciseActualDto[]>>({});
  const [loading, setLoading] = useState(true);
  const [actualsLoading, setActualsLoading] = useState(false);
  const [saveStates, setSaveStates] = useState<Record<number, SaveState>>({});
  const [creatingExerciseIds, setCreatingExerciseIds] = useState<Set<number>>(new Set());
  const [selectedWeek, setSelectedWeek] = useState<number | null>(null);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const weeks = program?.weeks ?? [];
  const activeWeek = weeks.find((week) => week.weekId === selectedWeek);
  const days = activeWeek?.days ?? [];
  const activeDay = days.find((day) => day.dayId === selectedDay);
  const activeExercises = activeDay?.exercises ?? [];
  const actuals = selectedDay ? actualsByDay[selectedDay] ?? [] : [];

  useEffect(() => {
    if (!programId) return;
    const currentProgramId = programId;
    let active = true;

    async function loadProgram() {
      try {
        const blueprint = await programHandler.getProgramBlueprint({
          programId: Number(currentProgramId),
        });
        if (!active) return;

        const storedSelection = readStoredSelection(currentProgramId);
        const initialWeek = blueprint.weeks.find(
          (week) => week.weekId === storedSelection?.weekId,
        ) ?? blueprint.weeks[0];
        const initialDay = initialWeek?.days.find(
          (day) => day.dayId === storedSelection?.dayId,
        ) ?? initialWeek?.days[0];

        setProgram(blueprint);
        setSelectedWeek(initialWeek?.weekId ?? null);
        setSelectedDay(initialDay?.dayId ?? null);
      } catch (error) {
        console.error(error);
        showToast('Failed to load program layout.', 'danger');
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadProgram();
    return () => {
      active = false;
    };
  }, [programId, showToast]);

  useEffect(() => {
    if (!programId || !selectedWeek || !selectedDay) return;
    try {
      sessionStorage.setItem(
        getSelectionKey(programId),
        JSON.stringify({ weekId: selectedWeek, dayId: selectedDay }),
      );
    } catch {
      // Selection persistence is optional when browser storage is unavailable.
    }
  }, [programId, selectedDay, selectedWeek]);

  useEffect(() => {
    if (!activeWeek || activeWeek.days.length === 0) return;
    const weekToLoad = activeWeek;
    let active = true;

    async function loadWeekActuals() {
      setActualsLoading(true);
      try {
        const results = await Promise.all(
          weekToLoad.days.map(async (day) => [
            day.dayId,
            await programHandler.getActualsForDay({ dayId: day.dayId }),
          ] as const),
        );
        if (active) {
          setActualsByDay((current) => ({ ...current, ...Object.fromEntries(results) }));
        }
      } catch (error) {
        console.error(error);
        if (active) showToast('Failed to load tracking records.', 'danger');
      } finally {
        if (active) setActualsLoading(false);
      }
    }

    void loadWeekActuals();
    return () => {
      active = false;
    };
  }, [activeWeek, showToast]);

  const dayCompletion = useMemo(() => Object.fromEntries((activeWeek?.days ?? []).map((day) => {
    const dayActuals = actualsByDay[day.dayId] ?? [];
    return [day.dayId, getDayExerciseCompletion(day, dayActuals)];
  })), [activeWeek, actualsByDay]);

  function selectWeek(weekId: number) {
    setSelectedWeek(weekId);
    const selectedWeekData = weeks.find((week) => week.weekId === weekId);
    if (!selectedWeekData?.days.length) setActualsLoading(false);
    const currentDayIsValid = selectedWeekData?.days.some((day) => day.dayId === selectedDay);
    if (!currentDayIsValid) setSelectedDay(selectedWeekData?.days[0]?.dayId ?? null);
  }

  function selectDay(dayId: number) {
    setSelectedDay(dayId);
  }

  function updateSelectedDayActuals(
    update: (current: ProgramDayExerciseActualDto[]) => ProgramDayExerciseActualDto[],
  ) {
    if (!selectedDay) return;
    setActualsByDay((current) => ({
      ...current,
      [selectedDay]: update(current[selectedDay] ?? []),
    }));
  }

  async function addSet(exerciseId: number) {
    if (!selectedDay) return;
    try {
      const newActual = await programHandler.createActualSet({ exerciseId });
      updateSelectedDayActuals((current) => [...current, newActual]);
    } catch {
      showToast('Failed to add set.', 'danger');
    }
  }

  async function addPlannedSets(exerciseId: number, plannedSetAmount: number | null) {
    const plannedSets = Math.max(plannedSetAmount ?? 0, 1);
    const existingSets = actuals.filter((actual) => actual.exerciseId === exerciseId).length;
    const setsToCreate = Math.max(plannedSets - existingSets, 0);
    if (setsToCreate === 0) return;

    setCreatingExerciseIds((current) => new Set(current).add(exerciseId));
    try {
      for (let index = 0; index < setsToCreate; index += 1) {
        const createdSet = await programHandler.createActualSet({ exerciseId });
        updateSelectedDayActuals((current) => [...current, createdSet]);
      }
      showToast(`${setsToCreate} planned ${setsToCreate === 1 ? 'set' : 'sets'} added.`, 'success');
    } catch {
      showToast('Failed to add planned sets.', 'danger');
    } finally {
      setCreatingExerciseIds((current) => {
        const next = new Set(current);
        next.delete(exerciseId);
        return next;
      });
    }
  }

  async function updateSet(updatedActual: ProgramDayExerciseActualDto) {
    const previousActual = actuals.find((actual) => actual.actualId === updatedActual.actualId);
    updateSelectedDayActuals((current) => current.map((actual) =>
      actual.actualId === updatedActual.actualId ? updatedActual : actual,
    ));
    setSaveStates((current) => ({ ...current, [updatedActual.actualId]: 'saving' }));
    try {
      await programHandler.updateActualSet({ actual: updatedActual });
      setSaveStates((current) => ({ ...current, [updatedActual.actualId]: 'saved' }));
    } catch {
      if (previousActual) {
        updateSelectedDayActuals((current) => current.map((actual) =>
          actual.actualId === previousActual.actualId ? previousActual : actual,
        ));
      }
      setSaveStates((current) => ({ ...current, [updatedActual.actualId]: 'error' }));
      showToast('Failed to save changes.', 'danger');
    }
  }

  async function deleteSet(actualId: number) {
    try {
      await programHandler.deleteActualSet({ actualId });
      updateSelectedDayActuals((current) => current.filter(
        (actual) => actual.actualId !== actualId,
      ));
    } catch {
      showToast('Failed to delete set.', 'danger');
    }
  }

  return {
    program,
    weeks,
    days,
    activeExercises,
    actuals,
    dayCompletion,
    loading,
    actualsLoading,
    saveStates,
    creatingExerciseIds,
    selectedWeek,
    setSelectedWeek: selectWeek,
    selectedDay,
    setSelectedDay: selectDay,
    addSet,
    addPlannedSets,
    updateSet,
    deleteSet,
  };
}
