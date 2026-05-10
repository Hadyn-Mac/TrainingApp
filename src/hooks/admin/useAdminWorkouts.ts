import { useEffect, useState } from 'react';

import * as workoutApi from '../../api/workout';

import type {
  CodesWorkoutDto,
  CodesWorkoutTypeDto
} from '../../models';

import type { ToastType } from '../../components/common/AppToast';

interface UseAdminWorkoutsProps {
  showToast: (message: string, type?: ToastType) => void;
}

export function useAdminWorkouts({
  showToast
}: UseAdminWorkoutsProps) {

  const [loading, setLoading] = useState(true);

  const [workoutTypes, setWorkoutTypes] = useState<CodesWorkoutTypeDto[]>([]);

  const [workouts, setWorkouts] = useState<CodesWorkoutDto[]>([]);

  const [selectedTypeCode, setSelectedTypeCode] = useState<number | null>(null);

  const [newWorkoutTypeText, setNewWorkoutTypeText] = useState('');

  const [editWorkoutTypeText, setEditWorkoutTypeText] = useState('');

  const [editingType, setEditingType] =
    useState<CodesWorkoutTypeDto | null>(null);

  const [editingWorkout, setEditingWorkout] =
    useState<CodesWorkoutDto | null>(null);

  const [newWorkoutText, setNewWorkoutText] = useState('');

  const [editWorkoutText, setEditWorkoutText] = useState('');

  useEffect(() => {
    loadWorkoutTypes();
  }, []);

  useEffect(() => {
    if (selectedTypeCode) {
      loadWorkouts(selectedTypeCode);
    }
  }, [selectedTypeCode]);

  async function loadWorkoutTypes() {
    try {
      setLoading(true);

      const data = await workoutApi.getWorkoutTypes();

      setWorkoutTypes(data);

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

  async function loadWorkouts(typeCode: number) {
    try {
      const data = await workoutApi.getWorkoutsByType(typeCode);

      setWorkouts(data);

    } catch (err) {

      showToast(
        err instanceof Error
          ? err.message
          : 'Failed to load workouts',
        'danger'
      );
    }
  }

  // ── Workout Type CRUD ─────────────────────────────

  async function addNewType() {

    if (!newWorkoutTypeText.trim()) return;

    try {

      await workoutApi.createWorkoutType(newWorkoutTypeText);

      setNewWorkoutTypeText('');

      await loadWorkoutTypes();

      showToast('Workout type added successfully!', 'success');

    } catch (err) {

      showToast(
        err instanceof Error
          ? err.message
          : 'Failed to add workout type',
        'danger'
      );
    }
  }

  async function deleteType(typeCode: number) {

    try {

      await workoutApi.deleteWorkoutType(typeCode);

      if (selectedTypeCode === typeCode) {
        setSelectedTypeCode(null);
        setWorkouts([]);
      }

      await loadWorkoutTypes();

      showToast('Workout type deleted successfully!', 'success');

    } catch (err) {

      showToast(
        err instanceof Error
          ? err.message
          : 'Failed to delete workout type',
        'danger'
      );
    }
  }

  async function editType(typeCode: number | null) {

    if (typeCode === null) return;

    try {

      await workoutApi.updateWorkoutType(
        typeCode,
        editWorkoutTypeText
      );

      setEditWorkoutTypeText('');

      setEditingType(null);

      await loadWorkoutTypes();

      showToast('Workout type updated successfully!', 'success');

    } catch (err) {

      showToast(
        err instanceof Error
          ? err.message
          : 'Failed to update workout type',
        'danger'
      );
    }
  }

  // ── Workout CRUD ──────────────────────────────────

  async function addNewWorkout() {

    if (!newWorkoutText.trim()) return;

    if (selectedTypeCode === null) return;

    try {

      await workoutApi.createWorkout(
        selectedTypeCode,
        newWorkoutText
      );

      setNewWorkoutText('');

      await loadWorkouts(selectedTypeCode);

      showToast('Workout added successfully!', 'success');

    } catch (err) {

      showToast(
        err instanceof Error
          ? err.message
          : 'Failed to add workout',
        'danger'
      );
    }
  }

  async function deleteWorkout(workoutCode: number) {

    if (selectedTypeCode === null) return;

    try {

      await workoutApi.deleteWorkout(workoutCode);

      await loadWorkouts(selectedTypeCode);

      showToast('Workout deleted successfully!', 'success');

    } catch (err) {

      showToast(
        err instanceof Error
          ? err.message
          : 'Failed to delete workout',
        'danger'
      );
    }
  }

  async function editWorkout(workoutCode: number | null) {

    if (workoutCode === null) return;

    if (selectedTypeCode === null) return;

    try {

      await workoutApi.updateWorkout(
        workoutCode,
        editWorkoutText
      );

      setEditWorkoutText('');

      setEditingWorkout(null);

      await loadWorkouts(selectedTypeCode);

      showToast('Workout updated successfully!', 'success');

    } catch (err) {

      showToast(
        err instanceof Error
          ? err.message
          : 'Failed to update workout',
        'danger'
      );
    }
  }

  return {
    loading,
    workoutTypes,
    workouts,
    selectedTypeCode,
    setSelectedTypeCode,
    newWorkoutTypeText,
    setNewWorkoutTypeText,
    editingType,
    setEditingType,
    editWorkoutTypeText,
    setEditWorkoutTypeText,
    addNewType,
    deleteType,
    editType,
    newWorkoutText,
    setNewWorkoutText,
    editingWorkout,
    setEditingWorkout,
    editWorkoutText,
    setEditWorkoutText,
    addNewWorkout,
    editWorkout,
    deleteWorkout
  };
}