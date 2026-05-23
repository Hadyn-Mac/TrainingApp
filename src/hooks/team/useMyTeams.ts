import { useEffect, useState } from 'react';

import * as teamApi from '../../api/team';

import type { TeamSummaryDto } from '../../models/team';

import type { ToastType } from '../../components/common/AppToast';

interface UseMyTeamsProps {
  showToast: (message: string, type?: ToastType) => void;
}

export function useMyTeams({ showToast }: UseMyTeamsProps) {
  const [teams, setTeams] = useState<TeamSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTeams();
  }, []);

  async function loadTeams() {
    try {
      setLoading(true);
      const data = await teamApi.getMyTeams();
      setTeams(data);
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : 'Failed to load teams', 'danger');
    } finally {
      setLoading(false);
    }
  }

  async function createTeam(teamName: string) {
    try {
      const created = await teamApi.createTeam(teamName);
      await loadTeams();
      showToast('Team created successfully!', 'success');
      return created;
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : 'Failed to create team', 'danger');
      return null;
    }
  }

  async function joinTeam(joinCode: string) {
    try {
      const joined = await teamApi.joinTeamByCode(joinCode);
      await loadTeams();
      showToast('Joined team successfully!', 'success');
      return joined;
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : 'Failed to join team', 'danger');
      return null;
    }
  }

  async function deleteTeam(teamId: number) {
    try {
      await teamApi.deleteTeam(teamId);
      setTeams(prev => prev.filter(t => t.teamId !== teamId));
      showToast('Team deleted successfully!', 'success');
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : 'Failed to delete team', 'danger');
    }
  }

  return {
    teams,
    loading,
    loadTeams,
    createTeam,
    joinTeam,
    deleteTeam,
  };
}
