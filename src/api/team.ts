import { supabase } from '../lib/supabaseClient';

import * as authApi from './auth';

import type {
  TeamCoachDto,
  TeamDto,
  TeamEditorDto,
  TeamGroupDto,
  TeamMemberDto,
  TeamRole,
  TeamSummaryDto,
} from '../models/team';

function generateJoinCode(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  throw new Error('Unable to generate Join Code (UUID)');
}

function roleForUser(params: {
  userId: string;
  ownerUserId: string;
  members: TeamMemberDto[];
  coaches: TeamCoachDto[];
}): TeamRole {
  const { userId, ownerUserId, members, coaches } = params;
  if (ownerUserId === userId) return 'owner';
  if (coaches.some(c => c.userId === userId)) return 'coach';
  if (members.some(m => m.userId === userId)) return 'member';
  return 'none';
}

function mapTeam(row: any): TeamDto {
  return {
    teamId: row.team_id,
    teamName: row.team_name,
    ownerUserId: row.owner_user_id,
    joinCode: row.join_code,
  };
}

function displayFromProfile(row: any): { displayName?: string; email?: string } {
  const email = row?.email ?? undefined;
  return {
    displayName: email,
    email,
  };
}

async function loadProfilesById(userIds: string[]): Promise<Map<string, any>> {
  const profileById = new Map<string, any>();
  if (userIds.length === 0) return profileById;

  // auth.users is not directly readable from the client; use a SECURITY DEFINER RPC
  // that returns only (id, email).
  const emails = await supabase.rpc('get_user_emails', { user_ids: userIds });
  if (!emails.error) {
    for (const p of emails.data ?? []) profileById.set(p.id, p);
    return profileById;
  }

  return profileById;
}

export async function getMyTeams(): Promise<TeamSummaryDto[]> {
  const user = await authApi.CheckAuth();

  const [owned, memberRows, coachRows] = await Promise.all([
    supabase
      .from('teams')
      .select('*')
      .eq('owner_user_id', user.id),
    supabase
      .from('team_members')
      .select('team:teams(*)')
      .eq('user_id', user.id),
    supabase
      .from('team_coaches')
      .select('team:teams(*)')
      .eq('user_id', user.id),
  ]);

  if (owned.error) throw new Error(owned.error.message);
  if (memberRows.error) throw new Error(memberRows.error.message);
  if (coachRows.error) throw new Error(coachRows.error.message);

  const teamById = new Map<number, TeamSummaryDto>();

  for (const row of owned.data ?? []) {
    const t = mapTeam(row);
    teamById.set(t.teamId, { ...t, role: 'owner' });
  }

  for (const row of memberRows.data ?? []) {
    const t = row.team ? mapTeam(row.team) : null;
    if (!t) continue;
    const existing = teamById.get(t.teamId);
    if (!existing) teamById.set(t.teamId, { ...t, role: 'member' });
  }

  for (const row of coachRows.data ?? []) {
    const t = row.team ? mapTeam(row.team) : null;
    if (!t) continue;
    const existing = teamById.get(t.teamId);
    if (!existing) {
      teamById.set(t.teamId, { ...t, role: 'coach' });
      continue;
    }
    if (existing.role !== 'owner') {
      teamById.set(t.teamId, { ...existing, role: 'coach' });
    }
  }

  return Array.from(teamById.values()).sort((a, b) =>
    a.teamName.localeCompare(b.teamName),
  );
}

export async function createTeam(teamName: string): Promise<TeamDto> {
  const user = await authApi.CheckAuth();

  const { data, error } = await supabase
    .from('teams')
    .insert({
      team_name: teamName,
      owner_user_id: user.id,
      join_code: generateJoinCode(),
    })
    .select('*')
    .single();

  if (error) throw new Error(error.message);

  const team = mapTeam(data);

  // Ensure the owner shows up as a member + coach for team lookups.
  const [{ error: memberErr }, { error: coachErr }] = await Promise.all([
    supabase.from('team_members').insert({
      team_id: team.teamId,
      user_id: user.id,
    }),
    supabase.from('team_coaches').insert({
      team_id: team.teamId,
      user_id: user.id,
    }),
  ]);

  if (memberErr) throw new Error(memberErr.message);
  if (coachErr) throw new Error(coachErr.message);

  return team;
}

export async function joinTeamByCode(joinCode: string): Promise<TeamDto> {
  const user = await authApi.CheckAuth();

  const { data: teamRow, error: teamErr } = await supabase
    .from('teams')
    .select('*')
    .eq('join_code', joinCode)
    .single();

  if (teamErr) throw new Error(teamErr.message);

  const team = mapTeam(teamRow);

  const { error } = await supabase.from('team_members').insert({
    team_id: team.teamId,
    user_id: user.id,
  });

  if (error) throw new Error(error.message);

  return team;
}

export async function getTeamEditor(teamId: number): Promise<TeamEditorDto> {
  const user = await authApi.CheckAuth();

  const { data: teamRow, error: teamErr } = await supabase
    .from('teams')
    .select('*')
    .eq('team_id', teamId)
    .single();
  if (teamErr) throw new Error(teamErr.message);

  const [membersRes, coachesRes] = await Promise.all([
    supabase
      .from('team_members')
      .select('*')
      .eq('team_id', teamId)
      .order('user_id', { ascending: true }),
    supabase
      .from('team_coaches')
      .select('*')
      .eq('team_id', teamId)
      .order('user_id', { ascending: true }),
  ]);

  if (membersRes.error) throw new Error(membersRes.error.message);
  if (coachesRes.error) throw new Error(coachesRes.error.message);

  const members: TeamMemberDto[] = (membersRes.data ?? []).map(r => ({
    teamId: r.team_id,
    userId: r.user_id,
  }));

  const coaches: TeamCoachDto[] = (coachesRes.data ?? []).map(r => ({
    teamId: r.team_id,
    userId: r.user_id,
  }));

  const userIds = Array.from(new Set<string>([
    ...members.map(m => m.userId),
    ...coaches.map(c => c.userId),
  ]));

  const profileById = await loadProfilesById(userIds);

  for (const m of members) {
    const p = profileById.get(m.userId);
    if (!p) continue;
    Object.assign(m, displayFromProfile(p));
  }

  for (const c of coaches) {
    const p = profileById.get(c.userId);
    if (!p) continue;
    Object.assign(c, displayFromProfile(p));
  }

  const { data: groupsRes, error: groupsErr } = await supabase
    .from('team_groups')
    .select('*')
    .eq('team_id', teamId)
    .order('group_id', { ascending: true });

  if (groupsErr) throw new Error(groupsErr.message);

  const { data: groupMembersRes, error: groupMembersErr } = await supabase
    .from('team_group_members')
    .select('*')
    .in('group_id', (groupsRes ?? []).map((g: any) => g.group_id));

  if (groupMembersErr && (groupsRes ?? []).length > 0) {
    throw new Error(groupMembersErr.message);
  }

  const membersById = new Map<string, TeamMemberDto>();
  for (const m of members) membersById.set(m.userId, m);

  const groupMembersByGroupId = new Map<number, TeamMemberDto[]>();
  for (const gm of groupMembersRes ?? []) {
    const groupId = gm.group_id as number;
    const userId = gm.user_id as string;
    const member = membersById.get(userId);
    if (!member) continue;
    const list = groupMembersByGroupId.get(groupId) ?? [];
    list.push(member);
    groupMembersByGroupId.set(groupId, list);
  }

  const groups: TeamGroupDto[] = (groupsRes ?? []).map((g: any) => ({
    groupId: g.group_id,
    teamId: g.team_id,
    groupName: g.group_name,
    members: groupMembersByGroupId.get(g.group_id) ?? [],
  }));

  const team = mapTeam(teamRow);

  return {
    ...team,
    role: roleForUser({
      userId: user.id,
      ownerUserId: team.ownerUserId,
      members,
      coaches,
    }),
    members,
    coaches,
    groups,
  };
}

export async function updateTeamName(teamId: number, teamName: string): Promise<void> {
  const currentUser = await authApi.CheckAuth();

  const editor = await getTeamEditor(teamId);

  const canEdit = editor.role === 'owner' || editor.role === 'coach';
  if (!canEdit) {
    throw new Error('You do not have permission to edit the team name.');
  }

  const { error } = await supabase
    .from('teams')
    .update({ team_name: teamName })
    .eq('team_id', teamId);

  if (error) throw new Error(error.message);

  // Ensure the requesting user is still authenticated (avoid unused warning + consistency).
  void currentUser;
}

export async function deleteTeam(teamId: number): Promise<void> {
  const user = await authApi.CheckAuth();

  const { data: teamRow, error: teamErr } = await supabase
    .from('teams')
    .select('owner_user_id')
    .eq('team_id', teamId)
    .single();

  if (teamErr) throw new Error(teamErr.message);
  if (teamRow.owner_user_id !== user.id) {
    throw new Error('Only the team owner can delete the team.');
  }

  const { error } = await supabase.from('teams').delete().eq('team_id', teamId);
  if (error) throw new Error(error.message);
}

export async function removeTeamMember(teamId: number, userIdToRemove: string): Promise<void> {
  const currentUser = await authApi.CheckAuth();

  const editor = await getTeamEditor(teamId);

  const canRemove =
    editor.ownerUserId === currentUser.id ||
    editor.coaches.some(c => c.userId === currentUser.id);

  if (!canRemove) {
    throw new Error('You do not have permission to remove team members.');
  }

  if (userIdToRemove === editor.ownerUserId) {
    throw new Error('You cannot remove the team owner from the team.');
  }

  const [{ error: memberErr }, { error: coachErr }] = await Promise.all([
    supabase
      .from('team_members')
      .delete()
      .eq('team_id', teamId)
      .eq('user_id', userIdToRemove),
    supabase
      .from('team_coaches')
      .delete()
      .eq('team_id', teamId)
      .eq('user_id', userIdToRemove),
  ]);

  if (memberErr) throw new Error(memberErr.message);
  if (coachErr) throw new Error(coachErr.message);

  await supabase
    .from('team_group_members')
    .delete()
    .eq('user_id', userIdToRemove);
}

export async function addTeamCoach(teamId: number, userIdToPromote: string): Promise<void> {
  const currentUser = await authApi.CheckAuth();

  const { data: teamRow, error: teamErr } = await supabase
    .from('teams')
    .select('owner_user_id')
    .eq('team_id', teamId)
    .single();

  if (teamErr) throw new Error(teamErr.message);
  if (teamRow.owner_user_id !== currentUser.id) {
    throw new Error('Only the team owner can assign coaches.');
  }

  const { error } = await supabase.from('team_coaches').insert({
    team_id: teamId,
    user_id: userIdToPromote,
  });

  if (error) throw new Error(error.message);
}

export async function removeTeamCoach(teamId: number, userIdToDemote: string): Promise<void> {
  const currentUser = await authApi.CheckAuth();

  const { data: teamRow, error: teamErr } = await supabase
    .from('teams')
    .select('owner_user_id')
    .eq('team_id', teamId)
    .single();

  if (teamErr) throw new Error(teamErr.message);
  if (teamRow.owner_user_id !== currentUser.id) {
    throw new Error('Only the team owner can remove coaches.');
  }

  if (userIdToDemote === teamRow.owner_user_id) {
    throw new Error('You cannot remove the owner as a coach.');
  }

  const { error } = await supabase
    .from('team_coaches')
    .delete()
    .eq('team_id', teamId)
    .eq('user_id', userIdToDemote);

  if (error) throw new Error(error.message);
}

export async function createTeamGroup(teamId: number, groupName: string): Promise<void> {
  const editor = await getTeamEditor(teamId);
  if (editor.role !== 'owner' && editor.role !== 'coach') {
    throw new Error('You do not have permission to manage groups.');
  }

  const { error } = await supabase.from('team_groups').insert({
    team_id: teamId,
    group_name: groupName,
  });

  if (error) throw new Error(error.message);
}

export async function deleteTeamGroup(teamId: number, groupId: number): Promise<void> {
  const editor = await getTeamEditor(teamId);
  if (editor.role !== 'owner' && editor.role !== 'coach') {
    throw new Error('You do not have permission to manage groups.');
  }

  const { error } = await supabase.from('team_groups').delete().eq('group_id', groupId).eq('team_id', teamId);
  if (error) throw new Error(error.message);
}

export async function setMemberGroup(params: {
  teamId: number;
  groupId: number;
  userId: string;
}): Promise<void> {
  const { teamId, groupId, userId } = params;
  const editor = await getTeamEditor(teamId);
  if (editor.role !== 'owner' && editor.role !== 'coach') {
    throw new Error('You do not have permission to manage groups.');
  }

  const { error } = await supabase.from('team_group_members').upsert({
    group_id: groupId,
    user_id: userId,
  });

  if (error) throw new Error(error.message);
}

export async function clearMemberGroup(params: {
  teamId: number;
  groupId: number;
  userId: string;
}): Promise<void> {
  const { teamId, groupId, userId } = params;
  const editor = await getTeamEditor(teamId);
  if (editor.role !== 'owner' && editor.role !== 'coach') {
    throw new Error('You do not have permission to manage groups.');
  }

  const { error } = await supabase
    .from('team_group_members')
    .delete()
    .eq('group_id', groupId)
    .eq('user_id', userId);

  if (error) throw new Error(error.message);
}
