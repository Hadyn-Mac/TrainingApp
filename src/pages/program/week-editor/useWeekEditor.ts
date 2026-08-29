import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from 'react';

import { useParams } from 'react-router-dom';

import type {
    ProgramDayWithExercisesDto,
    ProgramWeekDto,
} from '../../../models/program';

import { programHandler } from '../../../api/handlers';

interface UseWeekEditorProps {
    showToast: (
        message: string,
        variant?: 'success' | 'danger' | 'warning' | 'info'
    ) => void;
}

export function useWeekEditor({
    showToast,
}: UseWeekEditorProps) {

    const {
        programId,
        weekId,
    } = useParams();

    const [week, setWeek] =
        useState<ProgramWeekDto | null>(null);

    const [days, setDays] = useState<ProgramDayWithExercisesDto[]>([]);

    const [loading, setLoading] =
        useState(true);

    const initializedRef =
        useRef(false);

    const loadWeek = useCallback(async (
        weekId: number
    ) => {

        try {

            setLoading(true);

            const weeks =
                await programHandler.getWeeks({ programId: Number(programId) });

            const selectedWeek =
                weeks.find(
                    w => w.weekId === weekId
                ) ?? null;

            setWeek(selectedWeek);

            const existingDays =
                await programHandler.getDays({ weekId });

            setDays(existingDays);

        } catch (err) {

            console.error(err);

            showToast(
                'Failed to load week.',
                'danger'
            );

        } finally {

            setLoading(false);
        }
    }, [programId, showToast]);

    useEffect(() => {
        if (initializedRef.current) return;
        initializedRef.current = true;

        if (!weekId) return;

        async function initializeWeek() {
            try {
                const id = Number(weekId);
                const [weeks, existingDays] = await Promise.all([
                    programHandler.getWeeks({ programId: Number(programId) }),
                    programHandler.getDays({ weekId: id }),
                ]);
                setWeek(weeks.find((candidate) => candidate.weekId === id) ?? null);
                setDays(existingDays);
            } catch (error) {
                console.error(error);
                showToast('Failed to load week.', 'danger');
            } finally {
                setLoading(false);
            }
        }

        void initializeWeek();
    }, [programId, showToast, weekId]);

    async function addDay() {
        if (!week) return;

        try {
            const newDay = await programHandler.createDay({ weekId: week.weekId });

            // Manually spread the newDay and add the missing exercises property
            setDays(prev => [
                ...prev,
                {
                    ...newDay,
                    exercises: [] // This satisfies the 'WithExercises' interface
                },
            ]);

            showToast('Day added successfully.', 'success');

        } catch (err) {
            console.error(err);
            showToast('Failed to add day.', 'danger');
        }
    }

    async function deleteDay(dayId: number) {
        try {
            // 1. Delete the record from the database
            await programHandler.deleteDay({ dayId });

            // 2. Re-fetch the data from the server.
            // The DB Trigger has already shifted the day_numbers.
            // This refresh ensures "Day 3" visually becomes "Day 2" in your list.
            if (weekId) {
                await loadWeek(Number(weekId));
            }

            showToast(
                'Day deleted and schedule reordered.',
                'success'
            );

        } catch (err) {
            console.error(err);
            showToast(
                'Failed to delete day.',
                'danger'
            );
        }
    }

    return {
        programId,
        week,
        days,
        loading,

        addDay,
        deleteDay,
    };
}
