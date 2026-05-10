import {
    useEffect,
    useRef,
    useState,
} from 'react';

import { useParams } from 'react-router-dom';

import type {
    ProgramDayDto,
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

    const [days, setDays] =
        useState<ProgramDayDto[]>([]);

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

            const nextDayNumber =
                days.length + 1;

            const newDay =
                await programApi.createDay(
                    week.programId,
                    week.weekId,
                    nextDayNumber
                );

            setDays(prev => [
                ...prev,
                newDay,
            ]);

            showToast(
                'Day added successfully.',
                'success'
            );

        } catch (err) {

            console.error(err);

            showToast(
                'Failed to add day.',
                'danger'
            );
        }
    }

    async function deleteDay(
        dayId: number
    ) {

        try {

            await programApi.deleteDay(
                dayId
            );

            setDays(prev =>
                prev.filter(
                    day => day.dayId !== dayId
                )
            );

            showToast(
                'Day deleted successfully.',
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