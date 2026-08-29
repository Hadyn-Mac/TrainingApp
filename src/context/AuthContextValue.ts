import { createContext, useContext } from 'react';
import type { CurrentUser, UserRole } from '../models';

export interface AuthContextValue {
  user: CurrentUser | null;
  role: UserRole | null;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  role: null,
  loading: true,
});

export function useAuthContext() {
  return useContext(AuthContext);
}
