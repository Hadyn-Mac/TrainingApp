import { Toast, ToastContainer } from 'react-bootstrap';
import { useState, useEffect } from 'react';

export type ToastType = 'success' | 'danger' | 'warning' | 'info';

interface AppToastProps {
  message: string | null;
  type?: ToastType;
  onClose: () => void;
  delay?: number;
}

export default function AppToast({ message, type = 'success', onClose, delay = 3000 }: AppToastProps) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (message) setShow(true);
  }, [message]);

  function handleClose() {
    setShow(false);
    onClose();
  }

  const icons: Record<ToastType, string> = {
    success: '✓',
    danger: '✕',
    warning: '⚠',
    info: 'ℹ'
  };

  return (
    <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 9999 }}>
      <Toast show={show} onClose={handleClose} delay={delay} autohide bg={type}>
        <Toast.Header>
          <strong className="me-auto">{icons[type]} {type.charAt(0).toUpperCase() + type.slice(1)}</strong>
        </Toast.Header>
        <Toast.Body className={type === 'danger' || type === 'success' ? 'text-white' : ''}>
          {message}
        </Toast.Body>
      </Toast>
    </ToastContainer>
  );
}