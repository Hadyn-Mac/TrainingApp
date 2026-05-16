import { Button, Card, Col, Container, Row } from "react-bootstrap";
import DeleteButton from "../../components/common/DeleteButton";
import PageLoader from "../../components/common/PageLoader";
import { useToastContext } from "../../context/ToastContext";
import { useWeekEditor } from "../../hooks/program/useWeekEditor";
import { useNavigate } from "react-router-dom";

export default function WeekEditorPage() {
  const { showToast } = useToastContext();
  const navigate = useNavigate();
  const { programId, week, days, loading, addDay, deleteDay } = useWeekEditor({
    showToast,
  });

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="app-page">
      <Container className="app-container">
        {/* Header Section */}
        <div className="page-toolbar">
          <Button
            variant="outline-secondary"
            className="mobile-full"
            onClick={() => navigate(`/myPrograms/programEditor/${programId}`)}
          >
            Back
          </Button>
          <div className="text-center">
            <h2 className="text-light mb-1">Week {week?.weekNumber}</h2>
            <p className="text-muted mb-0 small fw-bold text-uppercase">
              Manage training days
            </p>
          </div>
          <Button variant="primary" className="mobile-full" onClick={addDay}>
            + Add Day
          </Button>
        </div>

        {/* 3-Column Grid (lg={4}) */}
        <Row className="g-3">
          {days.map((day) => (
            <Col key={day.dayId} lg={3} sm={6} xs={12}>
              <Card className="h-100 bg-dark border-secondary shadow-sm">
                <Card.Body className="d-flex flex-column">
                  {/* Card Header with Theme Green Badge */}
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h6 className="text-light fw-bold mb-0">
                      Day {day.dayNumber}
                    </h6>
                    <span
                      className="badge rounded-pill bg-dark text-primary border border-secondary text-uppercase"
                      style={{ fontSize: "10px", padding: "5px 10px" }}
                    >
                      {day.exercises.length} Exercises
                    </span>
                  </div>

                  {/* Compact Scrollable Exercise List */}
                  <div
                    className="flex-grow-1 overflow-y-auto pe-1 mb-3"
                    style={{
                      maxHeight: "160px",
                      minHeight: "120px",
                      scrollbarWidth: "thin",
                    }}
                  >
                    {day.exercises.length > 0 ? (
                      day.exercises.map((ex, idx) => (
                        <div
                          key={idx}
                          className="mb-2 border-bottom border-secondary pb-1"
                        >
                          <p className="text-white fw-bold mb-0 small text-truncate">
                            {ex.workoutName}
                          </p>
                          <p
                            className="text-muted mb-0"
                            style={{ fontSize: "11px" }}
                          >
                            {ex.setAmount}x{ex.repAmount} @ RPE {ex.rpe} /{" "}
                            {ex.weightPercent}%
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-muted small fst-italic mt-2">
                        No exercises added.
                      </p>
                    )}
                  </div>

                  {/* Action Row */}
                  <div className="d-flex flex-column flex-sm-row gap-2 mt-auto pt-3 border-secondary">
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      className="mobile-full"
                      onClick={() =>
                        navigate(
                          `/myPrograms/programEditor/${programId}/week/${week?.weekId}/day/${day.dayId}`,
                        )
                      }
                    >
                      Edit
                    </Button>
                    <DeleteButton
                      className="mobile-full"
                      onDelete={() => deleteDay(day.dayId)}
                      message={`Delete Day ${day.dayNumber}?`}
                    />
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}

          {/* "Add Day" Dotted Card */}
          <Col lg={3} sm={6} xs={12}>
            <Card
              role="button"
              onClick={addDay}
              className="h-100 border-dashed bg-transparent clickable-card"
              style={{ minHeight: "250px" }}
            >
              <Card.Body className="d-flex flex-column justify-content-center align-items-center text-muted">
                <div className="fs-1 text-primary">+</div>
                <div className="fw-bold text-uppercase small">Add day</div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
}
