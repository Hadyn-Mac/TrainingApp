import { apiBackend } from '../backend';
import { handleApiCall } from '../errors';
import type { GetEmailsByRoleRequest, GetProfileRequest } from '../contracts';

export const profileHandler = {
  getProfile: (request: GetProfileRequest) =>
    handleApiCall(() => apiBackend.profile.getProfile(request), 'Unable to load the profile.'),

  getEmailsByRole: (request: GetEmailsByRoleRequest) =>
    handleApiCall(
      () => apiBackend.profile.getEmailsByRole(request),
      'Unable to load email addresses.',
    ),
};
