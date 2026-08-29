import type { ReactNode } from 'react';
import { Card } from 'react-bootstrap';

interface ManagementCardProps {
  title: ReactNode;
  subtitle?: ReactNode;
  children?: ReactNode;
  actions: ReactNode;
  className?: string;
}

export default function ManagementCard({
  title,
  subtitle,
  children,
  actions,
  className = '',
}: ManagementCardProps) {
  return (
    <Card className={`h-100 bg-dark border-secondary shadow-sm ${className}`.trim()}>
      <Card.Body className="d-flex flex-column">
        <div className="mb-3">
          <h5 className="text-light mb-1">{title}</h5>
          {subtitle && <div className="text-muted mb-0">{subtitle}</div>}
        </div>
        {children && <div className="flex-grow-1">{children}</div>}
        {!children && <div className="flex-grow-1" />}
        <div className="d-flex flex-column flex-sm-row flex-wrap gap-2 mt-auto pt-3 border-secondary">
          {actions}
        </div>
      </Card.Body>
    </Card>
  );
}
