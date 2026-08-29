import { useEffect, useState } from 'react';

import { programHandler } from '../../../api/handlers';

import type { WorkoutProgramSummaryDto } from '../../../models';

import type {
  ToastType,
} from '../../../components/common/AppToast';

interface UseProgramsProps {
  showToast: (message: string, type?: ToastType) => void;
}

export function usePrograms({ showToast }: UseProgramsProps) {
  const [programs, setPrograms] = useState<WorkoutProgramSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function initializePrograms() {
      try {
        const data = await programHandler.getPrograms();
        if (active) setPrograms(data);
      } catch (error) {
        console.error(error);
        if (active) {
          showToast(error instanceof Error ? error.message : 'Failed to load programs', 'danger');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void initializePrograms();
    return () => {
      active = false;
    };
  }, [showToast]);

  async function deleteProgram(programId: number) {
    try {
      await programHandler.deleteProgram({ programId });
      setPrograms((current) => current.filter((program) => program.programId !== programId));
      showToast('Program deleted successfully!', 'success');
    } catch (error) {
      console.error(error);
      showToast(
        error instanceof Error ? error.message : 'Failed to delete program',
        'danger',
      );
    }
  }

  async function copyProgramTemplate(templateProgramId: number, programName: string) {
    try {
      const copiedProgram = await programHandler.copyProgramTemplate({
        templateProgramId,
        programName,
      });
      showToast(`"${copiedProgram.programName}" is ready to use.`, 'success');
      return copiedProgram;
    } catch (error) {
      console.error(error);
      showToast(
        error instanceof Error ? error.message : 'Failed to copy program template',
        'danger',
      );
      return null;
    }
  }

  return {
    programs,
    loading,
    deleteProgram,
    copyProgramTemplate,
  };
}
