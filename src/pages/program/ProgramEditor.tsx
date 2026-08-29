// pages/program/ProgramEditorPage.tsx

import { Button, Card, Col, Container, Row, Form } from "react-bootstrap";

import DeleteButton from "../../components/common/DeleteButton";

import PageLoader from "../../components/common/PageLoader";

import { useToastContext } from "../../context/ToastContext";

import { useProgramEditor } from "../../hooks/program/useProgramEditor";

import { validateForm, clearFieldError } from "../../hooks/useValidation";
import { useRef } from "react";

import { useNavigate } from "react-router-dom";
import AddActionCard from "../../components/program/AddActionCard";
import ManagementCard from "../../components/program/ManagementCard";

export default function ProgramEditorPage() {
  const { showToast } = useToastContext();
  const editProgramFormRef = useRef<HTMLFormElement>(null);
  const navigate = useNavigate();
  const {
    // Data
    program,
    weeks,
    loading,

    // Form State
    programName,
    setProgramName,

    codesProgramStatus,

    isTemplate,
    setIsTemplate,

    statusCode,
    setStatusCode,

    // Actions
    updateProgram,

    addWeek,
    deleteWeek,
  } = useProgramEditor({
    showToast,
  });

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="app-page">
      <Container className="app-container">
        <div className="page-toolbar">
          <Button
            variant="outline-secondary"
            className="mobile-full"
            onClick={() => navigate("/myPrograms")}
          >
            Back
          </Button>
          <div className="text-center">
            <h2 className="text-light mb-1">{program?.programName}</h2>

            <p className="text-muted mb-0 small fw-bold text-uppercase">
              Manage program weeks
            </p>
          </div>

          <Button variant="primary" className="mobile-full" onClick={addWeek}>
            + Add Week
          </Button>
        </div>
        <Card className="mb-4 p-3">
          <Card.Header>
            <h5 className="text-light mb-0">Program Details</h5>
          </Card.Header>

          <Card.Body>
            <Form ref={editProgramFormRef}>
              <Row className="g-3 align-items-start">
                <Col md={6} xs={12}>
                  <Form.Group className="validation-group">
                    <Form.Label>Program Name</Form.Label>

                    <Form.Control
                      value={programName}
                      className="Required"
                      onChange={(e) => {
                        setProgramName(e.target.value);
                        clearFieldError(e);
                      }}
                    />
                  </Form.Group>
                </Col>

                <Col sm={6} md={3} xs={12}>
                  <Form.Group className="validation-group">
                    <Form.Label>Status</Form.Label>

                    <Form.Select
                      value={statusCode}
                      className="Required"
                      onChange={(e) => {
                        setStatusCode(Number(e.target.value));
                        clearFieldError(e);
                      }}
                    >
                      <option value="">Please select</option>
                      {codesProgramStatus.map((status) => (
                        <option
                          key={status.programStatusCode}
                          value={status.programStatusCode}
                        >
                          {status.programStatusText}
                        </option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>

                <Col sm={6} md={3} xs={12} className="mt-2 mt-md-5">
                  <Form.Check
                    type="switch"
                    label="Template"
                    checked={isTemplate}
                    onChange={(e) => setIsTemplate(e.target.checked)}
                  />
                </Col>
              </Row>

              <div className="mt-4">
                <Button
                  variant="primary"
                  className="mobile-full"
                  onClick={() => {
                    if (!validateForm(editProgramFormRef)) return;
                    updateProgram();
                  }}
                >
                  Save Program
                </Button>
              </div>
            </Form>
          </Card.Body>
        </Card>
        <Row className="g-4">
          {weeks.map((week) => (
            <Col key={week.weekId} xl={3} lg={4} sm={6} xs={12}>
              <ManagementCard
                className="p-3"
                title={`Week ${week.weekNumber}`}
                subtitle={`${week.days.length} days`}
                actions={
                  <>
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      className="mobile-full"
                      onClick={() =>
                        navigate(
                          `/myPrograms/programEditor/${program?.programId}/week/${week.weekId}`,
                        )
                      }
                    >
                      Edit
                    </Button>

                    <DeleteButton
                      className="mobile-full"
                      onDelete={() => deleteWeek(week.weekId)}
                      message={`Are you sure you want to delete Week ${week.weekNumber}?`}
                    />
                  </>
                }
              />
            </Col>
          ))}

          <Col xl={3} lg={4} sm={6} xs={12}>
            <AddActionCard label="Add week" onAdd={addWeek} minHeight={160} />
          </Col>
        </Row>
      </Container>
    </div>
  );
}
