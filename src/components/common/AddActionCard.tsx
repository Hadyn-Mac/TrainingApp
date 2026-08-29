import type { KeyboardEvent } from 'react';
import { Card } from 'react-bootstrap';

interface AddActionCardProps {
  label: string;
  onAdd: () => void;
  minHeight?: number;
  compact?: boolean;
}

export default function AddActionCard({
  label,
  onAdd,
  minHeight,
  compact = false,
}: AddActionCardProps) {
  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onAdd();
    }
  }

  return (
    <Card
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={onAdd}
      onKeyDown={handleKeyDown}
      className="h-100 border-dashed clickable-card bg-transparent"
      style={minHeight ? { minHeight: `${minHeight}px` } : undefined}
    >
      <Card.Body
        className={
          compact
            ? 'text-center py-2 text-primary fw-bold text-uppercase small'
            : 'd-flex flex-column justify-content-center align-items-center text-muted'
        }
      >
        {compact ? (
          `+ ${label}`
        ) : (
          <>
            <div className="fs-1 text-primary">+</div>
            <div className="fw-bold text-uppercase small">{label}</div>
          </>
        )}
      </Card.Body>
    </Card>
  );
}
