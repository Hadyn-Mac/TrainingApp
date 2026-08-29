import { Badge, Button, Card, Container } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import PageLoader from '../../components/common/PageLoader';
import WorkoutExerciseCard from '../../components/program/WorkoutExerciseCard';
import { useToastContext } from '../../context/ToastContext';
import { useWorkoutLogger } from '../../hooks/program/useWorkoutLogger';

export default function WorkoutLoggerPage() {
  const navigate = useNavigate();
  const { showToast } = useToastContext();
  const {
    program, weeks, days, activeExercises, actuals, loading,
    selectedWeek, setSelectedWeek, selectedDay, setSelectedDay,
    addSet, updateSet, deleteSet,
  } = useWorkoutLogger({ showToast });

  if (loading) return <PageLoader />;

  return (
    <div className="app-page">
      <Container className="app-container">
        <div className="page-toolbar">
          <Button
            variant="outline-secondary"
            className="mobile-full"
            onClick={() => navigate('/myPrograms')}
          >
            Back
          </Button>
          <div className="text-center">
            <h2 className="text-light mb-1">Log Training Session</h2>
            <p className="text-muted mb-0 small fst-italic">
              {program?.programName || 'Unnamed Program'}
            </p>
          </div>
          <div className="d-none d-sm-block" style={{ width: '84px' }} />
        </div>

        <Card className="navigation-panel mb-4 p-3 bg-dark border-secondary shadow-sm">
          <div className="mb-3">
            <span className="text-muted small fw-bold d-block mb-2 text-uppercase">Weeks:</span>
            <div className="d-flex flex-wrap gap-2">
              {weeks.map((week, index) => (
                <Badge
                  key={week.weekId}
                  pill
                  bg={selectedWeek === week.weekId ? 'primary' : 'secondary'}
                  role="button"
                  tabIndex={0}
                  style={{ cursor: 'pointer', padding: '10px 16px', fontSize: '0.9rem' }}
                  onClick={() => setSelectedWeek(week.weekId)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') setSelectedWeek(week.weekId);
                  }}
                >
                  Week {index + 1}
                </Badge>
              ))}
            </div>
          </div>

          {selectedWeek && days.length > 0 && (
            <div className="pt-2 border-top border-secondary">
              <span className="text-muted small fw-bold d-block mb-2 text-uppercase">Days:</span>
              <div className="d-flex flex-wrap gap-2">
                {days.map((day, index) => (
                  <Badge
                    key={day.dayId}
                    pill
                    bg={selectedDay === day.dayId ? 'primary' : 'secondary'}
                    role="button"
                    tabIndex={0}
                    style={{ cursor: 'pointer', padding: '10px 16px', fontSize: '0.85rem' }}
                    onClick={() => setSelectedDay(day.dayId)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') setSelectedDay(day.dayId);
                    }}
                  >
                    Day {index + 1}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </Card>

        <div className="workout-logger-workspace d-flex flex-column gap-3">
          {activeExercises.length === 0 ? (
            <p className="text-muted text-center py-4">No movements programmed.</p>
          ) : (
            activeExercises.map((exercise) => (
              <WorkoutExerciseCard
                key={exercise.exerciseId}
                exercise={exercise}
                sets={actuals.filter((actual) => actual.exerciseId === exercise.exerciseId)}
                onAddSet={addSet}
                onUpdateSet={updateSet}
                onDeleteSet={deleteSet}
              />
            ))
          )}
        </div>
      </Container>
    </div>
  );
}
