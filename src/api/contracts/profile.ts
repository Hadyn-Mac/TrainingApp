import type { Profile, UserRole } from '../../models';

export interface GetProfileRequest {
  userId: string;
}

export type GetProfileResponse = Profile;

export interface GetEmailsByRoleRequest {
  role: UserRole;
}

export type GetEmailsByRoleResponse = string[];

export interface ProfileApi {
  getProfile(request: GetProfileRequest): Promise<GetProfileResponse>;
  getEmailsByRole(request: GetEmailsByRoleRequest): Promise<GetEmailsByRoleResponse>;
}
