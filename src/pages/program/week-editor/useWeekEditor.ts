import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { programHandler } from '../../../api/handlers';
import type { ProgramDayWithExercisesDto, ProgramWeekDto } from '../../../models';
import type { DayExerciseCompletion } from '../../../utils/trainingProgress';
import { getDayExerciseCompletion } from '../../../utils/trainingProgress';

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

  const actualsByDay = program.isTemplate
    ? new Map<number, Awaited<ReturnType<typeof programHandler.getActualsForDay>>>()
    : new Map(await Promise.all(days.map(async (day) => [
      day.dayId,
      await programHandler.getActualsForDay({ dayId: day.dayId }),
    ] as const)));

  const dayCompletion = Object.fromEntries(days.map((day) => [
    day.dayId,
    getDayExerciseCompletion(day, actualsByDay.get(day.dayId) ?? []),
  ]));

  return {
    programName: program.programName,
    isTemplate: program.isTemplate,
    week: weeks.find((candidate) => candidate.weekId === weekId) ?? null,
    days,
    dayCompletion,
  };
}

export function useWeekEditor({ showToast }: UseWeekEditorProps) {
  const { programId: programIdParam, weekId: weekIdParam } = useParams();
  const programId = Number(programIdParam);
  const weekId = Number(weekIdParam);
  const [programName, setProgramName] = useState('');
  const [week, setWeek] = useState<ProgramWeekDto | null>(null);
  const [days, setDays] = useState<ProgramDayWithExercisesDto[]>([]);
  const [isTemplate, setIsTemplate] = useState(false);
  const [dayCompletion, setDayCompletion] = useState<Record<number, DayExerciseCompletion>>({});
  const [loading, setLoading] = useState(true);
  const [duplicatingDayIds, setDuplicatingDayIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!programIdParam || !weekIdParam) return;
    let active = true;

    async function initializeWeek() {
      try {
        const data = await fetchWeekEditorData(programId, weekId);
        if (!active) return;
        setProgramName(data.programName);
        setIsTemplate(data.isTemplate);
        setWeek(data.week);
        setDays(data.days);
        setDayCompletion(data.dayCompletion);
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
      setIsTemplate(data.isTemplate);
      setWeek(data.week);
      setDays(data.days);
      setDayCompletion(data.dayCompletion);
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

  async function duplicateDay(dayId: number) {
    if (duplicatingDayIds.has(dayId)) return;
    setDuplicatingDayIds((current) => new Set(current).add(dayId));
    try {
      const result = await programHandler.duplicateDay({ dayId });
      await refreshWeek();
      showToast(`Day ${result.dayNumber} created from this day.`, 'success');
    } catch (error) {
      console.error(error);
      showToast('Failed to duplicate day.', 'danger');
    } finally {
      setDuplicatingDayIds((current) => {
        const next = new Set(current);
        next.delete(dayId);
        return next;
      });
    }
  }

  return {
    programId: programIdParam,
    programName,
    isTemplate,
    week,
    days,
    dayCompletion,
    loading,
    duplicatingDayIds,
    addDay,
    duplicateDay,
    deleteDay,
  };
}
