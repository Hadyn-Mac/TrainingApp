import { apiBackend } from '../backend';
import { handleApiCall } from '../errors';
import type {
  AuthStateListener,
  LoginRequest,
  PasswordResetRequest,
  RegisterRequest,
  UpdatePasswordRequest,
} from '../contracts';

export const authHandler = {
  login: (request: LoginRequest) =>
    handleApiCall(() => apiBackend.auth.login(request), 'Unable to sign in.'),

  register: (request: RegisterRequest) =>
    handleApiCall(() => apiBackend.auth.register(request), 'Unable to create the account.'),

  logout: () =>
    handleApiCall(() => apiBackend.auth.logout(), 'Unable to sign out.'),

  getAuthenticatedUser: () =>
    handleApiCall(() => apiBackend.auth.getAuthenticatedUser(), 'User is not authenticated.'),

  getSessionUser: () =>
    handleApiCall(() => apiBackend.auth.getSessionUser(), 'Unable to restore the session.'),

  requestPasswordReset: (request: PasswordResetRequest) =>
    handleApiCall(
      () => apiBackend.auth.requestPasswordReset(request),
      'Unable to send the password reset email.',
    ),

  updatePassword: (request: UpdatePasswordRequest) =>
    handleApiCall(() => apiBackend.auth.updatePassword(request), 'Unable to update the password.'),

  onAuthStateChange: (listener: AuthStateListener) =>
    apiBackend.auth.onAuthStateChange(listener),
};
