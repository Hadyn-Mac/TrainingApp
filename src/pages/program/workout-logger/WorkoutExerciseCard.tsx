import { Badge, Button, Card, ProgressBar } from 'react-bootstrap';
import AddActionCard from '../../../components/common/AddActionCard';
import type { SaveState } from '../../../components/common/SaveStateIndicator';
import type {
  ProgramDayExerciseActualDto,
  ProgramDayExerciseWithWorkoutDto,
} from '../../../models';
import WorkoutSetRow from './WorkoutSetRow';

interface WorkoutExerciseCardProps {
  exercise: ProgramDayExerciseWithWorkoutDto;
  sets: ProgramDayExerciseActualDto[];
  saveStates: Record<number, SaveState>;
  creatingPlannedSets: boolean;
  onAddSet: (exerciseId: number) => void;
  onAddPlannedSets: (exerciseId: number, plannedSets: number | null) => void;
  onUpdateSet: (set: ProgramDayExerciseActualDto) => void;
  onDeleteSet: (actualId: number) => void;
}

function displayTarget(value: number | null, suffix = '') {
  return value === null ? '—' : `${value}${suffix}`;
}

export default function WorkoutExerciseCard({
  exercise,
  sets,
  saveStates,
  creatingPlannedSets,
  onAddSet,
  onAddPlannedSets,
  onUpdateSet,
  onDeleteSet,
}: WorkoutExerciseCardProps) {
  const plannedSets = exercise.setAmount ?? 0;
  const completed = plannedSets > 0 && sets.length >= plannedSets;
  const progress = plannedSets > 0 ? Math.min((sets.length / plannedSets) * 100, 100) : 0;
  const remainingSets = Math.max(plannedSets - sets.length, 0);

  return (
    <Card className={`workout-exercise-card p-3 shadow-sm ${completed ? 'exercise-complete' : ''}`}>
      <Card.Body className="p-1">
        <div className="d-flex flex-column flex-sm-row justify-content-between gap-3 mb-3">
          <div>
            <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
              <h4 className="fw-bold text-light mb-0">{exercise.workoutName}</h4>
              {completed && <Badge bg="success">Complete</Badge>}
            </div>
            {exercise.comments && <p className="text-muted small mb-0">{exercise.comments}</p>}
          </div>
          <div className="text-sm-end">
            <strong className="text-light">{sets.length}</strong>
            <span className="text-muted"> / {plannedSets || '—'} sets logged</span>
          </div>
        </div>

        <div className="prescription-panel mb-3">
          <span className="prescription-label">Planned</span>
          <div className="prescription-metrics">
            <div><strong>{displayTarget(exercise.setAmount)}</strong><span>Sets</span></div>
            <div><strong>{displayTarget(exercise.repAmount)}</strong><span>Reps</span></div>
            <div><strong>{displayTarget(exercise.weight)}</strong><span>Weight</span></div>
            <div><strong>{displayTarget(exercise.weightPercent, '%')}</strong><span>Percent</span></div>
            <div><strong>{displayTarget(exercise.rpe)}</strong><span>RPE</span></div>
          </div>
        </div>

        {plannedSets > 0 && (
          <ProgressBar
            now={progress}
            variant={completed ? 'success' : 'primary'}
            className="exercise-progress mb-3"
            aria-label={`${sets.length} of ${plannedSets} sets logged`}
          />
        )}

        <div className="d-flex flex-column gap-2 mb-3">
          {sets.map((set, index) => (
            <WorkoutSetRow
              key={set.actualId}
              set={set}
              displayNumber={index + 1}
              saveState={saveStates[set.actualId]}
              onUpdate={onUpdateSet}
              onDelete={onDeleteSet}
            />
          ))}
        </div>

        {remainingSets > 1 && (
          <Button
            variant="outline-primary"
            size="sm"
            className="w-100 mb-2"
            disabled={creatingPlannedSets}
            onClick={() => onAddPlannedSets(exercise.exerciseId, exercise.setAmount)}
          >
            {creatingPlannedSets ? 'Adding planned sets…' : `Add ${remainingSets} remaining planned sets`}
          </Button>
        )}
        <AddActionCard label="Add Set" onAdd={() => onAddSet(exercise.exerciseId)} compact />
      </Card.Body>
    </Card>
  );
}
