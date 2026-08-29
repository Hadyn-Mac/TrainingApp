// pages/program/program-editor/ProgramEditorPage.tsx

import { Button, Card, Col, Container, Row, Form, Spinner } from "react-bootstrap";

import DeleteButton from "../../../components/common/DeleteButton";

import PageLoader from "../../../components/common/PageLoader";

import { useToastContext } from "../../../context/ToastContext";

import { useProgramEditor } from "./useProgramEditor";

import { validateForm, clearFieldError } from "../../../hooks/useValidation";
import { useRef } from "react";

import { useNavigate } from "react-router-dom";
import AddActionCard from "../../../components/common/AddActionCard";
import ManagementCard from "../shared/ManagementCard";
import AppBreadcrumbs from "../../../components/common/AppBreadcrumbs";
import PageToolbar from "../../../components/common/PageToolbar";
import { useUnsavedChanges } from "../../../hooks/useUnsavedChanges";

export default function ProgramEditorPage() {
  const { showToast } = useToastContext();
  const editProgramFormRef = useRef<HTMLFormElement>(null);
  const navigate = useNavigate();
  const {
    // Data
    program,
    weeks,
    loading,
    isDirty,
    saving,
    duplicatingWeekIds,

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
    duplicateWeek,
    deleteWeek,
  } = useProgramEditor({
    showToast,
  });
  const confirmNavigation = useUnsavedChanges(isDirty);

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="app-page">
      <Container className="app-container">
        <AppBreadcrumbs items={[
          { label: "My Programs", to: "/myprograms" },
          { label: program?.programName || "Program" },
        ]} />
        <PageToolbar
          title={program?.programName}
          subtitle="Manage program weeks"
          onBack={() => confirmNavigation(() => navigate('/myprograms'))}
          actionLabel="+ Add Week"
          onAction={addWeek}
        />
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
                    className="template-switch"
                    type="switch"
                    label="Template"
                    checked={isTemplate}
                    onChange={(e) => setIsTemplate(e.target.checked)}
                  />
                </Col>
              </Row>

              <div className="d-flex flex-column flex-sm-row align-items-sm-center gap-2 mt-4">
                <Button
                  variant="primary"
                  className="mobile-full"
                  disabled={!isDirty || saving}
                  onClick={() => {
                    if (!validateForm(editProgramFormRef)) return;
                    updateProgram();
                  }}
                >
                  {saving && <Spinner animation="border" size="sm" className="me-2" />}
                  {saving ? 'Saving…' : 'Save Program'}
                </Button>
                <span className={`small ${isDirty ? 'text-warning' : 'text-muted'}`} role="status">
                  {isDirty ? 'Unsaved changes' : 'All changes saved'}
                </span>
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
                        confirmNavigation(() => navigate(
                          `/myprograms/programEditor/${program?.programId}/week/${week.weekId}`,
                        ))
                      }
                    >
                      Edit
                    </Button>

                    <Button
                      variant="outline-secondary"
                      size="sm"
                      className="mobile-full"
                      disabled={duplicatingWeekIds.has(week.weekId)}
                      onClick={() => duplicateWeek(week.weekId)}
                    >
                      {duplicatingWeekIds.has(week.weekId) ? 'Duplicating…' : 'Duplicate'}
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
            <AddActionCard label="Add week" onAdd={addWeek} size="medium" />
          </Col>
        </Row>
      </Container>
    </div>
  );
}
