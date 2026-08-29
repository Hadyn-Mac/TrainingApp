import { Button, Col, Container, Row } from "react-bootstrap";
import DeleteButton from "../../../components/common/DeleteButton";
import PageLoader from "../../../components/common/PageLoader";
import { useToastContext } from "../../../context/ToastContext";
import { useWeekEditor } from "./useWeekEditor";
import { useNavigate } from "react-router-dom";
import AddActionCard from "../../../components/common/AddActionCard";
import ManagementCard from "../shared/ManagementCard";
import AppBreadcrumbs from "../../../components/common/AppBreadcrumbs";
import PageToolbar from "../../../components/common/PageToolbar";

export default function WeekEditorPage() {
  const { showToast } = useToastContext();
  const navigate = useNavigate();
  const {
    programId, programName, isTemplate, week, days, dayCompletion, loading, duplicatingDayIds,
    addDay, duplicateDay, deleteDay,
  } = useWeekEditor({
    showToast,
  });

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="app-page">
      <Container className="app-container">
        <AppBreadcrumbs items={[
          { label: "My Programs", to: "/myprograms" },
          { label: programName || "Program", to: `/myprograms/programEditor/${programId}` },
          { label: `Week ${week?.weekNumber ?? ""}`.trim() },
        ]} />
        <PageToolbar
          title={`Week ${week?.weekNumber ?? ''}`.trim()}
          subtitle="Manage training days"
          onBack={() => navigate(`/myprograms/programEditor/${programId}`)}
          actionLabel="+ Add Day"
          onAction={addDay}
        />

        {/* 3-Column Grid (lg={4}) */}
        <Row className="g-3">
          {days.map((day) => (
            <Col key={day.dayId} lg={3} sm={6} xs={12}>
              <ManagementCard
                title={`Day ${day.dayNumber}`}
                subtitle={
                  <div className="d-flex flex-wrap gap-2">
                    <span className="exercise-count-badge badge rounded-pill bg-dark text-primary border border-secondary text-uppercase">
                      {day.exercises.length} Exercises
                    </span>
                    {!isTemplate && dayCompletion[day.dayId]?.totalExercises > 0 && (
                      <span className={`exercise-count-badge badge rounded-pill text-uppercase ${
                        dayCompletion[day.dayId].completedExercises
                          === dayCompletion[day.dayId].totalExercises
                          ? 'text-bg-success'
                          : 'text-bg-secondary'
                      }`}>
                        {dayCompletion[day.dayId].completedExercises}/
                        {dayCompletion[day.dayId].totalExercises} complete
                      </span>
                    )}
                  </div>
                }
                actions={
                  <>
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      className="mobile-full"
                      onClick={() =>
                        navigate(
                          `/myprograms/programEditor/${programId}/week/${week?.weekId}/day/${day.dayId}`,
                        )
                      }
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      className="mobile-full"
                      disabled={duplicatingDayIds.has(day.dayId)}
                      onClick={() => duplicateDay(day.dayId)}
                    >
                      {duplicatingDayIds.has(day.dayId) ? 'Duplicating…' : 'Duplicate'}
                    </Button>
                    <DeleteButton
                      className="mobile-full"
                      onDelete={() => deleteDay(day.dayId)}
                      message={`Delete Day ${day.dayNumber}?`}
                    />
                  </>
                }
              >
                  <div className="day-exercise-list overflow-y-auto pe-1 mb-3">
                    {day.exercises.length > 0 ? (
                      day.exercises.map((ex, idx) => (
                        <div
                          key={idx}
                          className="mb-2 border-bottom border-secondary pb-1"
                        >
                          <p className="text-white fw-bold mb-0 small text-truncate">
                            {ex.workoutName}
                          </p>
                          <p className="day-exercise-summary text-muted mb-0">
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
            <AddActionCard label="Add day" onAdd={addDay} size="tall" />
          </Col>
        </Row>
      </Container>
    </div>
  );
}
