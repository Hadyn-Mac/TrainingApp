import { Button, Card, Col, Container, Row } from "react-bootstrap";

import DeleteButton from "../../components/common/DeleteButton";

import PageLoader from "../../components/common/PageLoader";

import { useToastContext } from "../../context/ToastContext";

import { useWeekEditor } from "../../hooks/program/useWeekEditor";
import { useNavigate } from "react-router-dom";
export default function WeekEditorPage() {
  const { showToast } = useToastContext();
  const navigate = useNavigate();
  const {
    programId,
    week,
    days,
    loading,

    addDay,
    deleteDay,
  } = useWeekEditor({
    showToast,
  });

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="app-page">
      <Container className="py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <Button
            variant="outline-secondary"
            onClick={() => navigate(`/myPrograms/programEditor/${programId}`)}
          >
            Back
          </Button>
          <div>
            <h2 className="text-light mb-1">Week {week?.weekNumber}</h2>

            <p className="text-muted mb-0 small fw-bold text-uppercase">
              Manage training days
            </p>
          </div>

          <Button variant="primary" onClick={addDay}>
            + Add Day
          </Button>
        </div>

        <Row className="g-4">
          {days.map((day) => (
            <Col key={day.dayId} xl={3} lg={4} md={6}>
              <Card className="h-100 p-3">
                <Card.Body className="d-flex flex-column">
                  <div className="mb-3">
                    <h5 className="text-light mb-1">Day {day.dayNumber}</h5>
                  </div>

                  <div className="d-flex gap-2 mt-auto">
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      onClick={() =>
                        navigate(
                          `/myPrograms/programEditor/${programId}/week/${week?.weekId}/day/${day.dayId}`,
                        )
                      }
                    >
                      Edit
                    </Button>

                    <DeleteButton
                      onDelete={() => deleteDay(day.dayId)}
                      message={`Are you sure you want to delete Day ${day.dayNumber}?`}
                    />
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}

          <Col xl={3} lg={4} md={6}>
            <Card
              role="button"
              onClick={addDay}
              className="h-100 border-dashed clickable-card"
            >
              <Card.Body
                className="d-flex flex-column justify-content-center align-items-center text-muted"
                style={{
                  minHeight: "200px",
                }}
              >
                <div className="fs-1">+</div>

                <div>Add day</div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
