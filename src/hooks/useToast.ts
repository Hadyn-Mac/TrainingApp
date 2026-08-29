import { useCallback, useState } from 'react';
import type { ToastType } from '../components/common/AppToast';

export function useToast() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<ToastType>('success');

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    setToastMessage(message);
    setToastType(type);
  }, []);

  const clearToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  return { toastMessage, toastType, showToast, clearToast };
}
