import { createContext, useContext } from 'react';
import type { ToastType } from '../components/common/AppToast';

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

export const ToastContext = createContext<ToastContextType>({
  showToast: () => {}
});

export function useToastContext() {
  return useContext(ToastContext);
}