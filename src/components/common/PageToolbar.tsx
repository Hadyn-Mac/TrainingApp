import type { ReactNode } from 'react';
import { Button } from 'react-bootstrap';

interface PageToolbarProps {
  title: ReactNode;
  subtitle?: ReactNode;
  onBack?: () => void;
  actionLabel?: string;
  onAction?: () => void;
}

export default function PageToolbar({
  title,
  subtitle,
  onBack,
  actionLabel,
  onAction,
}: PageToolbarProps) {
  return (
    <div className="page-toolbar">
      {onBack && (
        <Button variant="outline-secondary" className="mobile-full" onClick={onBack}>
          Back
        </Button>
      )}
      <div className={onBack ? 'text-center' : undefined}>
        <h2 className="text-light mb-1">{title}</h2>
        {subtitle && <p className="text-muted mb-0">{subtitle}</p>}
      </div>
      {actionLabel && onAction ? (
        <Button variant="primary" className="mobile-full" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : onBack ? (
        <div className="page-toolbar-spacer" aria-hidden="true" />
      ) : null}
    </div>
  );
}
