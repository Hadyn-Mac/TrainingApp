import { useState } from 'react';
import type { ToastType } from '../components/common/AppToast';

export function useToast() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<ToastType>('success');

  function showToast(message: string, type: ToastType = 'success') {
    setToastMessage(message);
    setToastType(type);
  }

  function clearToast() {
    setToastMessage(null);
  }

  return { toastMessage, toastType, showToast, clearToast };
}