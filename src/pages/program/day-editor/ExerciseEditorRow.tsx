import { Card, Col, Form, Row } from 'react-bootstrap';
import type { CodesWorkoutDto, CodesWorkoutTypeDto, ProgramDayExerciseDto } from '../../../models';
import DeleteButton from '../../../components/common/DeleteButton';
import SaveStateIndicator, { type SaveState } from '../../../components/common/SaveStateIndicator';
import { toNullableNumber } from '../../../utils/formValues';

interface ExerciseEditorRowProps {
  exercise: ProgramDayExerciseDto;
  workoutTypes: CodesWorkoutTypeDto[];
  availableWorkouts: CodesWorkoutDto[];
  saveState?: SaveState;
  onTypeChange: (exerciseId: number, typeCode: number | null) => void;
  onUpdate: (exercise: ProgramDayExerciseDto) => void;
  onDelete: (exerciseId: number) => void;
}

export default function ExerciseEditorRow({
  exercise,
  workoutTypes,
  availableWorkouts,
  saveState,
  onTypeChange,
  onUpdate,
  onDelete,
}: ExerciseEditorRowProps) {
  const updateNumber = (
    field: 'setAmount' | 'repAmount' | 'weight' | 'weightPercent' | 'rpe',
    value: string,
  ) => onUpdate({ ...exercise, [field]: toNullableNumber(value) });

  return (
    <Card className="p-3 border-0 shadow-sm bg-dark-card">
      <Row className="g-2 align-items-end">
        <Col xl={2} lg={3} sm={6} xs={12}>
          <Form.Group>
            <Form.Label className="small text-muted fw-bold text-uppercase">Type</Form.Label>
            <Form.Select
              value={exercise.workoutTypeCode ?? ''}
              onChange={(event) => onTypeChange(
                exercise.exerciseId,
                event.target.value ? Number(event.target.value) : null,
              )}
            >
              <option value="">Category</option>
              {workoutTypes.map((type) => (
                <option key={type.workoutTypeCode} value={type.workoutTypeCode}>
                  {type.workoutTypeText}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>

        <Col xl={2} lg={3} sm={6} xs={12}>
          <Form.Group>
            <Form.Label className="small text-muted fw-bold text-uppercase">Exercise</Form.Label>
            <Form.Select
              disabled={!exercise.workoutTypeCode}
              value={exercise.workoutCode ?? ''}
              onChange={(event) => onUpdate({
                ...exercise,
                workoutCode: event.target.value ? Number(event.target.value) : null,
              })}
            >
              <option value="">Select Exercise</option>
              {availableWorkouts.map((workout) => (
                <option key={workout.workoutCode} value={workout.workoutCode}>
                  {workout.workoutText}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>

        <Col xl={4} lg={6} xs={12}>
          <div className="metric-grid">
            {([
              ['setAmount', 'Sets', undefined],
              ['repAmount', 'Reps', undefined],
              ['weight', 'Weight', '0.5'],
              ['weightPercent', '%', '10'],
              ['rpe', 'RPE', '0.5'],
            ] as const).map(([field, label, step]) => (
              <div key={field}>
                <Form.Label className="small text-muted fw-bold text-uppercase">
                  {label}
                </Form.Label>
                <Form.Control
                  type="number"
                  min="0"
                  max={field === 'rpe' ? 10 : field === 'weightPercent' ? 100 : undefined}
                  step={step}
                  className="text-center"
                  defaultValue={exercise[field] ?? ''}
                  onBlur={(event) => updateNumber(field, event.target.value)}
                />
              </div>
            ))}
          </div>
        </Col>

        <Col xl={3} lg={10} sm={9} xs={12}>
          <Form.Group>
            <Form.Label className="small text-muted fw-bold text-uppercase">Notes</Form.Label>
            <Form.Control
              placeholder="Tempo, rest, equipment..."
              defaultValue={exercise.comments ?? ''}
              onBlur={(event) => onUpdate({ ...exercise, comments: event.target.value })}
            />
          </Form.Group>
        </Col>

        <Col xl={1} lg={2} sm={3} xs={12} className="text-end">
          <div className="mb-2"><SaveStateIndicator state={saveState} /></div>
          <DeleteButton
            className="mobile-full"
            onDelete={() => onDelete(exercise.exerciseId)}
            message="Remove this exercise?"
          />
        </Col>
      </Row>
    </Card>
  );
}
