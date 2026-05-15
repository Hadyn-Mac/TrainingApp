import {
    useEffect,
    useRef,
    useState,
} from 'react';

import { useParams } from 'react-router-dom';

import type {
    ProgramDayWithExercisesDto,
    ProgramWeekDto,
} from '../../models/program';

import * as programApi from '../../api/program';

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

    useEffect(() => {

        if (initializedRef.current) return;

        initializedRef.current = true;

        if (weekId) {
            loadWeek(Number(weekId));
        }

    }, []);

    async function loadWeek(
        weekId: number
    ) {

        try {

            setLoading(true);

            const weeks =
                await programApi.getWeeks(
                    Number(programId)
                );

            const selectedWeek =
                weeks.find(
                    w => w.weekId === weekId
                ) ?? null;

            setWeek(selectedWeek);

            const existingDays =
                await programApi.getDays(
                    weekId
                );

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
    }

    async function addDay() {
        if (!week) return;

        try {
            const newDay = await programApi.createDay(week.weekId);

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
            await programApi.deleteDay(dayId);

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