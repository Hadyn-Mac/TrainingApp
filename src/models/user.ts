export interface CurrentUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
}

export type UserRole = 'user' | 'sysadmin';

export interface Profile {
  id: string;
  role: UserRole;
  firstName?: string;
  lastName?: string;
  email: string;
}