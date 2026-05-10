import { useEffect, useState } from 'react';
import * as workoutApi from '../api/workout';
import type { CodesWorkoutDto, CodesWorkoutTypeDto } from '../models';
import type { ToastType } from '../components/common/AppToast';

interface UseAdminWorkoutsProps {
  showToast: (message: string, type?: ToastType) => void;
}
export function useAdminWorkouts({ showToast }: UseAdminWorkoutsProps) {
  const [workoutTypes, setWorkoutTypes] = useState<CodesWorkoutTypeDto[]>([]);
  const [workouts, setWorkouts] = useState<CodesWorkoutDto[]>([]);
  const [selectedTypeCode, setSelectedTypeCode] = useState<number | null>(null);  
  const [newWorkoutTypeText, setNewWorkoutTypeText] = useState('');
  const [editWorkoutTypeText, setEditWorkoutTypeText] = useState('');
  const [editingType, setEditingType] = useState<CodesWorkoutTypeDto | null>(null);
  const [editingWorkout, setEditingWorkout] = useState<CodesWorkoutDto | null>(null);
  const [newWorkoutText, setNewWorkoutText] = useState('');
  const [editWorkoutText, setEditWorkoutText] = useState('');
  useEffect(() => {
    workoutApi.getWorkoutTypes().then(setWorkoutTypes);
  }, []); 

  useEffect(() => {
    if (selectedTypeCode) {
        workoutApi.getWorkoutsByType(selectedTypeCode).then(setWorkouts);
    }
   }, [selectedTypeCode]);

  //workout type crud start
  async function addNewType() {
    if(!newWorkoutTypeText.trim()) return; //check is not whitespace
    try{
        await workoutApi.createWorkoutType(newWorkoutTypeText); //add to db
        setNewWorkoutTypeText(''); //set back to blank
        workoutApi.getWorkoutTypes().then(setWorkoutTypes);
        showToast('Workout type added successfully!', 'success');
    }
    catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to add workout type', 'danger');
    }
  }

  async function deleteType(typeCode: number)
  {
    try {
        await workoutApi.deleteWorkoutType(typeCode);
        if(selectedTypeCode === typeCode)
        {
            setSelectedTypeCode(null);
            setWorkouts([]);
        }
        workoutApi.getWorkoutTypes().then(setWorkoutTypes);
        showToast('Workout type deleted successfully!', 'success');

    } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to delete workout type', 'danger');
    }
  }
  async function editType(typeCode: number | null)
  {
    if(typeCode === null) return; //check is not whitespace
    try{
        await workoutApi.updateWorkoutType(typeCode as number, editWorkoutTypeText);
        setEditWorkoutTypeText(''); //set back to blank
        setEditingType(null);
        workoutApi.getWorkoutTypes().then(setWorkoutTypes);
        showToast('Workout type updated successfully!', 'success');
    }
    catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to update workout type', 'danger');
    }
  }
  //workout type crud end
  //workout crud start
  async function addNewWorkout() {
    if(!newWorkoutText.trim()) return; //check is not whitespace
    if(selectedTypeCode === null) return;
    try{
        await workoutApi.createWorkout(selectedTypeCode as number,newWorkoutText); //add to db
        setNewWorkoutText(''); //set back to blank
        workoutApi.getWorkoutsByType(selectedTypeCode).then(setWorkouts);
        showToast('Workout added successfully!', 'success');
    }
    catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to add workout', 'danger');
    }
  }
  async function deleteWorkout(workoutCode: number)
  {
    if(selectedTypeCode === null) return;
    try {
        await workoutApi.deleteWorkout(workoutCode);
        workoutApi.getWorkoutsByType(selectedTypeCode as number).then(setWorkouts);
        showToast('Workout deleted successfully!', 'success');

    } catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to delete workout', 'danger');
    }
  }
  async function editWorkout(workoutCode: number | null)
  {
    if(workoutCode === null) return; //check is not whitespace
    try{
        await workoutApi.updateWorkout(workoutCode as number, editWorkoutText);
        setEditWorkoutText(''); //set back to blank
        setEditingWorkout(null);
        workoutApi.getWorkoutsByType(selectedTypeCode as number).then(setWorkouts);
        showToast('Workout updated successfully!', 'success');
    }
    catch (err) {
        showToast(err instanceof Error ? err.message : 'Failed to update type', 'danger');
    }
  }
  //workout crud end
  return {
    workoutTypes,
    workouts,
    selectedTypeCode, setSelectedTypeCode,
    newWorkoutTypeText, setNewWorkoutTypeText,
    editingType, setEditingType,
    editWorkoutTypeText, setEditWorkoutTypeText,
    addNewType,
    deleteType,
    editType,
    newWorkoutText, setNewWorkoutText,
    editingWorkout, setEditingWorkout,
    editWorkoutText, setEditWorkoutText,
    addNewWorkout,
    editWorkout,
    deleteWorkout
  };
}