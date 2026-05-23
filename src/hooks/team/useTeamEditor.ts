import { useEffect, useMemo, useRef, useState } from 'react';

import { useParams } from 'react-router-dom';

import * as teamApi from '../../api/team';

import type { TeamEditorDto } from '../../models/team';

import type { ToastType } from '../../components/common/AppToast';

interface UseTeamEditorProps {
  showToast: (message: string, type?: ToastType) => void;
}

export function useTeamEditor({ showToast }: UseTeamEditorProps) {
  const { teamId } = useParams();

  const [team, setTeam] = useState<TeamEditorDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [teamName, setTeamName] = useState('');

  const initializedRef = useRef(false);

  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    if (!teamId) return;

    loadTeam(Number(teamId));
  }, []);

  async function loadTeam(id: number) {
    try {
      setLoading(true);
      const data = await teamApi.getTeamEditor(id);
      setTeam(data);
      setTeamName(data.teamName);
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : 'Failed to load team', 'danger');
    } finally {
      setLoading(false);
    }
  }

  const canDeleteTeam = useMemo(() => team?.role === 'owner', [team?.role]);
  const canManageMembers = useMemo(
    () => team?.role === 'owner' || team?.role === 'coach',
    [team?.role],
  );
  const canManageCoaches = useMemo(() => team?.role === 'owner', [team?.role]);
  const canManageGroups = canManageMembers;

  async function removeMember(userId: string) {
    if (!team) return;

    try {
      await teamApi.removeTeamMember(team.teamId, userId);
      await loadTeam(team.teamId);
      showToast('Member removed successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : 'Failed to remove member', 'danger');
    }
  }

  async function saveTeamName() {
    if (!team) return;
    const trimmed = teamName.trim();
    if (!trimmed) return;

    try {
      await teamApi.updateTeamName(team.teamId, trimmed);
      await loadTeam(team.teamId);
      showToast('Team updated successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : 'Failed to update team', 'danger');
    }
  }

  async function addCoach(userId: string) {
    if (!team) return;

    try {
      await teamApi.addTeamCoach(team.teamId, userId);
      await loadTeam(team.teamId);
      showToast('Coach added successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : 'Failed to add coach', 'danger');
    }
  }

  async function removeCoach(userId: string) {
    if (!team) return;

    try {
      await teamApi.removeTeamCoach(team.teamId, userId);
      await loadTeam(team.teamId);
      showToast('Coach removed successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : 'Failed to remove coach', 'danger');
    }
  }

  async function createGroup(groupName: string) {
    if (!team) return;
    try {
      await teamApi.createTeamGroup(team.teamId, groupName);
      await loadTeam(team.teamId);
      showToast('Group created successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : 'Failed to create group', 'danger');
    }
  }

  async function deleteGroup(groupId: number) {
    if (!team) return;
    try {
      await teamApi.deleteTeamGroup(team.teamId, groupId);
      await loadTeam(team.teamId);
      showToast('Group deleted successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : 'Failed to delete group', 'danger');
    }
  }

  async function assignMemberToGroup(groupId: number, userId: string) {
    if (!team) return;
    try {
      await teamApi.setMemberGroup({ teamId: team.teamId, groupId, userId });
      setTeam(prev => {
        if (!prev) return prev;
        const member = prev.members.find(m => m.userId === userId);
        if (!member) return prev;

        const nextGroups = prev.groups.map(g => ({
          ...g,
          members: g.groupId === groupId
            ? Array.from(new Map([...g.members, member].map(m => [m.userId, m])).values())
            : g.members.filter(m => m.userId !== userId),
        }));

        return { ...prev, groups: nextGroups };
      });
      showToast('Member added successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : 'Failed to assign member', 'danger');
    }
  }

  async function removeMemberFromGroup(groupId: number, userId: string) {
    if (!team) return;
    try {
      await teamApi.clearMemberGroup({ teamId: team.teamId, groupId, userId });
      setTeam(prev => {
        if (!prev) return prev;
        const nextGroups = prev.groups.map(g => ({
          ...g,
          members: g.groupId === groupId ? g.members.filter(m => m.userId !== userId) : g.members,
        }));
        return { ...prev, groups: nextGroups };
      });
      showToast('Member removed successfully.', 'success');
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : 'Failed to unassign member', 'danger');
    }
  }

  async function deleteTeam() {
    if (!team) return;

    try {
      await teamApi.deleteTeam(team.teamId);
      showToast('Team deleted successfully.', 'success');
      return true;
    } catch (err) {
      console.error(err);
      showToast(err instanceof Error ? err.message : 'Failed to delete team', 'danger');
      return false;
    }
  }

  return {
    team,
    loading,

    teamName,
    setTeamName,

    canDeleteTeam,
    canManageMembers,
    canManageCoaches,
    canManageGroups,

    loadTeam,
    saveTeamName,
    removeMember,
    addCoach,
    removeCoach,
    createGroup,
    deleteGroup,
    assignMemberToGroup,
    removeMemberFromGroup,
    deleteTeam,
  };
}
