import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import type {
    WorkoutProgramDetailDto,
    ProgramDayExerciseActualDto
} from '../../../models/program';

import { programHandler } from '../../../api/handlers';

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
                const dayActuals = await programHandler.getActualsForDay({ dayId });
                setActuals(dayActuals);
            } catch (error) {
                console.error(error);
                showToast('Failed to load tracking records.', 'danger');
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

    async function updateSet(updatedActual: ProgramDayExerciseActualDto) {
        try {
            await programHandler.updateActualSet({ actual: updatedActual });
            setActuals(prev => prev.map(act => act.actualId === updatedActual.actualId ? updatedActual : act));
        } catch {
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
        selectedWeek,
        setSelectedWeek: selectWeek,
        selectedDay,
        setSelectedDay,
        addSet,
        updateSet,
        deleteSet
    };
}
