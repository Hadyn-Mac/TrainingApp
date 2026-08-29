import { Button, Card, Container } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import AddActionCard from '../../components/program/AddActionCard';
import ExerciseEditorRow from '../../components/program/ExerciseEditorRow';
import PageLoader from '../../components/common/PageLoader';
import { useToastContext } from '../../context/ToastContext';
import { useDayEditor } from '../../hooks/program/useDayEditor';

export default function DayEditorPage() {
  const { showToast } = useToastContext();
  const navigate = useNavigate();
  const { programId, weekId } = useParams();
  const {
    day, exercises, workoutTypes, availableWorkouts, loading,
    addExercise, updateExercise, deleteExercise, handleTypeChange,
  } = useDayEditor({ showToast });

  if (loading) return <PageLoader />;

  return (
    <div className="app-page">
      <Container className="app-container">
        <div className="page-toolbar">
          <Button
            variant="outline-secondary"
            className="mobile-full"
            onClick={() => navigate(`/myPrograms/programEditor/${programId}/week/${weekId}`)}
          >
            Back
          </Button>
          <div className="text-center">
            <h2 className="text-light mb-1">Day {day?.dayNumber}</h2>
            <p className="text-muted mb-0 small fw-bold text-uppercase">
              Configure Training Session
            </p>
          </div>
          <Button variant="primary" className="mobile-full" onClick={addExercise}>
            + Add Exercise
          </Button>
        </div>

        <div className="d-flex flex-column gap-3">
          {exercises.length > 0 ? (
            <>
              {exercises.map((exercise) => (
                <ExerciseEditorRow
                  key={exercise.exerciseId}
                  exercise={exercise}
                  workoutTypes={workoutTypes}
                  availableWorkouts={availableWorkouts[exercise.workoutTypeCode ?? 0] ?? []}
                  onTypeChange={handleTypeChange}
                  onUpdate={updateExercise}
                  onDelete={deleteExercise}
                />
              ))}
              <AddActionCard label="Add Another Exercise" onAdd={addExercise} compact />
            </>
          ) : (
            <Card
              role="button"
              tabIndex={0}
              aria-label="Add First Exercise"
              onClick={addExercise}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  addExercise();
                }
              }}
              className="border-dashed bg-transparent clickable-card py-5"
            >
              <Card.Body className="d-flex flex-column justify-content-center align-items-center text-muted">
                <h4 className="text-light mb-2">Empty Training Session</h4>
                <p className="small mb-4 text-center">
                  You haven't added any exercises to Day {day?.dayNumber} yet.
                </p>
                <div className="fs-1 text-primary">+</div>
                <div className="fw-bold text-primary text-uppercase">Add First Exercise</div>
              </Card.Body>
            </Card>
          )}
        </div>
      </Container>
    </div>
  );
}
