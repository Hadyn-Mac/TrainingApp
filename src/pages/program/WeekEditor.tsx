import { Button, Col, Container, Row } from "react-bootstrap";
import DeleteButton from "../../components/common/DeleteButton";
import PageLoader from "../../components/common/PageLoader";
import { useToastContext } from "../../context/ToastContext";
import { useWeekEditor } from "../../hooks/program/useWeekEditor";
import { useNavigate } from "react-router-dom";
import AddActionCard from "../../components/program/AddActionCard";
import ManagementCard from "../../components/program/ManagementCard";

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
              <ManagementCard
                title={`Day ${day.dayNumber}`}
                subtitle={
                    <span
                      className="badge rounded-pill bg-dark text-primary border border-secondary text-uppercase"
                      style={{ fontSize: "10px", padding: "5px 10px" }}
                    >
                      {day.exercises.length} Exercises
                    </span>
                }
                actions={
                  <>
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
                  </>
                }
              >
                  <div
                    className="overflow-y-auto pe-1 mb-3"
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
              </ManagementCard>
            </Col>
          ))}

          {/* "Add Day" Dotted Card */}
          <Col lg={3} sm={6} xs={12}>
            <AddActionCard label="Add day" onAdd={addDay} minHeight={250} />
          </Col>
        </Row>
      </Container>
    </div>
  );
}
