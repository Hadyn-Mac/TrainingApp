// hooks/program/useMyPrograms.ts

import { useEffect, useState } from 'react';

import * as programApi from '../../api/program';

import type {
  WorkoutProgramDto,
} from '../../models';

import type {
  ToastType,
} from '../../components/common/AppToast';

interface UseMyProgramsProps {
  showToast: (
    message: string,
    type?: ToastType
  ) => void;
}

export function useMyPrograms({
  showToast,
}: UseMyProgramsProps) {

  const [programs, setPrograms] =
    useState<WorkoutProgramDto[]>([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    loadPrograms();
  }, []);

  async function loadPrograms() {

    try {

      setLoading(true);

      const data =
        await programApi.getPrograms();

      setPrograms(data);

    } catch (err) {

      console.error(err);

      showToast(
        err instanceof Error
          ? err.message
          : 'Failed to load programs',
        'danger'
      );

    } finally {

      setLoading(false);
    }
  }

  async function deleteProgram(
    programId: number
  ) {

    try {

      await programApi.deleteProgram(
        programId
      );

      setPrograms(prev =>
        prev.filter(
          p => p.programId !== programId
        )
      );

      showToast(
        'Program deleted successfully!',
        'success'
      );

    } catch (err) {

      console.error(err);

      showToast(
        err instanceof Error
          ? err.message
          : 'Failed to delete program',
        'danger'
      );
    }
  }

  return {
    programs,
    loading,

    loadPrograms,
    deleteProgram,
  };
}