import { useState, type FormEvent } from 'react';
import { Button, Form, Modal, Spinner } from 'react-bootstrap';
import type { WorkoutProgramDto } from '../../../models';

interface CopyTemplateModalProps {
  template: WorkoutProgramDto;
  onClose: () => void;
  onCopy: (programName: string) => Promise<void>;
}

export default function CopyTemplateModal({
  template,
  onClose,
  onCopy,
}: CopyTemplateModalProps) {
  const [programName, setProgramName] = useState(
    `${template.programName} Copy`.slice(0, 100),
  );
  const [copying, setCopying] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!programName.trim() || copying) return;

    setCopying(true);
    try {
      await onCopy(programName.trim());
    } finally {
      setCopying(false);
    }
  }

  return (
    <Modal show onHide={copying ? undefined : onClose} centered>
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton={!copying}>
          <Modal.Title>Create from template</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="text-muted">
            Copy all weeks, days, and planned exercises from{' '}
            <span className="text-light">{template.programName}</span>.
          </p>
          <Form.Group controlId="copied-program-name">
            <Form.Label>New program name</Form.Label>
            <Form.Control
              autoFocus
              required
              maxLength={100}
              value={programName}
              onChange={(event) => setProgramName(event.target.value)}
              disabled={copying}
            />
            <Form.Text className="text-muted">
              Logged workout results are not copied.
            </Form.Text>
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onClose} disabled={copying}>
            Cancel
          </Button>
          <Button type="submit" disabled={!programName.trim() || copying}>
            {copying && <Spinner animation="border" size="sm" className="me-2" />}
            {copying ? 'Creating…' : 'Create program'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
