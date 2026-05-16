// pages/program/MyProgramsPage.tsx

import { useNavigate } from "react-router-dom";

import { Container, Button, Card, Row, Col } from "react-bootstrap";

import DeleteButton from "../../components/common/DeleteButton";

import PageLoader from "../../components/common/PageLoader";

import { useToastContext } from "../../context/ToastContext";

import { useMyPrograms } from "../../hooks/program/useMyPrograms";

export default function MyProgramsPage() {
  const navigate = useNavigate();

  const { showToast } = useToastContext();

  const { programs, loading, deleteProgram } = useMyPrograms({
    showToast,
  });

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="app-page">
      <Container className="app-container">
        <div className="page-toolbar">
          <div>
            <h2 className="text-light mb-1">My Programs</h2>

            <p className="text-muted mb-0 small fw-bold text-uppercase">
              Create and manage your workout programs
            </p>
          </div>

          <Button
            variant="primary"
            className="mobile-full"
            onClick={() => navigate("/myPrograms/programEditor")}
          >
            New Program
          </Button>
        </div>

        <Row className="g-4">
          {programs.map((program) => (
            <Col key={program.programId} xl={3} lg={4} sm={6} xs={12}>
              <Card className="h-100 p-3">
                <Card.Body className="d-flex flex-column">
                  <div className="mb-3">
                    <h5 className="text-light mb-1">{program.programName}</h5>

                    <p className="text-muted mb-0">
                      {program.programStatusText}
                    </p>
                  </div>

                  <div className="d-flex flex-column flex-sm-row gap-2 mt-auto">
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      className="mobile-full"
                      onClick={() =>
                        navigate(
                          `/myPrograms/programEditor/${program.programId}`,
                        )
                      }
                    >
                      Edit
                    </Button>
                    <DeleteButton
                      className="mobile-full"
                      onDelete={() => deleteProgram(program.programId)}
                      message={`Are you sure you want to delete "${program.programName}"?`}
                    />

                    <Button
                      variant="outline-secondary"
                      size="sm"
                      className="mobile-full"
                      onClick={() =>
                        navigate(
                          `/myPrograms/workoutlogger/${program.programId}`,
                        )
                      }
                    >
                      Log workout
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}

          {programs.length === 0 && (
            <Col xs={12}>
              <Card className="p-3 p-sm-5 text-center">
                <Card.Body>
                  <h5 className="text-light mb-2">No programs found</h5>

                  <p className="text-muted mb-4">
                    Create your first workout program
                  </p>

                  <Button
                    variant="primary"
                    onClick={() => navigate("/myPrograms/programEditor")}
                  >
                    Create Program
                  </Button>
                </Card.Body>
              </Card>
            </Col>
          )}
        </Row>
      </Container>
    </div>
  );
}
