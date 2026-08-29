// pages/program/my-programs/useMyPrograms.ts

import { useCallback, useEffect, useState } from 'react';

import { programHandler } from '../../../api/handlers';

import type {
  WorkoutProgramDto,
} from '../../../models';

import type {
  ToastType,
} from '../../../components/common/AppToast';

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

  const loadPrograms = useCallback(async () => {

    try {

      setLoading(true);

      const data =
        await programHandler.getPrograms();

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
  }, [showToast]);

  useEffect(() => {
    async function initializePrograms() {
      try {
        const data = await programHandler.getPrograms();
        setPrograms(data);
      } catch (error) {
        console.error(error);
        showToast(error instanceof Error ? error.message : 'Failed to load programs', 'danger');
      } finally {
        setLoading(false);
      }
    }

    void initializePrograms();
  }, [showToast]);

  async function deleteProgram(
    programId: number
  ) {

    try {

      await programHandler.deleteProgram({ programId });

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
