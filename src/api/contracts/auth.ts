import type { CurrentUser } from '../../models';

export interface LoginRequest {
  email: string;
  password: string;
}

export type LoginResponse = CurrentUser;

export interface RegisterRequest extends LoginRequest {
  firstName: string;
  lastName: string;
}

export type RegisterResponse = CurrentUser;

export interface PasswordResetRequest {
  email: string;
}

export interface UpdatePasswordRequest {
  password: string;
}

export type AuthenticatedUserResponse = CurrentUser;

export type AuthStateListener = (user: AuthenticatedUserResponse | null) => void;

export interface AuthApi {
  login(request: LoginRequest): Promise<LoginResponse>;
  register(request: RegisterRequest): Promise<RegisterResponse>;
  logout(): Promise<void>;
  getAuthenticatedUser(): Promise<AuthenticatedUserResponse>;
  getSessionUser(): Promise<AuthenticatedUserResponse | null>;
  requestPasswordReset(request: PasswordResetRequest): Promise<void>;
  updatePassword(request: UpdatePasswordRequest): Promise<void>;
  onAuthStateChange(listener: AuthStateListener): () => void;
}
