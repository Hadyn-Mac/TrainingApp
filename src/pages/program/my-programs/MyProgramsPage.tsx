import { useMemo, useState } from 'react';
import { Button, Card, Col, Container, Form, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import CardGridSkeleton from '../../../components/common/CardGridSkeleton';
import DeleteButton from '../../../components/common/DeleteButton';
import PageToolbar from '../../../components/common/PageToolbar';
import { useToastContext } from '../../../context/ToastContext';
import ManagementCard from '../shared/ManagementCard';
import ProgramStatusBadge from '../shared/ProgramStatusBadge';
import { usePrograms } from '../shared/usePrograms';
import type { WorkoutProgramDto } from '../../../models';
import CopyTemplateModal from './CopyTemplateModal';

type ProgramKind = 'all' | 'programs' | 'templates';

function formatCount(count: number, label: string) {
  return `${count} ${label}${count === 1 ? '' : 's'}`;
}

export default function MyProgramsPage() {
  const navigate = useNavigate();
  const { showToast } = useToastContext();
  const { programs, loading, deleteProgram, copyProgramTemplate } = usePrograms({ showToast });
  const [search, setSearch] = useState('');
  const [kind, setKind] = useState<ProgramKind>('all');
  const [status, setStatus] = useState('all');
  const [templateToCopy, setTemplateToCopy] = useState<WorkoutProgramDto | null>(null);

  async function handleCopyTemplate(programName: string) {
    if (!templateToCopy) return;
    const copiedProgram = await copyProgramTemplate(templateToCopy.programId, programName);
    if (!copiedProgram) return;

    setTemplateToCopy(null);
    navigate(`/myprograms/programEditor/${copiedProgram.programId}`);
  }

  const statuses = useMemo(
    () => [...new Set(programs.map((program) => program.programStatusText))].sort(),
    [programs],
  );

  const filteredPrograms = useMemo(() => {
    const query = search.trim().toLowerCase();
    return programs.filter((program) => {
      const matchesSearch = !query || program.programName.toLowerCase().includes(query);
      const matchesKind = kind === 'all'
        || (kind === 'templates' ? program.isTemplate : !program.isTemplate);
      const matchesStatus = status === 'all' || program.programStatusText === status;
      return matchesSearch && matchesKind && matchesStatus;
    });
  }, [kind, programs, search, status]);

  return (
    <div className="app-page">
      <Container className="app-container">
        <PageToolbar
          title="My Programs"
          subtitle="Build, organize, and continue your training."
          actionLabel="+ New Program"
          onAction={() => navigate('/myprograms/programEditor')}
        />

        <Card className="program-filters mb-4">
          <Card.Body>
            <Row className="g-3 align-items-end">
              <Col lg={6} xs={12}>
                <Form.Label>Search programs</Form.Label>
                <Form.Control
                  type="search"
                  placeholder="Search by program name"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </Col>
              <Col sm={6} lg={3} xs={12}>
                <Form.Label>Type</Form.Label>
                <Form.Select value={kind} onChange={(event) => setKind(event.target.value as ProgramKind)}>
                  <option value="all">All</option>
                  <option value="programs">Programs</option>
                  <option value="templates">Templates</option>
                </Form.Select>
              </Col>
              <Col sm={6} lg={3} xs={12}>
                <Form.Label>Status</Form.Label>
                <Form.Select value={status} onChange={(event) => setStatus(event.target.value)}>
                  <option value="all">All statuses</option>
                  {statuses.map((programStatus) => (
                    <option key={programStatus} value={programStatus}>{programStatus}</option>
                  ))}
                </Form.Select>
              </Col>
            </Row>
          </Card.Body>
        </Card>

        {loading ? (
          <CardGridSkeleton />
        ) : (
          <Row className="g-4">
            {filteredPrograms.map((program) => (
              <Col key={program.programId} xl={3} lg={4} sm={6} xs={12}>
                <ManagementCard
                  className="p-2"
                  title={program.programName}
                  subtitle={
                    <div className="d-flex flex-wrap gap-2 mt-2">
                      <ProgramStatusBadge status={program.programStatusText} />
                      {program.isTemplate && <span className="badge text-bg-dark border">Template</span>}
                    </div>
                  }
                  actions={
                    <>
                      {program.isTemplate && (
                        <Button
                          variant="primary"
                          size="sm"
                          className="mobile-full"
                          onClick={() => setTemplateToCopy(program)}
                        >
                          Use template
                        </Button>
                      )}
                      {!program.isTemplate && (
                        <Button
                          variant="primary"
                          size="sm"
                          className="mobile-full"
                          onClick={() => navigate(`/myprograms/workoutlogger/${program.programId}`)}
                        >
                          Log workout
                        </Button>
                      )}
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        className="mobile-full"
                        onClick={() => navigate(`/myprograms/programEditor/${program.programId}`)}
                      >
                        Edit
                      </Button>
                      <DeleteButton
                        className="mobile-full"
                        onDelete={() => deleteProgram(program.programId)}
                        message={`Are you sure you want to delete "${program.programName}"?`}
                      />
                    </>
                  }
                >
                  <div className="program-structure-summary mb-3">
                    <span>{formatCount(program.weekCount, 'week')}</span>
                    <span>{formatCount(program.dayCount, 'day')}</span>
                    <span>{formatCount(program.exerciseCount, 'exercise')}</span>
                  </div>
                  <p className="small text-muted mb-0">
                    Updated {new Date(program.updatedAt).toLocaleDateString()}
                  </p>
                </ManagementCard>
              </Col>
            ))}

            {filteredPrograms.length === 0 && (
              <Col xs={12}>
                <Card className="p-3 p-sm-5 text-center empty-state">
                  <Card.Body>
                    <h5 className="text-light mb-2">
                      {programs.length === 0 ? 'Create your first program' : 'No programs match these filters'}
                    </h5>
                    <p className="text-muted mb-4">
                      {programs.length === 0
                        ? 'Start with a training block and add weeks, days, and exercises.'
                        : 'Try changing the search, type, or status filter.'}
                    </p>
                    {programs.length === 0 && (
                      <Button variant="primary" onClick={() => navigate('/myprograms/programEditor')}>
                        Create Program
                      </Button>
                    )}
                  </Card.Body>
                </Card>
              </Col>
            )}
          </Row>
        )}

        {templateToCopy && (
          <CopyTemplateModal
            key={templateToCopy.programId}
            template={templateToCopy}
            onClose={() => setTemplateToCopy(null)}
            onCopy={handleCopyTemplate}
          />
        )}
      </Container>
    </div>
  );
}
