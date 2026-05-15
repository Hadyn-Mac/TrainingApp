import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import type {
    ProgramDayDto,
    ProgramDayExerciseDto,
} from '../../models/program';
import type { CodesWorkoutDto, CodesWorkoutTypeDto } from '../../models';

import * as programApi from '../../api/program';
import * as workoutApi from '../../api/workout'; // Assuming your new API is here

interface UseDayEditorProps {
    showToast: (
        message: string,
        variant?: 'success' | 'danger' | 'warning' | 'info'
    ) => void;
}

export function useDayEditor({ showToast }: UseDayEditorProps) {
    const { programId, weekId, dayId } = useParams();

    // Data States
    const [day, setDay] = useState<ProgramDayDto | null>(null);
    const [exercises, setExercises] = useState<ProgramDayExerciseDto[]>([]);

    // Lookup States for Dropdowns
    const [workoutTypes, setWorkoutTypes] = useState<CodesWorkoutTypeDto[]>([]);
    // Map of typeCode -> Workouts to avoid redundant API calls if you want, 
    // or just fetch on the fly.
    const [availableWorkouts, setAvailableWorkouts] = useState<Record<number, CodesWorkoutDto[]>>({});

    const [loading, setLoading] = useState(true);
    const initializedRef = useRef(false);

    useEffect(() => {
        if (initializedRef.current) return;
        initializedRef.current = true;

        if (dayId) {
            initData(Number(dayId));
        }
    }, [dayId]);

    async function initData(id: number) {
        try {
            setLoading(true);

            // 1. Load Day and Exercises
            const days = await programApi.getDays(Number(weekId));
            const selectedDay = days.find(d => d.dayId === id) ?? null;
            setDay(selectedDay);

            const existingExercises = await programApi.getExercises(id);
            setExercises(existingExercises);

            // 2. Load Lookup Data (Workout Types)
            const types = await workoutApi.getWorkoutTypes();
            setWorkoutTypes(types);

            // 3. Pre-fetch workouts for any exercises already on the page
            const typeCodes = [...new Set(existingExercises.map(ex => ex.workoutTypeCode).filter(Boolean))];
            for (const code of typeCodes) {
                await fetchWorkoutsForType(code as number);
            }

        } catch (error) {
            console.error(error);
            showToast('Failed to load day editor data.', 'danger');
        } finally {
            setLoading(false);
        }
    }

    async function fetchWorkoutsForType(typeCode: number) {
        // Don't re-fetch if we already have them in our local record
        if (availableWorkouts[typeCode]) return;

        try {
            const workouts = await workoutApi.getWorkoutsByType(typeCode);
            setAvailableWorkouts(prev => ({
                ...prev,
                [typeCode]: workouts
            }));
        } catch (err) {
            showToast('Failed to load workouts for this category.', 'warning');
        }
    }

    async function addExercise() {
        if (!day) return;
        try {
            const newExercise = await programApi.createExercise({
                dayId: day.dayId,
                workoutTypeCode: null,
                workoutCode: null,
                rpe: null,
                weightPercent: null,
                weight: null,
                comments: '',
                setAmount: null,
                repAmount: null
            });

            await programApi.createActual(newExercise.exerciseId);
            setExercises(prev => [...prev, newExercise]);
            showToast('Exercise added.', 'success');
        } catch (err) {
            showToast('Failed to add exercise.', 'danger');
        }
    }

    async function handleTypeChange(exerciseId: number, typeCode: number) {
        // Fetch workouts for the new type
        await fetchWorkoutsForType(typeCode);

        // Update local state (reset workoutCode since the type changed)
        setExercises(prev => prev.map(ex =>
            ex.exerciseId === exerciseId
                ? { ...ex, workoutTypeCode: typeCode, workoutCode: null }
                : ex
        ));
    }

    async function updateExercise(exercise: ProgramDayExerciseDto) {
        try {
            await programApi.updateExercise(exercise);
            setExercises(prev => prev.map(ex => ex.exerciseId === exercise.exerciseId ? exercise : ex));
        } catch (err) {
            showToast('Failed to save changes.', 'danger');
        }
    }

    async function deleteExercise(exerciseId: number) {
        try {
            await programApi.deleteExercise(exerciseId);
            setExercises(prev => prev.filter(ex => ex.exerciseId !== exerciseId));
            showToast('Exercise deleted.', 'success');
        } catch (err) {
            showToast('Failed to delete exercise.', 'danger');
        }
    }

    return {
        day,
        exercises,
        workoutTypes,
        availableWorkouts, // Used by the UI to populate the second dropdown
        loading,
        addExercise,
        updateExercise,
        deleteExercise,
        handleTypeChange
    };
}