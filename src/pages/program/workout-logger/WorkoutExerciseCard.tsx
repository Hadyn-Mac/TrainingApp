import { Card, Col, Row } from 'react-bootstrap';
import type {
  ProgramDayExerciseActualDto,
  ProgramDayExerciseWithWorkoutDto,
} from '../../../models';
import AddActionCard from '../../../components/common/AddActionCard';
import WorkoutSetRow from './WorkoutSetRow';

interface WorkoutExerciseCardProps {
  exercise: ProgramDayExerciseWithWorkoutDto;
  sets: ProgramDayExerciseActualDto[];
  onAddSet: (exerciseId: number) => void;
  onUpdateSet: (set: ProgramDayExerciseActualDto) => void;
  onDeleteSet: (actualId: number) => void;
}

export default function WorkoutExerciseCard({
  exercise,
  sets,
  onAddSet,
  onUpdateSet,
  onDeleteSet,
}: WorkoutExerciseCardProps) {
  return (
    <Card className="p-3 bg-dark border-secondary shadow-sm">
      <Card.Body className="p-1">
        <div className="d-flex justify-content-between align-items-start mb-2">
          <div>
            <h5 className="fw-bold text-light mb-1">{exercise.workoutName}</h5>
            <p className="text-muted small mb-3">
              {exercise.setAmount ?? '?'} Sets x {exercise.repAmount ?? '?'} Reps @ RPE{' '}
              {exercise.rpe ?? '?'} / {exercise.weightPercent}%
              {exercise.comments ? ` - ${exercise.comments}` : ''}
            </p>
          </div>
          <span
            className="badge rounded-pill bg-dark text-primary border border-secondary text-uppercase"
            style={{ fontSize: '10px', padding: '5px 10px' }}
          >
            {sets.length} Sets Logged
          </span>
        </div>

        {sets.length > 0 && (
          <Row className="g-2 mb-2 d-none d-sm-flex align-items-center text-muted small fw-bold text-uppercase text-center">
            <Col sm={1}>Set</Col>
            <Col sm={2}>Lbs/Kg</Col>
            <Col sm={2}>Reps</Col>
            <Col sm={2}>RPE</Col>
            <Col sm={4} className="text-start">Comments</Col>
            <Col sm={1} />
          </Row>
        )}

        <div className="d-flex flex-column gap-2 mb-3">
          {sets.map((set, index) => (
            <WorkoutSetRow
              key={set.actualId}
              set={set}
              displayNumber={index + 1}
              onUpdate={onUpdateSet}
              onDelete={onDeleteSet}
            />
          ))}
        </div>

        <AddActionCard
          label="Add Set Record"
          onAdd={() => onAddSet(exercise.exerciseId)}
          compact
        />
      </Card.Body>
    </Card>
  );
}
