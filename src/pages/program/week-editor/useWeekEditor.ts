import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { programHandler } from '../../../api/handlers';
import type { ProgramDayWithExercisesDto, ProgramWeekDto } from '../../../models';

interface UseWeekEditorProps {
  showToast: (
    message: string,
    variant?: 'success' | 'danger' | 'warning' | 'info',
  ) => void;
}

async function fetchWeekEditorData(programId: number, weekId: number) {
  const [program, weeks, days] = await Promise.all([
    programHandler.getProgram({ programId }),
    programHandler.getWeeks({ programId }),
    programHandler.getDays({ weekId }),
  ]);

  return {
    programName: program.programName,
    week: weeks.find((candidate) => candidate.weekId === weekId) ?? null,
    days,
  };
}

export function useWeekEditor({ showToast }: UseWeekEditorProps) {
  const { programId: programIdParam, weekId: weekIdParam } = useParams();
  const programId = Number(programIdParam);
  const weekId = Number(weekIdParam);
  const [programName, setProgramName] = useState('');
  const [week, setWeek] = useState<ProgramWeekDto | null>(null);
  const [days, setDays] = useState<ProgramDayWithExercisesDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!programIdParam || !weekIdParam) return;
    let active = true;

    async function initializeWeek() {
      try {
        const data = await fetchWeekEditorData(programId, weekId);
        if (!active) return;
        setProgramName(data.programName);
        setWeek(data.week);
        setDays(data.days);
      } catch (error) {
        console.error(error);
        if (active) showToast('Failed to load week.', 'danger');
      } finally {
        if (active) setLoading(false);
      }
    }

    void initializeWeek();
    return () => {
      active = false;
    };
  }, [programId, programIdParam, showToast, weekId, weekIdParam]);

  async function refreshWeek() {
    try {
      setLoading(true);
      const data = await fetchWeekEditorData(programId, weekId);
      setProgramName(data.programName);
      setWeek(data.week);
      setDays(data.days);
    } catch (error) {
      console.error(error);
      showToast('Failed to load week.', 'danger');
    } finally {
      setLoading(false);
    }
  }

  async function addDay() {
    if (!week) return;

    try {
      const newDay = await programHandler.createDay({ weekId: week.weekId });
      setDays((current) => [...current, { ...newDay, exercises: [] }]);
      showToast('Day added successfully.', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to add day.', 'danger');
    }
  }

  async function deleteDay(dayId: number) {
    try {
      await programHandler.deleteDay({ dayId });
      await refreshWeek();
      showToast('Day deleted and schedule reordered.', 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to delete day.', 'danger');
    }
  }

  return {
    programId: programIdParam,
    programName,
    week,
    days,
    loading,
    addDay,
    deleteDay,
  };
}
