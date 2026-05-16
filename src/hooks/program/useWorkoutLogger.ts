import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import type {
    WorkoutProgramDetailDto,
    ProgramDayExerciseActualDto
} from '../../models/program';

import * as programApi from '../../api/program';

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
    const initializedRef = useRef(false);

    // 1. Load Blueprint Layout on Mount
    useEffect(() => {
        if (initializedRef.current) return;
        initializedRef.current = true;

        if (programId) {
            initData(Number(programId));
        }
    }, [programId]);

    async function initData(id: number) {
        try {
            setLoading(true);
            const blueprint = await programApi.getProgramBlueprintTree(id);
            setProgram(blueprint);

            // Auto-select first week and first day initially
            if (blueprint.weeks && blueprint.weeks.length > 0) {
                const firstWeek = blueprint.weeks[0];
                setSelectedWeek(firstWeek.weekId);

                if (firstWeek.days && firstWeek.days.length > 0) {
                    setSelectedDay(firstWeek.days[0].dayId);
                }
            }
        } catch (error) {
            console.error(error);
            showToast('Failed to load program layout.', 'danger');
        } finally {
            setLoading(false);
        }
    }

    // 2. Automatically switch to Day 1 when user switches the Week badge
    useEffect(() => {
        if (!selectedWeek || !program) return;

        const currentWeekData = program.weeks.find(w => w.weekId === selectedWeek);
        if (currentWeekData && currentWeekData.days && currentWeekData.days.length > 0) {
            const dayStillValid = currentWeekData.days.some(d => d.dayId === selectedDay);
            if (!dayStillValid) {
                setSelectedDay(currentWeekData.days[0].dayId);
            }
        }
    }, [selectedWeek, program]);

    // 3. Re-fetch user performance logging metrics when selectedDay updates
    useEffect(() => {
        if (!selectedDay) return;

        async function fetchDayLogs() {
            try {
                const dayActuals = await programApi.getActualsForDay(selectedDay!);
                setActuals(dayActuals);
            } catch (error) {
                console.error(error);
                showToast('Failed to load tracking records.', 'danger');
            }
        }
        fetchDayLogs();
    }, [selectedDay]);

    // 4. Safe State Mutations (Inline Shorthand Syntax)
    async function addSet(exerciseId: number) {
        if (!program || !selectedWeek || !selectedDay) return;
        try {
            const newActual = await programApi.createActualSet(exerciseId);
            setActuals(prev => [...prev, newActual]);
        } catch (err) {
            showToast('Failed to add set.', 'danger');
        }
    }

    async function updateSet(updatedActual: ProgramDayExerciseActualDto) {
        try {
            await programApi.updateActualSet(updatedActual);
            setActuals(prev => prev.map(act => act.actualId === updatedActual.actualId ? updatedActual : act));
        } catch (err) {
            showToast('Failed to save changes.', 'danger');
        }
    }

    async function deleteSet(actualId: number) {
        try {
            await programApi.deleteActualSet(actualId);
            setActuals(prev => prev.filter(act => act.actualId !== actualId));
        } catch (err) {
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
        setSelectedWeek,
        selectedDay,
        setSelectedDay,
        addSet,
        updateSet,
        deleteSet
    };
}