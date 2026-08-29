import { Button, Card, Col, Container, Row, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useToastContext } from '../../context/ToastContext';
import { useAuth } from '../../hooks/useAuth';
import ProgramStatusBadge from '../program/shared/ProgramStatusBadge';
import { usePrograms } from '../program/shared/usePrograms';

export default function HomePage() {
  const { user } = useAuth();
  const { showToast } = useToastContext();
  const navigate = useNavigate();
  const { programs, loading } = usePrograms({ showToast });
  const trainingPrograms = programs.filter((program) => !program.isTemplate);
  const templates = programs.filter((program) => program.isTemplate);
  const latestProgram = [...trainingPrograms].sort(
    (left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt),
  )[0];
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ');
  const displayName = fullName || user?.email?.split('@')[0] || 'athlete';

  return (
    <div className="app-page">
      <Container className="app-container dashboard-container">
        <div className="dashboard-hero mb-4">
          <p className="text-primary fw-bold mb-2">TRAINING DASHBOARD</p>
          <h1 className="text-light mb-2">Welcome back, {displayName}</h1>
          <p className="text-muted mb-0">Pick up where you left off or build your next training block.</p>
        </div>

        {loading ? (
          <div className="d-flex align-items-center gap-2 text-muted py-5">
            <Spinner animation="border" size="sm" /> Loading your training…
          </div>
        ) : (
          <>
            <Row className="g-3 mb-4">
              <Col sm={6} lg={3}>
                <Card className="dashboard-stat h-100">
                  <Card.Body>
                    <span className="dashboard-stat-value">{trainingPrograms.length}</span>
                    <span className="dashboard-stat-label">Programs</span>
                  </Card.Body>
                </Card>
              </Col>
              <Col sm={6} lg={3}>
                <Card className="dashboard-stat h-100">
                  <Card.Body>
                    <span className="dashboard-stat-value">{templates.length}</span>
                    <span className="dashboard-stat-label">Templates</span>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            <Row className="g-4">
              <Col lg={8}>
                <Card className="h-100 dashboard-primary-card">
                  <Card.Body className="p-4">
                    {latestProgram ? (
                      <>
                        <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
                          <ProgramStatusBadge status={latestProgram.programStatusText} />
                          <span className="text-muted small">
                            Updated {new Date(latestProgram.updatedAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-muted small mb-2">CONTINUE TRAINING</p>
                        <h3 className="text-light mb-2">{latestProgram.programName}</h3>
                        <p className="text-muted mb-4">Open the logger and continue recording your planned work.</p>
                        <div className="d-flex flex-column flex-sm-row gap-2">
                          <Button onClick={() => navigate(`/myprograms/workoutlogger/${latestProgram.programId}`)}>
                            Log workout
                          </Button>
                          <Button
                            variant="outline-secondary"
                            onClick={() => navigate(`/myprograms/programEditor/${latestProgram.programId}`)}
                          >
                            Edit program
                          </Button>
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="text-muted small mb-2">GET STARTED</p>
                        <h3 className="text-light mb-2">Build your first training program</h3>
                        <p className="text-muted mb-4">Add weeks, days, and exercise prescriptions in a structured block.</p>
                        <Button onClick={() => navigate('/myprograms/programEditor')}>Create program</Button>
                      </>
                    )}
                  </Card.Body>
                </Card>
              </Col>

              <Col lg={4}>
                <Card className="h-100">
                  <Card.Body className="p-4 d-flex flex-column">
                    <h5 className="text-light mb-3">Quick actions</h5>
                    <div className="d-grid gap-2">
                      <Button variant="outline-secondary" onClick={() => navigate('/myprograms')}>
                        View all programs
                      </Button>
                      <Button variant="outline-secondary" onClick={() => navigate('/myprograms/programEditor')}>
                        Create new program
                      </Button>
                      {templates.length > 0 && (
                        <Button variant="outline-secondary" onClick={() => navigate('/myprograms')}>
                          Create from template
                        </Button>
                      )}
                    </div>
                    <p className="text-muted small mt-auto mb-0 pt-4">
                      Templates preserve your planned training structure without copying workout results.
                    </p>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </>
        )}
      </Container>
    </div>
  );
}
