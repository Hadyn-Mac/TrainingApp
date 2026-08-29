import { Badge } from 'react-bootstrap';

interface ProgramStatusBadgeProps {
  status: string;
}

function statusVariant(status: string) {
  const normalized = status.toLowerCase();
  if (normalized.includes('active') || normalized.includes('progress')) return 'success';
  if (normalized.includes('complete') || normalized.includes('finish')) return 'primary';
  if (normalized.includes('draft') || normalized.includes('new')) return 'secondary';
  return 'secondary';
}

export default function ProgramStatusBadge({ status }: ProgramStatusBadgeProps) {
  return <Badge bg={statusVariant(status)}>{status}</Badge>;
}
