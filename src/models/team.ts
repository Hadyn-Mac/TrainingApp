export type TeamRole = 'owner' | 'coach' | 'member' | 'none';

export interface TeamDto {
  teamId: number;
  teamName: string;
  ownerUserId: string;
  joinCode: string;
}

export interface TeamSummaryDto extends TeamDto {
  role: TeamRole;
}

export interface TeamMemberDto {
  teamId: number;
  userId: string;
  displayName?: string;
  email?: string;
}

export interface TeamCoachDto {
  teamId: number;
  userId: string;
  displayName?: string;
  email?: string;
}

export interface TeamEditorDto extends TeamDto {
  role: TeamRole;
  members: TeamMemberDto[];
  coaches: TeamCoachDto[];
  groups: TeamGroupDto[];
}

export interface TeamGroupDto {
  groupId: number;
  teamId: number;
  groupName: string;
  members: TeamMemberDto[];
}
