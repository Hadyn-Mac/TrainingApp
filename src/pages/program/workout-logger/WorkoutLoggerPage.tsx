import { Badge, Card, Container, ProgressBar, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import PageLoader from '../../../components/common/PageLoader';
import WorkoutExerciseCard from './WorkoutExerciseCard';
import { useToastContext } from '../../../context/ToastContext';
import { useWorkoutLogger } from './useWorkoutLogger';
import AppBreadcrumbs from '../../../components/common/AppBreadcrumbs';
import PageToolbar from '../../../components/common/PageToolbar';

export default function WorkoutLoggerPage() {
  const navigate = useNavigate();
  const { showToast } = useToastContext();
  const {
    program, weeks, days, activeExercises, actuals, dayCompletion, loading, actualsLoading,
    saveStates, creatingExerciseIds,
    selectedWeek, setSelectedWeek, selectedDay, setSelectedDay,
    addSet, addPlannedSets, updateSet, deleteSet,
  } = useWorkoutLogger({ showToast });

  const completedExercises = activeExercises.filter((exercise) => {
    const loggedSets = actuals.filter((actual) => actual.exerciseId === exercise.exerciseId).length;
    return Boolean(exercise.setAmount && loggedSets >= exercise.setAmount);
  }).length;
  const dayProgress = activeExercises.length > 0
    ? (completedExercises / activeExercises.length) * 100
    : 0;

  if (loading) return <PageLoader />;

  return (
    <div className="app-page">
      <Container className="app-container">
        <AppBreadcrumbs items={[
          { label: 'My Programs', to: '/myprograms' },
          { label: program?.programName || 'Program' },
          { label: 'Log workout' },
        ]} />
        <PageToolbar
          title="Log Training Session"
          subtitle={program?.programName || 'Unnamed Program'}
          onBack={() => navigate('/myprograms')}
        />

        <Card className="navigation-panel sticky-workout-navigation mb-4 p-3 shadow-sm">
          <div className="mb-3">
            <span className="text-muted small fw-bold d-block mb-2 text-uppercase">Weeks:</span>
            <div className="d-flex flex-wrap gap-2">
              {weeks.map((week) => (
                <Badge
                  key={week.weekId}
                  pill
                  bg={selectedWeek === week.weekId ? 'primary' : 'secondary'}
                  role="button"
                  tabIndex={0}
                  className="workout-navigation-pill workout-navigation-pill-week"
                  onClick={() => setSelectedWeek(week.weekId)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') setSelectedWeek(week.weekId);
                  }}
                >
                  Week {week.weekNumber}
                </Badge>
              ))}
            </div>
          </div>

          {selectedWeek && days.length > 0 && (
            <div className="pt-2 border-top border-secondary">
              <span className="text-muted small fw-bold d-block mb-2 text-uppercase">Days:</span>
              <div className="d-flex flex-wrap gap-2">
                {days.map((day) => {
                  const progress = dayCompletion[day.dayId];
                  const complete = progress?.totalExercises > 0
                    && progress.completedExercises === progress.totalExercises;
                  return (
                    <Badge
                      key={day.dayId}
                      pill
                      bg={selectedDay === day.dayId ? 'primary' : complete ? 'success' : 'secondary'}
                      role="button"
                      tabIndex={0}
                      className="workout-navigation-pill workout-navigation-pill-day"
                      onClick={() => setSelectedDay(day.dayId)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') setSelectedDay(day.dayId);
                      }}
                    >
                      Day {day.dayNumber}
                      {progress?.totalExercises > 0 && (
                        <span className="workout-day-progress ms-2">
                          {complete ? '✓' : `${progress.completedExercises}/${progress.totalExercises}`}
                        </span>
                      )}
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}
        </Card>

        {activeExercises.length > 0 && (
          <Card className="session-progress-card mb-4">
            <Card.Body className="d-flex flex-column flex-sm-row align-items-sm-center gap-3">
              <div className="flex-grow-1">
                <div className="d-flex justify-content-between mb-2">
                  <strong className="text-light">Day progress</strong>
                  <span className="text-muted small">
                    {completedExercises} of {activeExercises.length} exercises complete
                  </span>
                </div>
                <ProgressBar now={dayProgress} variant="success" aria-label="Day completion" />
              </div>
            </Card.Body>
          </Card>
        )}

        <div className="workout-logger-workspace d-flex flex-column gap-3">
          {actualsLoading ? (
            <div className="text-muted text-center py-5">
              <Spinner animation="border" size="sm" className="me-2" /> Loading logged sets…
            </div>
          ) : activeExercises.length === 0 ? (
            <p className="text-muted text-center py-4">No movements programmed.</p>
          ) : (
            activeExercises.map((exercise) => (
              <WorkoutExerciseCard
                key={exercise.exerciseId}
                exercise={exercise}
                sets={actuals.filter((actual) => actual.exerciseId === exercise.exerciseId)}
                saveStates={saveStates}
                creatingPlannedSets={creatingExerciseIds.has(exercise.exerciseId)}
                onAddSet={addSet}
                onAddPlannedSets={addPlannedSets}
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
