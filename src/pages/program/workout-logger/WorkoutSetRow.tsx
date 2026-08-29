import { Col, Form, Row } from 'react-bootstrap';
import type { ProgramDayExerciseActualDto } from '../../../models';
import DeleteButton from '../../../components/common/DeleteButton';

interface WorkoutSetRowProps {
  set: ProgramDayExerciseActualDto;
  displayNumber: number;
  onUpdate: (set: ProgramDayExerciseActualDto) => void;
  onDelete: (actualId: number) => void;
}

export default function WorkoutSetRow({
  set,
  displayNumber,
  onUpdate,
  onDelete,
}: WorkoutSetRowProps) {
  return (
    <Row className="g-2 align-items-center text-center border-secondary pb-3 pb-sm-0 mb-2 mb-sm-0">
      <Col xs={12} sm={1} className="text-sm-center text-start text-muted fw-bold">
        <span className="d-sm-none text-uppercase small me-2">Set:</span>
        {displayNumber}
      </Col>

      <Col xs={4} sm={2}>
        <Form.Group>
          <Form.Label className="d-sm-none small text-muted fw-bold text-uppercase">Lbs/Kg</Form.Label>
          <Form.Control
            type="number"
            step="5"
            className="text-center"
            defaultValue={set.actualWeight ?? ''}
            placeholder="Weight"
            onBlur={(event) => onUpdate({
              ...set,
              actualWeight: event.target.value ? Number(event.target.value) : null,
            })}
          />
        </Form.Group>
      </Col>

      <Col xs={4} sm={2}>
        <Form.Group>
          <Form.Label className="d-sm-none small text-muted fw-bold text-uppercase">Reps</Form.Label>
          <Form.Control
            type="number"
            className="text-center"
            defaultValue={set.actualReps ?? ''}
            placeholder="Reps"
            onBlur={(event) => onUpdate({
              ...set,
              actualReps: event.target.value ? Number(event.target.value) : null,
            })}
          />
        </Form.Group>
      </Col>

      <Col xs={4} sm={2}>
        <Form.Group>
          <Form.Label className="d-sm-none small text-muted fw-bold text-uppercase">RPE</Form.Label>
          <Form.Control
            type="number"
            step="0.5"
            className="text-center"
            defaultValue={set.actualRpe ?? ''}
            placeholder="RPE"
            onBlur={(event) => onUpdate({
              ...set,
              actualRpe: event.target.value ? Number(event.target.value) : null,
            })}
          />
        </Form.Group>
      </Col>

      <Col xs={12} sm={4}>
        <Form.Group>
          <Form.Label className="d-sm-none small text-muted fw-bold text-uppercase text-start d-block">
            Comments
          </Form.Label>
          <Form.Control
            className="text-start"
            defaultValue={set.actualComments ?? ''}
            placeholder="How did it feel?"
            onBlur={(event) => onUpdate({
              ...set,
              actualComments: event.target.value || null,
            })}
          />
        </Form.Group>
      </Col>

      <Col xs={3} sm={1} className="text-end">
        <DeleteButton
          className="w-100 mobile-full"
          onDelete={() => onDelete(set.actualId)}
          message="Remove this log entry row?"
        />
      </Col>
    </Row>
  );
}
