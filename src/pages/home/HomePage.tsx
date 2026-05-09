import { Button, Card } from 'react-bootstrap';
import { useAuth } from '../../hooks/useAuth';
import { logoutUser } from '../../api/auth';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark">
      <Card className="p-3" style={{ minWidth: 360 }}>
        <Card.Body>
          <h3 className="mb-3">Welcome!</h3>
          <p className="text-muted">{user?.email}</p>
          <Button variant="primary" onClick={logoutUser}>Sign out</Button>
        </Card.Body>
      </Card>
    </div>
  );
}