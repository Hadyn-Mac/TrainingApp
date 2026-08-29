import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

import {
  Container,
  Card,
  Row,
  Col,
  Form,
  Button,
  Table,
  Modal,
} from "react-bootstrap";

import { useAuth } from "../../../hooks/useAuth";

import { useAdminWorkouts } from "./useAdminWorkouts";

import DeleteButton from "../../../components/common/DeleteButton";
import CancelButton from "../../../components/common/CancelButton";

import { useToastContext } from "../../../context/ToastContext";

import { validateForm, clearFieldError } from "../../../hooks/useValidation";
import PageLoader from "../../../components/common/PageLoader";

export default function AdminWorkoutPage() {
  const { role, loading } = useAuth();

  const navigate = useNavigate();

  const { showToast } = useToastContext();

  const editTypeFormRef = useRef<HTMLFormElement>(null);

  const addTypeFormRef = useRef<HTMLFormElement>(null);

  const editWorkoutFormRef = useRef<HTMLFormElement>(null);

  const addWorkoutFormRef = useRef<HTMLFormElement>(null);

  const {
    loading: workoutLoading,

    workoutTypes,
    workouts,

    newWorkoutTypeText,
    setNewWorkoutTypeText,

    editingType,
    setEditingType,

    editWorkoutTypeText,
    setEditWorkoutTypeText,

    selectedTypeCode,
    setSelectedTypeCode,

    addNewType,
    deleteType,
    editType,

    newWorkoutText,
    setNewWorkoutText,

    editingWorkout,
    setEditingWorkout,

    editWorkoutText,
    setEditWorkoutText,

    addNewWorkout,
    editWorkout,
    deleteWorkout,
  } = useAdminWorkouts({ showToast });

  useEffect(() => {
    if (!loading && role !== "sysadmin") {
      navigate("/");
    }
  }, [role, loading, navigate]);

  if (loading || workoutLoading) {
    return <PageLoader />;
  }

  if (role !== "sysadmin") return null;

  return (
    <div className="app-page">
      <Container className="app-container">
        <h2 className="mb-4 text-light">Manage Workouts</h2>

        <Row className="g-4 align-items-stretch">
          {/* Workout Types Card */}

          <Col xl={6} lg={6} xs={12}>
            <Card className="mb-4 p-3">
              <Card.Header>
                <h5 className="text-light mb-3">Workout Types</h5>

                <p className="text-muted small mb-0">
                  Add and manage the high-level categories used by workout
                  selection.
                </p>
              </Card.Header>

              <Card.Body>
                <Form ref={addTypeFormRef}>
                  <Form.Group className="mb-3 validation-group">
                    <Form.Label>New workout type</Form.Label>

                    <Form.Control
                      className="Required"
                      placeholder="e.g. Squat, Bench, Pull"
                      value={newWorkoutTypeText}
                      onChange={(e) => {
                        setNewWorkoutTypeText(e.target.value);
                        clearFieldError(e);
                      }}
                    />
                  </Form.Group>

                  <Button
                    variant="primary"
                    className="mb-3 mobile-full"
                    onClick={() => {
                      if (!validateForm(addTypeFormRef)) return;

                      addNewType();
                    }}
                  >
                    Add new type
                  </Button>
                </Form>

                <Table responsive>
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Name</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {workoutTypes.map((type) => (
                      <tr key={type.workoutTypeCode}>
                        <td>{type.workoutTypeCode}</td>

                        <td>{type.workoutTypeText}</td>

                        <td>
                          <Button
                            variant="outline-secondary"
                            size="sm"
                            className="me-2 mb-2 mb-sm-0"
                            onClick={() => {
                              setEditingType(type);
                              setEditWorkoutTypeText(type.workoutTypeText);
                            }}
                          >
                            Edit
                          </Button>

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

          {/* Workouts Card */}

          <Col xl={6} lg={6} xs={12}>
            <Card className="p-3">
              <Card.Header>
                <h5 className="text-light mb-3">Workouts</h5>

                <p className="text-muted small mb-0">
                  Add workout options under the selected workout type.
                </p>
              </Card.Header>

              <Card.Body>
                <Form ref={addWorkoutFormRef}>
                  <Row className="align-items-start">
                    <Col md={4} xs={12}>
                      <Form.Group className="mb-3 validation-group">
                        <Form.Label>Workout type</Form.Label>

                        <Form.Select
                          value={selectedTypeCode ?? ""}
                          className="Required"
                          onChange={(e) => {
                            setSelectedTypeCode(
                              e.target.value ? Number(e.target.value) : null,
                            );

                            clearFieldError(e);
                          }}
                        >
                          <option value="">Please select</option>

                          {workoutTypes.map((type) => (
                            <option
                              key={type.workoutTypeCode}
                              value={type.workoutTypeCode}
                            >
                              {type.workoutTypeText}
                            </option>
                          ))}
                        </Form.Select>
                      </Form.Group>
                    </Col>

                    <Col md={6} xs={12}>
                      <Form.Group className="mb-3 validation-group">
                        <Form.Label>New workout</Form.Label>

                        <Form.Control
                          className="Required"
                          placeholder="e.g. Low Bar Squat, Bench Press"
                          value={newWorkoutText}
                          onChange={(e) => {
                            setNewWorkoutText(e.target.value);
                            clearFieldError(e);
                          }}
                        />
                      </Form.Group>
                    </Col>
                  </Row>

                  <Button
                    variant="primary"
                    className="mb-3 mobile-full"
                    onClick={() => {
                      if (!validateForm(addWorkoutFormRef)) return;

                      addNewWorkout();
                    }}
                  >
                    Add workout
                  </Button>
                </Form>

                {selectedTypeCode !== null && (
                  <Table responsive>
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Name</th>
                        <th>Action</th>
                      </tr>
                    </thead>

                    <tbody>
                      {workouts.map((workout) => (
                        <tr key={workout.workoutCode}>
                          <td>{workout.workoutCode}</td>

                          <td>{workout.workoutText}</td>

                          <td>
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              className="me-2 mb-2 mb-sm-0"
                              onClick={() => {
                                setEditingWorkout(workout);
                                setEditWorkoutText(workout.workoutText);
                              }}
                            >
                              Edit
                            </Button>

                            <DeleteButton
                              onDelete={() =>
                                deleteWorkout(workout.workoutCode)
                              }
                              message={`Are you sure you want to delete "${workout.workoutText}"?`}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Edit Workout Type Modal */}

        <Modal
          show={editingType != null}
          onHide={() => setEditingType(null)}
          backdrop="static"
          centered
        >
          <Modal.Header closeButton>
            <Modal.Title>Edit Workout Type</Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <Form ref={editTypeFormRef}>
              <Form.Group className="mb-3 validation-group">
                <Form.Label>Workout type</Form.Label>

                <Form.Control
                  className="Required"
                  placeholder="e.g. Squat, Bench, Pull"
                  value={editWorkoutTypeText}
                  onChange={(e) => {
                    setEditWorkoutTypeText(e.target.value);
                    clearFieldError(e);
                  }}
                />
              </Form.Group>
            </Form>
          </Modal.Body>

          <Modal.Footer>
            <Button
              variant="primary"
              onClick={() => {
                if (!validateForm(editTypeFormRef)) return;

                editType(editingType?.workoutTypeCode as number);
              }}
            >
              Save changes
            </Button>

            <CancelButton
              onCancel={() => setEditingType(null)}
              hasUnsavedChanges={
                editWorkoutTypeText !== (editingType?.workoutTypeText ?? "")
              }
            />
          </Modal.Footer>
        </Modal>

        {/* Edit Workout Modal */}

        <Modal
          show={editingWorkout != null}
          onHide={() => setEditingWorkout(null)}
          backdrop="static"
          centered
        >
          <Modal.Header closeButton>
            <Modal.Title>Edit Workout</Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <Form ref={editWorkoutFormRef}>
              <Form.Group className="mb-3 validation-group">
                <Form.Label>Workout</Form.Label>

                <Form.Control
                  className="Required"
                  placeholder="e.g. Low Bar Squat, Bench Press"
                  value={editWorkoutText}
                  onChange={(e) => {
                    setEditWorkoutText(e.target.value);
                    clearFieldError(e);
                  }}
                />
              </Form.Group>
            </Form>
          </Modal.Body>

          <Modal.Footer>
            <Button
              variant="primary"
              onClick={() => {
                if (!validateForm(editWorkoutFormRef)) return;

                editWorkout(editingWorkout?.workoutCode as number);
              }}
            >
              Save changes
            </Button>

            <CancelButton
              onCancel={() => setEditingWorkout(null)}
              hasUnsavedChanges={
                editWorkoutText !== (editingWorkout?.workoutText ?? "")
              }
            />
          </Modal.Footer>
        </Modal>
      </Container>
    </div>
  );
}
