import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import type {
    WorkoutProgramDetailDto,
    ProgramDayExerciseActualDto
} from '../../../models/program';

import { programHandler } from '../../../api/handlers';
import type { SaveState } from '../../../components/common/SaveStateIndicator';

interface UseWorkoutLoggerProps {
    showToast: (
        message: string,
        variant?: 'success' | 'danger' | 'warning' | 'info'
    ) => void;
}

export function useWorkoutLogger({ showToast }: UseWorkoutLoggerProps) {
    const { programId } = useParams();
    const [program, setProgram] = useState<WorkoutProgramDetailDto | null>(null);
    const [actuals, setActuals] = useState<ProgramDayExerciseActualDto[]>([]);
    const [loading, setLoading] = useState(true);
    const [actualsLoading, setActualsLoading] = useState(false);
    const [saveStates, setSaveStates] = useState<Record<number, SaveState>>({});
    const [creatingExerciseIds, setCreatingExerciseIds] = useState<Set<number>>(new Set());

    // Track selections by their primary structural IDs
    const [selectedWeek, setSelectedWeek] = useState<number | null>(null);
    const [selectedDay, setSelectedDay] = useState<number | null>(null);
    useEffect(() => {
        if (!programId) return;
        let active = true;

        async function loadProgram() {
            try {
                const blueprint = await programHandler.getProgramBlueprint({
                    programId: Number(programId),
                });
                if (!active) return;

                setProgram(blueprint);
                const firstWeek = blueprint.weeks[0];
                setSelectedWeek(firstWeek?.weekId ?? null);
                setSelectedDay(firstWeek?.days[0]?.dayId ?? null);
            } catch (error) {
                console.error(error);
                showToast('Failed to load program layout.', 'danger');
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        }

        void loadProgram();
        return () => {
            active = false;
        };
    }, [programId, showToast]);

    function selectWeek(weekId: number) {
        setSelectedWeek(weekId);
        const selectedWeekData = program?.weeks.find((week) => week.weekId === weekId);
        const selectedDayIsValid = selectedWeekData?.days.some((day) => day.dayId === selectedDay);
        if (!selectedDayIsValid) {
            setSelectedDay(selectedWeekData?.days[0]?.dayId ?? null);
        }
    }

    // 3. Re-fetch user performance logging metrics when selectedDay updates
    useEffect(() => {
        if (!selectedDay) return;
        const dayId = selectedDay;

        async function fetchDayLogs() {
            try {
                setActualsLoading(true);
                const dayActuals = await programHandler.getActualsForDay({ dayId });
                setActuals(dayActuals);
            } catch (error) {
                console.error(error);
                showToast('Failed to load tracking records.', 'danger');
            } finally {
                setActualsLoading(false);
            }
        }
        void fetchDayLogs();
    }, [selectedDay, showToast]);

    // 4. Safe State Mutations (Inline Shorthand Syntax)
    async function addSet(exerciseId: number) {
        if (!program || !selectedWeek || !selectedDay) return;
        try {
            const newActual = await programHandler.createActualSet({ exerciseId });
            setActuals(prev => [...prev, newActual]);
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
            // Keep creation sequential so database-assigned set numbers stay ordered.
            for (let index = 0; index < setsToCreate; index += 1) {
                const createdSet = await programHandler.createActualSet({ exerciseId });
                setActuals((current) => [...current, createdSet]);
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
        setActuals(prev => prev.map(act => act.actualId === updatedActual.actualId ? updatedActual : act));
        setSaveStates((current) => ({ ...current, [updatedActual.actualId]: 'saving' }));
        try {
            await programHandler.updateActualSet({ actual: updatedActual });
            setSaveStates((current) => ({ ...current, [updatedActual.actualId]: 'saved' }));
        } catch {
            if (previousActual) {
                setActuals((current) => current.map((actual) =>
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
            setActuals(prev => prev.filter(act => act.actualId !== actualId));
        } catch {
            showToast('Failed to delete set.', 'danger');
        }
    }

    // --- DERIVED STRUCTURAL UI TRACKING LISTS ---
    const weeks = program?.weeks || [];
    const activeWeekData = weeks.find(w => w.weekId === selectedWeek);
    const days = activeWeekData?.days || [];
    const activeDayData = days.find(d => d.dayId === selectedDay);
    const activeExercises = activeDayData?.exercises || [];

    return {
        program,
        weeks,               // Provided explicitly to match layout destructuring
        days,                // Provided explicitly to match layout destructuring
        activeExercises,     // Provided explicitly to match layout destructuring
        actuals,
        loading,
        actualsLoading,
        saveStates,
        creatingExerciseIds,
        selectedWeek,
        setSelectedWeek: selectWeek,
        selectedDay,
        setSelectedDay,
        addSet,
        addPlannedSets,
        updateSet,
        deleteSet
    };
}
