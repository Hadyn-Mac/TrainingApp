import { Toast, ToastContainer } from 'react-bootstrap';

export type ToastType = 'success' | 'danger' | 'warning' | 'info';

interface AppToastProps {
  message: string | null;
  type?: ToastType;
  onClose: () => void;
  delay?: number;
}

export default function AppToast({ message, type = 'success', onClose, delay = 3000 }: AppToastProps) {
  const icons: Record<ToastType, string> = {
    success: '✓',
    danger: '✕',
    warning: '⚠',
    info: 'ℹ'
  };

  return (
    <ToastContainer position="bottom-end" className="p-3" style={{ zIndex: 9999 }}>
      <Toast show={Boolean(message)} onClose={onClose} delay={delay} autohide bg={type}>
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
