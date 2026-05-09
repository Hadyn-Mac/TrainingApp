import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Card, Row, Col, Form, Button, Table, Modal} from 'react-bootstrap';
import { useAuth } from '../../hooks/useAuth';
import { useAdminWorkouts } from '../../hooks/useAdminWorkouts';
import DeleteButton from '../../components/common/DeleteButton';
import CancelButton from '../../components/common/CancelButton';
import { useToastContext } from '../../context/ToastContext';
export default function AdminWorkoutPage() {
  const {role, loading } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToastContext();
  const { 
    workoutTypes, 
    workouts, 
    newWorkoutTypeText, setNewWorkoutTypeText,
    editingType, setEditingType,
    editWorkoutTypeText, setEditWorkoutTypeText,
    addNewType,
    deleteType,
    editType
  } = useAdminWorkouts({ showToast });
  useEffect(() => {
    if (!loading && role !== 'sysadmin') {
      navigate('/');
    }
  }, [role, loading, navigate]);

  if (loading) return null;
  if (role !== 'sysadmin') return null;

  return (
    <div
      className="position-fixed start-0 w-100 h-100 d-flex flex-column"
      style={{ top: '56px', backgroundColor: 'var(--app-bg)' }}
    >
      <Container className="py-4">
        <h2 className="mb-4 text-light">Manage Workouts</h2>
        <Row className="g-4 align-items-stretch">
            <Col xl={6} lg={6}>
                <Card className="mb-4 p-3">
                    <Card.Header>
                        <h5 className="text-light mb-3">Workout Types</h5>
                        <p className="text-muted small mb-0">
                            Add and manage the high-level categories used by workout selection.
                        </p>
                    </Card.Header>
                    <Card.Body>
                        <Form.Group className="mb-3">
                            <Form.Label>New workout type</Form.Label>
                            <Form.Control 
                                className='Required'
                                placeholder='e.g. Squat, Bench, Pull'
                                value={newWorkoutTypeText}
                                onChange={e => setNewWorkoutTypeText(e.target.value)}
                            />
                        </Form.Group>
                        <Button variant='primary' className='mb-3' onClick={addNewType}>
                            Add new type
                        </Button>
                        <Table>
                            <thead>
                                <tr>
                                    <th>Code</th>
                                    <th>Name</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {workoutTypes.map(type => (
                                <tr key={type.workoutTypeCode}>
                                <td>{type.workoutTypeCode}</td>
                                <td>{type.workoutTypeText}</td>
                                <td>
                                    <Button 
                                        variant="outline-secondary" 
                                        size="sm" className="me-2"
                                        onClick={() => {
                                            setEditingType(type); 
                                            setEditWorkoutTypeText(type.workoutTypeText);
                                        }}>Edit</Button>
                                    <DeleteButton
                                        onDelete={() => deleteType(type.workoutTypeCode)}
                                        message={`Are you sure you want to delete "${type.workoutTypeText}"?`}
                                    />
                                </td>
                                </tr>
                            ))}
                            </tbody>
                        </Table>
                    </Card.Body>
                </Card>
            </Col>
            <Col xl={6} lg={6}>
                <Card className="p-3">
                    <Card.Header>
                        <h5 className="text-light mb-3">Workouts</h5>
                        <p className="text-muted small mb-0">
                            Add workout options under the selected workout type.
                        </p>
                    </Card.Header>
                    <Card.Body>
                        {workouts.map(type => (
                            <div key={type.workoutCode}>
                                {type.workoutText}
                            </div>
                        ))}
                    </Card.Body>
                </Card>
            </Col>
        </Row>
        <Modal show={editingType != null} onHide={() => setEditingType(null)} backdrop="static" centered>
            <Modal.Header closeButton>
                <Modal.Title>Edit Workout Type</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form.Group className="mb-3">
                    <Form.Label>Workout type</Form.Label>
                    <Form.Control 
                        className='Required'
                        placeholder='e.g. Squat, Bench, Pull'
                        value={editWorkoutTypeText}
                        onChange={e => setEditWorkoutTypeText(e.target.value)}
                    />
                </Form.Group>
                <Button variant='primary' className='me-3' onClick={() => editType(editingType?.workoutTypeCode as number)}>
                    Save changes
                </Button>
                <CancelButton onCancel={() => setEditingType(null)} hasUnsavedChanges={editWorkoutTypeText !== (editingType?.workoutTypeText ?? '')} />
            </Modal.Body>
        </Modal>
      </Container>
    </div>
  );
}