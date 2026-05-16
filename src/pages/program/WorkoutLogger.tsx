import { useNavigate } from "react-router-dom";
import {
  Container,
  Button,
  Badge,
  Card,
  Row,
  Col,
  Form,
} from "react-bootstrap";
import PageLoader from "../../components/common/PageLoader";
import { useToastContext } from "../../context/ToastContext";
import { useWorkoutLogger } from "../../hooks/program/useWorkoutLogger";
import DeleteButton from "../../components/common/DeleteButton";

export default function WorkoutLoggerPage() {
  const navigate = useNavigate();
  const { showToast } = useToastContext();

  const {
    program,
    weeks,
    days,
    activeExercises,
    actuals,
    loading,
    selectedWeek,
    setSelectedWeek,
    selectedDay,
    setSelectedDay,
    addSet,
    updateSet,
    deleteSet,
  } = useWorkoutLogger({ showToast });

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="app-page">
      <Container className="app-container">
        {/* --- Header Section --- */}
        <div className="page-toolbar">
          <Button
            variant="outline-secondary"
            className="mobile-full"
            onClick={() => navigate(`/myPrograms`)}
          >
            Back
          </Button>
          <div className="text-center">
            <h2 className="text-light mb-1">Log Training Session</h2>
            <p className="text-muted mb-0 small fst-italic">
              {program?.programName || "Unnamed Program"}
            </p>
          </div>
          {/* Empty spacer div to maintain centered header flex alignment on desktop if needed */}
          <div className="d-none d-sm-block" style={{ width: "84px" }}></div>
        </div>

        {/* --- Navigation Badges Row --- */}
        <Card className="navigation-panel mb-4 p-3 bg-dark border-secondary shadow-sm">
          {/* Weeks Selection Track */}
          <div className="mb-3">
            <span className="text-muted small fw-bold d-block mb-2 text-uppercase">
              Weeks:
            </span>
            <div className="d-flex flex-wrap gap-2">
              {weeks.map((w, index) => (
                <Badge
                  key={w.weekId}
                  pill
                  bg={selectedWeek === w.weekId ? "primary" : "secondary"}
                  style={{
                    cursor: "pointer",
                    padding: "10px 16px",
                    fontSize: "0.9rem",
                  }}
                  onClick={() => setSelectedWeek(w.weekId)}
                >
                  Week {index + 1}
                </Badge>
              ))}
            </div>
          </div>

          {/* Days Selection Track */}
          {selectedWeek && days.length > 0 && (
            <div className="pt-2 border-top border-secondary">
              <span className="text-muted small fw-bold d-block mb-2 text-uppercase">
                Days:
              </span>
              <div className="d-flex flex-wrap gap-2">
                {days.map((d, index) => (
                  <Badge
                    key={d.dayId}
                    pill
                    bg={selectedDay === d.dayId ? "primary" : "secondary"}
                    style={{
                      cursor: "pointer",
                      padding: "10px 16px",
                      fontSize: "0.85rem",
                    }}
                    onClick={() => setSelectedDay(d.dayId)}
                  >
                    Day {index + 1}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* --- Live Workout Layout Display Loop --- */}
        <div className="workout-logger-workspace d-flex flex-column gap-3">
          {activeExercises.length === 0 ? (
            <p className="text-muted text-center py-4">
              No movements programmed.
            </p>
          ) : (
            activeExercises.map((exercise) => {
              const exerciseSets = actuals.filter(
                (act) => act.exerciseId === exercise.exerciseId,
              );

              return (
                <Card
                  key={exercise.exerciseId}
                  className="p-3 bg-dark border-secondary shadow-sm"
                >
                  <Card.Body className="p-1">
                    {/* Card Title Header with Custom Theme Badge */}
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <h5 className="fw-bold text-light mb-1">
                          {exercise.workoutName}
                        </h5>
                        <p className="text-muted small mb-3">
                          {exercise.setAmount ?? "?"} Sets x{" "}
                          {exercise.repAmount ?? "?"} Reps @ RPE{" "}
                          {exercise.rpe ?? "?"} / {exercise.weightPercent}%
                          {exercise.comments ? ` - ${exercise.comments}` : ""}
                        </p>
                      </div>
                      <span
                        className="badge rounded-pill bg-dark text-primary border border-secondary text-uppercase"
                        style={{ fontSize: "10px", padding: "5px 10px" }}
                      >
                        {exerciseSets.length} Sets Logged
                      </span>
                    </div>

                    {/* --- Input Tracking Rows Header (Desktop Only) --- */}
                    {exerciseSets.length > 0 && (
                      <Row className="g-2 mb-2 d-none d-sm-flex align-items-center text-muted small fw-bold text-uppercase text-center">
                        <Col sm={1}>Set</Col>
                        <Col sm={2}>Lbs/Kg</Col>
                        <Col sm={2}>Reps</Col>
                        <Col sm={2}>RPE</Col>
                        <Col sm={4} className="text-start">
                          Comments
                        </Col>
                        <Col sm={1}></Col>
                      </Row>
                    )}

                    {/* --- Input Tracking Rows Loop --- */}
                    <div className="d-flex flex-column gap-2 mb-3">
                      {exerciseSets.map((set, setIdx) => (
                        <Row
                          key={set.actualId || setIdx}
                          className="g-2 align-items-center text-centerborder-secondary pb-3 pb-sm-0 mb-2 mb-sm-0"
                        >
                          {/* Set Label */}
                          <Col
                            xs={12}
                            sm={1}
                            className="text-sm-center text-start text-muted fw-bold"
                          >
                            <span className="d-sm-none text-uppercase small me-2">
                              Set:
                            </span>
                            {setIdx + 1}
                          </Col>

                          {/* Weight Log Field */}
                          <Col xs={4} sm={2}>
                            <Form.Group>
                              <Form.Label className="d-sm-none small text-muted fw-bold text-uppercase">
                                Lbs/Kg
                              </Form.Label>
                              <Form.Control
                                type="number"
                                step="5"
                                className="text-center"
                                defaultValue={set.actualWeight ?? ""}
                                placeholder="Weight"
                                onBlur={(e) =>
                                  updateSet({
                                    ...set,
                                    actualWeight: e.target.value
                                      ? Number(e.target.value)
                                      : null,
                                  })
                                }
                              />
                            </Form.Group>
                          </Col>

                          {/* Reps Log Field */}
                          <Col xs={4} sm={2}>
                            <Form.Group>
                              <Form.Label className="d-sm-none small text-muted fw-bold text-uppercase">
                                Reps
                              </Form.Label>
                              <Form.Control
                                type="number"
                                className="text-center"
                                defaultValue={set.actualReps ?? ""}
                                placeholder="Reps"
                                onBlur={(e) =>
                                  updateSet({
                                    ...set,
                                    actualReps: e.target.value
                                      ? Number(e.target.value)
                                      : null,
                                  })
                                }
                              />
                            </Form.Group>
                          </Col>

                          {/* RPE Log Field */}
                          <Col xs={4} sm={2}>
                            <Form.Group>
                              <Form.Label className="d-sm-none small text-muted fw-bold text-uppercase">
                                RPE
                              </Form.Label>
                              <Form.Control
                                type="number"
                                step="0.5"
                                className="text-center"
                                defaultValue={set.actualRpe ?? ""}
                                placeholder="RPE"
                                onBlur={(e) =>
                                  updateSet({
                                    ...set,
                                    actualRpe: e.target.value
                                      ? Number(e.target.value)
                                      : null,
                                  })
                                }
                              />
                            </Form.Group>
                          </Col>

                          {/* Performance Context Notes */}
                          <Col xs={12} sm={4}>
                            <Form.Group>
                              <Form.Label className="d-sm-none small text-muted fw-bold text-uppercase text-start d-block">
                                Comments
                              </Form.Label>
                              <Form.Control
                                className="text-start"
                                defaultValue={set.actualComments ?? ""}
                                placeholder="How did it feel?"
                                onBlur={(e) =>
                                  updateSet({
                                    ...set,
                                    actualComments: e.target.value || null,
                                  })
                                }
                              />
                            </Form.Group>
                          </Col>

                          {/* Delete Entry Row Icon */}
                          <Col xs={3} sm={1} className="text-end">
                            <DeleteButton
                              className="w-100 mobile-full"
                              onDelete={() => deleteSet(set.actualId)}
                              message="Remove this log entry row?"
                            />
                          </Col>
                        </Row>
                      ))}
                    </div>

                    {/* --- Dotted "+ Add Set Record" Action Card for each movement --- */}
                    <Card
                      role="button"
                      className="border-dashed clickable-card bg-transparent mt-2"
                      onClick={() => addSet(exercise.exerciseId)}
                    >
                      <Card.Body className="text-center py-2 text-primary fw-bold text-uppercase small">
                        + Add Set Record
                      </Card.Body>
                    </Card>
                  </Card.Body>
                </Card>
              );
            })
          )}
        </div>
      </Container>
    </div>
  );
}
