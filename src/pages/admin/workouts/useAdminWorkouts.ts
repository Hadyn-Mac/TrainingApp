import { useCallback, useEffect, useState } from 'react';

import { workoutHandler } from '../../../api/handlers';

import type {
  CodesWorkoutDto,
  CodesWorkoutTypeDto
} from '../../../models';

import type { ToastType } from '../../../components/common/AppToast';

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

  const loadWorkoutTypes = useCallback(async () => {
    try {
      setLoading(true);

      const data = await workoutHandler.getWorkoutTypes();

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
  }, [showToast]);

  const loadWorkouts = useCallback(async (typeCode: number) => {
    try {
      const data = await workoutHandler.getWorkoutsByType({ typeCode });

      setWorkouts(data);

    } catch (err) {

      showToast(
        err instanceof Error
          ? err.message
          : 'Failed to load workouts',
        'danger'
      );
    }
  }, [showToast]);

  useEffect(() => {
    async function initializeWorkoutTypes() {
      try {
        const data = await workoutHandler.getWorkoutTypes();
        setWorkoutTypes(data);
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Failed to load workout types', 'danger');
      } finally {
        setLoading(false);
      }
    }

    void initializeWorkoutTypes();
  }, [showToast]);

  useEffect(() => {
    if (!selectedTypeCode) return;

    async function refreshWorkouts() {
      try {
        const data = await workoutHandler.getWorkoutsByType({ typeCode: selectedTypeCode! });
        setWorkouts(data);
      } catch (error) {
        showToast(error instanceof Error ? error.message : 'Failed to load workouts', 'danger');
      }
    }

    void refreshWorkouts();
  }, [selectedTypeCode, showToast]);

  // ── Workout Type CRUD ─────────────────────────────

  async function addNewType() {

    if (!newWorkoutTypeText.trim()) return;

    try {

      await workoutHandler.createWorkoutType({ text: newWorkoutTypeText });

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

      await workoutHandler.deleteWorkoutType({ code: typeCode });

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

      await workoutHandler.updateWorkoutType({
        code: typeCode,
        text: editWorkoutTypeText,
      });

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

      await workoutHandler.createWorkout({
        workoutTypeCode: selectedTypeCode,
        text: newWorkoutText,
      });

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

      await workoutHandler.deleteWorkout({ code: workoutCode });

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

      await workoutHandler.updateWorkout({
        code: workoutCode,
        text: editWorkoutText,
      });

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
