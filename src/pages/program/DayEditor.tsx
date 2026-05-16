import { Button, Card, Col, Container, Row, Form } from "react-bootstrap";
import { useNavigate, useParams } from "react-router-dom";
import DeleteButton from "../../components/common/DeleteButton";
import PageLoader from "../../components/common/PageLoader";
import { useToastContext } from "../../context/ToastContext";
import { useDayEditor } from "../../hooks/program/useDayEditor";

export default function DayEditorPage() {
  const { showToast } = useToastContext();
  const navigate = useNavigate();
  const { programId, weekId } = useParams();

  const {
    day,
    exercises,
    workoutTypes,
    availableWorkouts,
    loading,
    addExercise,
    updateExercise,
    deleteExercise,
    handleTypeChange,
  } = useDayEditor({ showToast });

  if (loading) return <PageLoader />;

  return (
    <div className="app-page">
      <Container className="app-container">
        {/* --- Header Section --- */}
        <div className="page-toolbar">
          <Button
            variant="outline-secondary"
            className="mobile-full"
            onClick={() =>
              navigate(`/myPrograms/programEditor/${programId}/week/${weekId}`)
            }
          >
            Back
          </Button>
          <div className="text-center">
            <h2 className="text-light mb-1">Day {day?.dayNumber}</h2>
            <p className="text-muted mb-0 small fw-bold text-uppercase">
              Configure Training Session
            </p>
          </div>
          <Button
            variant="primary"
            className="mobile-full"
            onClick={addExercise}
          >
            + Add Exercise
          </Button>
        </div>

        {/* --- Exercises List --- */}
        <div className="d-flex flex-column gap-3">
          {exercises.length > 0 ? (
            <>
              {exercises.map((ex) => (
                <Card
                  key={ex.exerciseId}
                  className="p-3 border-0 shadow-sm bg-dark-card"
                >
                  <Row className="g-2 align-items-end">
                    {/* Category Selector */}
                    <Col xl={2} lg={3} sm={6} xs={12}>
                      <Form.Group>
                        <Form.Label className="small text-muted fw-bold text-uppercase">
                          Type
                        </Form.Label>
                        <Form.Select
                          value={ex.workoutTypeCode ?? ""}
                          onChange={(e) =>
                            handleTypeChange(
                              ex.exerciseId,
                              Number(e.target.value),
                            )
                          }
                        >
                          <option value="">Category</option>
                          {workoutTypes.map((t) => (
                            <option
                              key={t.workoutTypeCode}
                              value={t.workoutTypeCode}
                            >
                              {t.workoutTypeText}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>

                    {/* Exercise Selector */}
                    <Col xl={2} lg={3} sm={6} xs={12}>
                      <Form.Group>
                        <Form.Label className="small text-muted fw-bold text-uppercase">
                          Exercise
                        </Form.Label>
                        <Form.Select
                          disabled={!ex.workoutTypeCode}
                          value={ex.workoutCode ?? ""}
                          onChange={(e) =>
                            updateExercise({
                              ...ex,
                              workoutCode: Number(e.target.value),
                            })
                          }
                        >
                          <option value="">Select Exercise</option>
                          {(availableWorkouts[ex.workoutTypeCode!] || []).map(
                            (w) => (
                              <option key={w.workoutCode} value={w.workoutCode}>
                                {w.workoutText}
                              </option>
                            ),
                          )}
                        </Form.Select>
                      </Form.Group>
                    </Col>

                    {/* Performance Metrics (Explicit Fields) */}
                    <Col xl={4} lg={6} xs={12}>
                      <div className="metric-grid">
                        <div>
                          <Form.Label className="small text-muted fw-bold text-uppercase">
                            Sets
                          </Form.Label>
                          <Form.Control
                            type="number"
                            className="text-center"
                            defaultValue={ex.setAmount ?? ""}
                            onBlur={(e) =>
                              updateExercise({
                                ...ex,
                                setAmount: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div>
                          <Form.Label className="small text-muted fw-bold text-uppercase">
                            Reps
                          </Form.Label>
                          <Form.Control
                            type="number"
                            className="text-center"
                            defaultValue={ex.repAmount ?? ""}
                            onBlur={(e) =>
                              updateExercise({
                                ...ex,
                                repAmount: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div>
                          <Form.Label className="small text-muted fw-bold text-uppercase">
                            Lbs/Kg
                          </Form.Label>
                          <Form.Control
                            type="number"
                            step="5"
                            className="text-center"
                            defaultValue={ex.weight ?? ""}
                            onBlur={(e) =>
                              updateExercise({
                                ...ex,
                                weight: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div>
                          <Form.Label className="small text-muted fw-bold text-uppercase">
                            %
                          </Form.Label>
                          <Form.Control
                            type="number"
                            step="10"
                            className="text-center"
                            defaultValue={ex.weightPercent ?? ""}
                            onBlur={(e) =>
                              updateExercise({
                                ...ex,
                                weightPercent: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                        <div>
                          <Form.Label className="small text-muted fw-bold text-uppercase">
                            RPE
                          </Form.Label>
                          <Form.Control
                            type="number"
                            step="0.5"
                            className="text-center"
                            defaultValue={ex.rpe ?? ""}
                            onBlur={(e) =>
                              updateExercise({
                                ...ex,
                                rpe: Number(e.target.value),
                              })
                            }
                          />
                        </div>
                      </div>
                    </Col>

                    {/* Notes */}
                    <Col xl={3} lg={10} sm={9} xs={12}>
                      <Form.Group>
                        <Form.Label className="small text-muted fw-bold text-uppercase">
                          Notes
                        </Form.Label>
                        <Form.Control
                          placeholder="Tempo, rest, equipment..."
                          defaultValue={ex.comments ?? ""}
                          onBlur={(e) =>
                            updateExercise({ ...ex, comments: e.target.value })
                          }
                        />
                      </Form.Group>
                    </Col>

                    {/* Delete Action */}
                    <Col xl={1} lg={2} sm={3} xs={12} className="text-end">
                      <DeleteButton
                        className="mobile-full"
                        onDelete={() => deleteExercise(ex.exerciseId)}
                        message="Remove this exercise?"
                      />
                    </Col>
                  </Row>
                </Card>
              ))}

              {/* --- Add Another Exercise Button --- */}
              <Card
                className="border-dashed clickable-card bg-transparent mt-2"
                onClick={addExercise}
                role="button"
              >
                <Card.Body className="text-center py-3 text-primary fw-bold text-uppercase">
                  + Add Another Exercise
                </Card.Body>
              </Card>
            </>
          ) : (
            /* --- Empty State --- */
            <Card
              role="button"
              onClick={addExercise}
              className="border-dashed bg-transparent clickable-card py-5"
            >
              <Card.Body className="d-flex flex-column justify-content-center align-items-center text-muted">
                <h4 className="text-light mb-2">Empty Training Session</h4>
                <p className="small mb-4 text-center">
                  You haven't added any exercises to Day {day?.dayNumber} yet.
                </p>
                <div className="fs-1 text-primary">+</div>
                <div className="fw-bold text-primary text-uppercase">
                  Add First Exercise
                </div>
              </Card.Body>
            </Card>
          )}
        </div>
      </Container>
    </div>
  );
}
