import { Col, Form, Row } from 'react-bootstrap';
import DeleteButton from '../../../components/common/DeleteButton';
import SaveStateIndicator, { type SaveState } from '../../../components/common/SaveStateIndicator';
import type { ProgramDayExerciseActualDto } from '../../../models';
import { toNullableNumber } from '../../../utils/formValues';

interface WorkoutSetRowProps {
  set: ProgramDayExerciseActualDto;
  displayNumber: number;
  saveState?: SaveState;
  onUpdate: (set: ProgramDayExerciseActualDto) => void;
  onDelete: (actualId: number) => void;
}

export default function WorkoutSetRow({
  set,
  displayNumber,
  saveState,
  onUpdate,
  onDelete,
}: WorkoutSetRowProps) {
  function updateNumber(
    field: 'actualWeight' | 'actualReps' | 'actualPercent' | 'actualRpe',
    value: string,
  ) {
    onUpdate({ ...set, [field]: toNullableNumber(value) });
  }

  return (
    <Row className="workout-set-row g-2 align-items-end border-secondary pb-3 pb-sm-2 mb-2">
      <Col xs={12} sm={1} className="text-sm-center text-start text-muted fw-bold align-self-center">
        <span className="d-sm-none me-2">Set</span>{displayNumber}
        <div className="d-sm-none"><SaveStateIndicator state={saveState} /></div>
      </Col>

      <Col xs={6} sm={2}>
        <Form.Label className="small text-muted">Weight</Form.Label>
        <Form.Control
          type="number"
          min="0"
          step="0.5"
          className="text-center"
          defaultValue={set.actualWeight ?? ''}
          placeholder="—"
          onBlur={(event) => updateNumber('actualWeight', event.target.value)}
        />
      </Col>

      <Col xs={6} sm={1}>
        <Form.Label className="small text-muted">Reps</Form.Label>
        <Form.Control
          type="number"
          min="0"
          step="1"
          className="text-center"
          defaultValue={set.actualReps ?? ''}
          placeholder="—"
          onBlur={(event) => updateNumber('actualReps', event.target.value)}
        />
      </Col>

      <Col xs={6} sm={1}>
        <Form.Label className="small text-muted">%</Form.Label>
        <Form.Control
          type="number"
          min="0"
          max="100"
          step="1"
          className="text-center"
          defaultValue={set.actualPercent ?? ''}
          placeholder="—"
          onBlur={(event) => updateNumber('actualPercent', event.target.value)}
        />
      </Col>

      <Col xs={6} sm={1}>
        <Form.Label className="small text-muted">RPE</Form.Label>
        <Form.Control
          type="number"
          min="0"
          max="10"
          step="0.5"
          className="text-center"
          defaultValue={set.actualRpe ?? ''}
          placeholder="—"
          onBlur={(event) => updateNumber('actualRpe', event.target.value)}
        />
      </Col>

      <Col xs={12} sm={5}>
        <Form.Label className="small text-muted">Comments</Form.Label>
        <Form.Control
          defaultValue={set.actualComments ?? ''}
          placeholder="How did the set feel?"
          onBlur={(event) => onUpdate({ ...set, actualComments: event.target.value || null })}
        />
      </Col>

      <Col xs={12} sm={1} className="text-end align-self-end">
        <div className="d-none d-sm-block mb-1 text-center"><SaveStateIndicator state={saveState} /></div>
        <DeleteButton
          className="w-100 mobile-full"
          onDelete={() => onDelete(set.actualId)}
          message="Remove this log entry row?"
        />
      </Col>
    </Row>
  );
}
