import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { programHandler } from '../../../api/handlers';
import type {
  CodesProgramStatusDto,
  ProgramWeekWithDaysDto,
  WorkoutProgramDto,
} from '../../../models';

interface UseProgramEditorProps {
  showToast: (
    message: string,
    variant?: 'success' | 'danger' | 'warning' | 'info',
  ) => void;
}

export function useProgramEditor({ showToast }: UseProgramEditorProps) {
  const { programId } = useParams();
  const [codesProgramStatus, setCodesProgramStatus] = useState<CodesProgramStatusDto[]>([]);
  const [program, setProgram] = useState<WorkoutProgramDto | null>(null);
  const [weeks, setWeeks] = useState<ProgramWeekWithDaysDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [programName, setProgramName] = useState('');
  const [isTemplate, setIsTemplate] = useState(false);
  const [statusCode, setStatusCode] = useState(1);
  const [saving, setSaving] = useState(false);
  const [duplicatingWeekIds, setDuplicatingWeekIds] = useState<Set<number>>(new Set());
  const createProgramPromiseRef = useRef<Promise<WorkoutProgramDto> | null>(null);
  const isDirty = Boolean(program) && (
    programName !== program?.programName
    || isTemplate !== program?.isTemplate
    || statusCode !== program?.programStatusCode
  );

  function applyProgram(loadedProgram: WorkoutProgramDto) {
    setProgram(loadedProgram);
    setProgramName(loadedProgram.programName);
    setIsTemplate(loadedProgram.isTemplate);
    setStatusCode(loadedProgram.programStatusCode);
  }

  useEffect(() => {
    let active = true;

    async function initialize() {
      try {
        const statuses = await programHandler.getProgramStatuses();
        if (active) setCodesProgramStatus(statuses);
      } catch (error) {
        if (active) {
          showToast(
            error instanceof Error ? error.message : 'Failed to load program statuses',
            'danger',
          );
        }
      }

      try {
        if (programId) {
          const id = Number(programId);
          const [loadedProgram, loadedWeeks] = await Promise.all([
            programHandler.getProgram({ programId: id }),
            programHandler.getWeeks({ programId: id }),
          ]);
          if (!active) return;
          applyProgram(loadedProgram);
          setWeeks(loadedWeeks);
        } else {
          createProgramPromiseRef.current ??=
            programHandler.createProgram({ programName: 'New Program' });
          const newProgram = await createProgramPromiseRef.current;
          if (!active) return;
          applyProgram(newProgram);
          showToast('Program created successfully.', 'success');
        }
      } catch (error) {
        console.error(error);
        if (active) {
          showToast(programId ? 'Failed to load program.' : 'Failed to create program.', 'danger');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void initialize();
    return () => {
      active = false;
    };
  }, [programId, showToast]);

  async function refreshWeeks(id: number) {
    const loadedWeeks = await programHandler.getWeeks({ programId: id });
    setWeeks(loadedWeeks);
  }

  async function updateProgram() {
    if (!programName.trim() || !program || !isDirty || saving) return;

    try {
      setSaving(true);
      await programHandler.updateProgram({
        programId: program.programId,
        programName: programName.trim(),
        isTemplate,
        programStatusCode: statusCode,
      });
      const updatedProgram = await programHandler.getProgram({ programId: program.programId });
      applyProgram(updatedProgram);
      showToast('Program updated successfully.', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to update program.', 'danger');
    } finally {
      setSaving(false);
    }
  }

  async function addWeek() {
    if (!program) return;

    try {
      const newWeek = await programHandler.createWeek({ programId: program.programId });
      setWeeks((currentWeeks) => [...currentWeeks, { ...newWeek, days: [] }]);
      showToast('Week added successfully.', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to add week.', 'danger');
    }
  }

  async function deleteWeek(weekId: number) {
    if (!program) return;

    try {
      await programHandler.deleteWeek({ weekId });
      await refreshWeeks(program.programId);
      showToast('Week deleted and program reordered.', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to delete week.', 'danger');
    }
  }

  async function duplicateWeek(weekId: number) {
    if (!program || duplicatingWeekIds.has(weekId)) return;
    setDuplicatingWeekIds((current) => new Set(current).add(weekId));
    try {
      const result = await programHandler.duplicateWeek({ weekId });
      await refreshWeeks(program.programId);
      showToast(`Week ${result.weekNumber} created from this week.`, 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to duplicate week.', 'danger');
    } finally {
      setDuplicatingWeekIds((current) => {
        const next = new Set(current);
        next.delete(weekId);
        return next;
      });
    }
  }

  return {
    program,
    weeks,
    loading,
    isDirty,
    saving,
    duplicatingWeekIds,
    programName,
    setProgramName,
    codesProgramStatus,
    isTemplate,
    setIsTemplate,
    statusCode,
    setStatusCode,
    updateProgram,
    addWeek,
    duplicateWeek,
    deleteWeek,
  };
}
