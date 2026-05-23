import { useMemo, useState } from "react";

import { useNavigate } from "react-router-dom";

import {
  Button,
  Card,
  Col,
  Container,
  Form,
  Modal,
  Row,
} from "react-bootstrap";

import DeleteButton from "../../components/common/DeleteButton";
import PageLoader from "../../components/common/PageLoader";

import { useToastContext } from "../../context/ToastContext";

import { useMyTeams } from "../../hooks/team/useMyTeams";

export default function MyTeamsPage() {
  const navigate = useNavigate();
  const { showToast } = useToastContext();

  const { teams, loading, createTeam, joinTeam, deleteTeam } = useMyTeams({
    showToast,
  });

  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState("");

  const canDeleteTeamById = useMemo(() => {
    const map = new Map<number, boolean>();
    for (const team of teams) map.set(team.teamId, team.role === "owner");
    return map;
  }, [teams]);

  if (loading) {
    return <PageLoader />;
  }

  return (
    <div className="app-page">
      <Container className="app-container">
        <div className="page-toolbar">
          <div>
            <h2 className="text-light mb-1">My Teams</h2>
            <p className="text-muted mb-0 small fw-bold text-uppercase">
              Create, join, and manage your teams
            </p>
          </div>

          <div className="d-flex flex-column flex-sm-row gap-2">
            <Button
              variant="outline-secondary"
              className="mobile-full"
              onClick={() => setShowJoinModal(true)}
            >
              Join Team
            </Button>

            <Button
              variant="primary"
              className="mobile-full"
              onClick={async () => {
                const created = await createTeam("New Team");
                if (!created) return;
                navigate(`/myteams/teamEditor/${created.teamId}`);
              }}
            >
              New Team
            </Button>
          </div>
        </div>

        <Row className="g-4">
          {teams.map((team) => (
            <Col key={team.teamId} xl={3} lg={4} sm={6} xs={12}>
              <Card className="h-100 p-3">
                <Card.Body className="d-flex flex-column">
                  <div className="mb-3">
                    <h5 className="text-light mb-1">{team.teamName}</h5>
                    <p className="text-muted mb-0 text-capitalize">
                      {team.role}
                    </p>
                  </div>

                  <div className="d-flex flex-column flex-sm-row gap-2 mt-auto">
                    <Button
                      variant="outline-secondary"
                      size="sm"
                      className="mobile-full"
                      onClick={() =>
                        navigate(`/myteams/teamEditor/${team.teamId}`)
                      }
                    >
                      Edit
                    </Button>

                    {canDeleteTeamById.get(team.teamId) && (
                      <DeleteButton
                        className="mobile-full"
                        onDelete={() => deleteTeam(team.teamId)}
                        message={`Are you sure you want to delete "${team.teamName}"?`}
                      />
                    )}
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}

          {teams.length === 0 && (
            <Col xs={12}>
              <Card className="p-3 p-sm-5 text-center">
                <Card.Body>
                  <h5 className="text-light mb-2">No teams found</h5>
                  <p className="text-muted mb-4">
                    Create a team or join one using a Team Code
                  </p>

                  <div className="d-flex flex-column flex-sm-row justify-content-center gap-2">
                    <Button
                      variant="outline-secondary"
                      onClick={() => setShowJoinModal(true)}
                    >
                      Join Team
                    </Button>
                    <Button
                      variant="primary"
                      onClick={async () => {
                        const created = await createTeam("New Team");
                        if (!created) return;
                        navigate(`/myteams/teamEditor/${created.teamId}`);
                      }}
                    >
                      Create Team
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          )}
        </Row>
      </Container>

      <Modal
        show={showJoinModal}
        onHide={() => setShowJoinModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Join Team</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Team Code</Form.Label>
            <Form.Control
              value={joinCodeInput}
              placeholder="Paste team code (GUID)"
              onChange={(e) => setJoinCodeInput(e.target.value)}
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-secondary"
            onClick={() => setShowJoinModal(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={async () => {
              const code = joinCodeInput.trim();
              if (!code) {
                showToast("Please enter a Team Code.", "warning");
                return;
              }

              const joined = await joinTeam(code);
              if (!joined) return;

              setShowJoinModal(false);
              setJoinCodeInput("");
              navigate(`/myteams/teamEditor/${joined.teamId}`);
            }}
          >
            Join
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
