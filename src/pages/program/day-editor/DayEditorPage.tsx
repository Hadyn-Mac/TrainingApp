import { Card, Container } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import AddActionCard from '../../../components/common/AddActionCard';
import ExerciseEditorRow from './ExerciseEditorRow';
import PageLoader from '../../../components/common/PageLoader';
import { useToastContext } from '../../../context/ToastContext';
import { useDayEditor } from './useDayEditor';
import AppBreadcrumbs from '../../../components/common/AppBreadcrumbs';
import PageToolbar from '../../../components/common/PageToolbar';

export default function DayEditorPage() {
  const { showToast } = useToastContext();
  const navigate = useNavigate();
  const { programId, weekId } = useParams();
  const {
    programName, weekNumber, day, exercises, workoutTypes, availableWorkouts, saveStates, loading,
    addExercise, updateExercise, deleteExercise, handleTypeChange,
  } = useDayEditor({ showToast });

  if (loading) return <PageLoader />;

  return (
    <div className="app-page">
      <Container className="app-container">
        <AppBreadcrumbs items={[
          { label: 'My Programs', to: '/myprograms' },
          { label: programName || 'Program', to: `/myprograms/programEditor/${programId}` },
          {
            label: `Week ${weekNumber ?? ''}`.trim(),
            to: `/myprograms/programEditor/${programId}/week/${weekId}`,
          },
          { label: `Day ${day?.dayNumber ?? ''}`.trim() },
        ]} />
        <PageToolbar
          title={`Day ${day?.dayNumber ?? ''}`.trim()}
          subtitle="Configure training session"
          onBack={() => navigate(`/myprograms/programEditor/${programId}/week/${weekId}`)}
          actionLabel="+ Add Exercise"
          onAction={addExercise}
        />

        <div className="d-flex flex-column gap-3">
          {exercises.length > 0 ? (
            <>
              {exercises.map((exercise) => (
                <ExerciseEditorRow
                  key={exercise.exerciseId}
                  exercise={exercise}
                  workoutTypes={workoutTypes}
                  availableWorkouts={availableWorkouts[exercise.workoutTypeCode ?? 0] ?? []}
                  saveState={saveStates[exercise.exerciseId]}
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
