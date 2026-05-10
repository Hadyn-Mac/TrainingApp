// hooks/program/useProgramEditor.ts

import {
    useEffect,
    useRef,
    useState,
} from 'react';

import { useParams } from 'react-router-dom';

import {
    type WorkoutProgramDto,
    type ProgramWeekWithDaysDto,
    type CodesProgramStatusDto,
} from '../../models/program';

import * as programApi from '../../api/program';

interface UseProgramEditorProps {
    showToast: (
        message: string,
        variant?: 'success' | 'danger' | 'warning' | 'info'
    ) => void;
}

export function useProgramEditor({
    showToast,
}: UseProgramEditorProps) {

    const { programId } = useParams();

    const [codesProgramStatus, setCodesProgramStatus] =
        useState<CodesProgramStatusDto[]>([]);

    const [program, setProgram] =
        useState<WorkoutProgramDto | null>(null);

    const [weeks, setWeeks] =
        useState<ProgramWeekWithDaysDto[]>([]);

    const [loading, setLoading] =
        useState(true);

    const initializedRef =
        useRef(false);

    // ── Editable Form State ─────────────────────────────

    const [programName, setProgramName] =
        useState('');

    const [isTemplate, setIsTemplate] =
        useState(false);

    const [statusCode, setStatusCode] =
        useState(1);

    // ── Initial Load ────────────────────────────────────

    useEffect(() => {

        if (initializedRef.current) return;

        initializedRef.current = true;

        if (programId) {

            loadProgram(Number(programId));

        } else {

            initializeProgram();
        }

    }, []);

    // ── Sync Form State When Program Loads ─────────────

    useEffect(() => {

        if (!program) return;

        setProgramName(program.programName);

        setIsTemplate(program.isTemplate);

        setStatusCode(program.programStatusCode);

    }, [program]);

    // __ Status ___________________________
    async function loadProgramStatus() {
        try {
            setLoading(true);

            const data = await programApi.getProgramStatuses();

            setCodesProgramStatus(data);


        } catch (err) {

            showToast(
                err instanceof Error
                    ? err.message
                    : 'Failed to load workout types',
                'danger'
            );

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadProgramStatus();
    }, []);


    // ── Create Program ──────────────────────────────────

    async function initializeProgram() {

        try {

            setLoading(true);

            const newProgram =
                await programApi.createProgram(
                    'New Program'
                );

            setProgram(newProgram);

            showToast(
                'Program created successfully.',
                'success'
            );

        } catch (err) {

            console.error(err);

            showToast(
                'Failed to create program.',
                'danger'
            );

        } finally {

            setLoading(false);
        }
    }

    // ── Load Existing Program ───────────────────────────

    async function loadProgram(
        programId: number
    ) {

        try {

            setLoading(true);

            const existingProgram =
                await programApi.getProgramById(
                    programId
                );

            setProgram(existingProgram);

            const existingWeeks =
                await programApi.getWeeks(
                    programId
                );

            setWeeks(
                existingWeeks.map(week => ({
                    ...week,
                    days: [],
                }))
            );

        } catch (err) {

            console.error(err);

            showToast(
                'Failed to load program.',
                'danger'
            );

        } finally {

            setLoading(false);
        }
    }

    // ── Update Program ─────────────────────────────────

    async function updateProgram() {

        if (
            !programName.trim() ||
            !program
        ) {
            return;
        }

        try {

            await programApi.updateProgram(
                program.programId,
                programName,
                isTemplate,
                statusCode
            );

            loadProgram(program.programId);

            showToast(
                'Program updated successfully.',
                'success'
            );

        } catch (err) {

            console.error(err);

            showToast(
                'Failed to update program.',
                'danger'
            );
        }
    }

    // ── Weeks ───────────────────────────────────────────

    async function addWeek() {

        if (!program) return;

        try {

            const nextWeekNumber =
                weeks.length + 1;

            const newWeek =
                await programApi.createWeek(
                    program.programId,
                    nextWeekNumber
                );

            setWeeks(prev => [
                ...prev,
                {
                    ...newWeek,
                    days: [],
                },
            ]);

            showToast(
                'Week added successfully.',
                'success'
            );

        } catch (err) {

            console.error(err);

            showToast(
                'Failed to add week.',
                'danger'
            );
        }
    }

    async function deleteWeek(
        weekId: number
    ) {

        try {

            await programApi.deleteWeek(
                weekId
            );

            setWeeks(prev =>
                prev.filter(
                    week =>
                        week.weekId !== weekId
                )
            );

            showToast(
                'Week deleted successfully.',
                'success'
            );

        } catch (err) {

            console.error(err);

            showToast(
                'Failed to delete week.',
                'danger'
            );
        }
    }

    return {
        // Data
        program,
        weeks,
        loading,

        // Form State
        programName,
        setProgramName,

        codesProgramStatus,

        isTemplate,
        setIsTemplate,

        statusCode,
        setStatusCode,

        // Actions
        updateProgram,

        addWeek,
        deleteWeek,
    };
}