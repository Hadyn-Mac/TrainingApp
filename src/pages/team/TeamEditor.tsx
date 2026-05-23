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

import { useTeamEditor } from "../../hooks/team/useTeamEditor";

function shortUserId(userId: string) {
  if (!userId) return "";
  return `${userId.slice(0, 8)}...${userId.slice(-6)}`;
}

function displayUser(u: {
  userId: string;
  displayName?: string;
  email?: string;
}) {
  return shortUserId(u.userId);
}

export default function TeamEditorPage() {
  const navigate = useNavigate();
  const { showToast } = useToastContext();

  const {
    team,
    loading,

    teamName,
    setTeamName,

    canDeleteTeam,
    canManageMembers,
    canManageCoaches,
    canManageGroups,

    saveTeamName,
    removeMember,
    addCoach,
    removeCoach,
    createGroup,
    deleteGroup,
    assignMemberToGroup,
    removeMemberFromGroup,
    deleteTeam,
  } = useTeamEditor({
    showToast,
  });

  const [coachToAdd, setCoachToAdd] = useState("");
  const [showAddGroup, setShowAddGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignUserId, setAssignUserId] = useState<string | null>(null);
  const [assignGroupId, setAssignGroupId] = useState<number | "">("");

  const coachIds = useMemo(() => {
    const set = new Set<string>();
    for (const c of team?.coaches ?? []) set.add(c.userId);
    if (team?.ownerUserId) set.add(team.ownerUserId);
    return set;
  }, [team?.coaches, team?.ownerUserId]);

  const groupMemberIds = useMemo(() => {
    const set = new Set<string>();
    for (const g of team?.groups ?? []) {
      for (const m of g.members) set.add(m.userId);
    }
    return set;
  }, [team?.groups]);

  const membersNotCoaches = useMemo(() => {
    const members = team?.members ?? [];
    return members.filter((m) => !coachIds.has(m.userId));
  }, [team?.members, coachIds]);

  const unassignedMembers = useMemo(() => {
    const members = team?.members ?? [];
    return members.filter((m) => !groupMemberIds.has(m.userId));
  }, [team?.members, groupMemberIds]);

  if (loading || !team) {
    return <PageLoader />;
  }

  const groups = team.groups ?? [];

  return (
    <div className="app-page">
      <Container className="app-container">
        <div className="page-toolbar">
          <Button
            variant="outline-secondary"
            className="mobile-full"
            onClick={() => navigate("/myteams")}
          >
            Back
          </Button>

          <div className="text-center">
            <h2 className="text-light mb-1">{team.teamName}</h2>
            <p className="text-muted mb-0 small fw-bold text-uppercase">
              Manage team members & groups
            </p>
          </div>

          <div className="d-flex align-items-center gap-2">
            {canDeleteTeam && (
              <DeleteButton
                className="mobile-full"
                onDelete={async () => {
                  const ok = await deleteTeam();
                  if (ok) navigate("/myteams");
                }}
                message={`Are you sure you want to delete "${team.teamName}"?`}
              />
            )}
          </div>
        </div>

        <Row className="g-4 mb-4">
          <Col lg={8} xs={12}>
            <Card className="h-100 p-3">
              <Card.Header>
                <h5 className="text-light mb-0">Team Details</h5>
              </Card.Header>
              <Card.Body>
                <Row className="g-3">
                  <Col xs={12}>
                    <Form.Group>
                      <Form.Label>Team Name</Form.Label>
                      <Form.Control
                        value={teamName}
                        disabled={!canManageMembers}
                        onChange={(e) => setTeamName(e.target.value)}
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12}>
                    <Form.Group>
                      <Form.Label>Team Code</Form.Label>
                      <div className="d-flex gap-2">
                        <Form.Control value={team.joinCode} disabled />
                        <Button
                          variant="outline-secondary"
                          onClick={async () => {
                            try {
                              await navigator.clipboard.writeText(team.joinCode);
                              showToast(
                                "Team Code copied to clipboard.",
                                "success",
                              );
                            } catch {
                              showToast("Failed to copy Team Code.", "danger");
                            }
                          }}
                        >
                          Copy
                        </Button>
                      </div>
                      <div className="text-muted small mt-2">
                        Share this code with people who should join your team.
                      </div>
                    </Form.Group>
                  </Col>
                </Row>

                {canManageMembers && (
                  <div className="mt-4">
                    <Button
                      variant="primary"
                      className="mobile-full"
                      onClick={saveTeamName}
                    >
                      Save Team
                    </Button>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>

          <Col lg={4} xs={12}>
            <Card className="h-100 p-3">
              <Card.Header>
                <h5 className="text-light mb-0">Coaches</h5>
              </Card.Header>
              <Card.Body>
                <div className="d-flex flex-column gap-2 mb-4">
                  <div className="d-flex align-items-center justify-content-between border-bottom border-secondary pb-2">
                    <div>
                      <div className="text-light">Team Owner</div>
                      <div className="text-muted small">Owner</div>
                    </div>
                  </div>

                  {team.coaches
                    .filter((c) => c.userId !== team.ownerUserId)
                    .map((c) => (
                      <div
                        key={c.userId}
                        className="d-flex align-items-center justify-content-between gap-2 border-bottom border-secondary pb-2"
                      >
                        <div>
                          <div className="text-light">{displayUser(c)}</div>
                          <div className="text-muted small">Coach</div>
                        </div>

                        {canManageCoaches && (
                          <DeleteButton
                            className="mobile-full"
                            onDelete={() => removeCoach(c.userId)}
                            message="Remove this coach role?"
                          />
                        )}
                      </div>
                    ))}

                  {team.coaches.length === 0 && (
                    <div className="text-muted">No coaches found.</div>
                  )}
                </div>

                {canManageCoaches && (
                  <div className="d-flex flex-column gap-2">
                    <Form.Select
                      value={coachToAdd}
                      onChange={(e) => setCoachToAdd(e.target.value)}
                    >
                      <option value="">Select member to promote</option>
                      {membersNotCoaches.map((m) => (
                        <option key={m.userId} value={m.userId}>
                          {displayUser(m)}
                        </option>
                      ))}
                    </Form.Select>

                    <Button
                      variant="primary"
                      disabled={!coachToAdd}
                      className="mobile-full"
                      onClick={async () => {
                        await addCoach(coachToAdd);
                        setCoachToAdd("");
                      }}
                    >
                      Add Coach
                    </Button>
                  </div>
                )}

                {!canManageCoaches && (
                  <div className="text-muted small">
                    Only the team owner can assign or remove coaches.
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <Row className="g-4">
          <Col lg={4} xs={12}>
            <Card className="h-100 p-3">
              <Card.Header>
                <h5 className="text-light mb-0">Unassigned Members</h5>
              </Card.Header>
              <Card.Body>
                <Row className="g-3">
                  {unassignedMembers.map((m) => {
                    const isOwner = m.userId === team.ownerUserId;
                    const isCoach = coachIds.has(m.userId) && !isOwner;

                    return (
                      <Col key={m.userId} xs={12}>
                        <Card
                          className="p-3"
                          draggable={canManageGroups}
                          onDragStart={(e) => {
                            e.dataTransfer.setData("text/plain", m.userId);
                            e.dataTransfer.effectAllowed = "move";
                          }}
                        >
                          <Card.Body className="p-0 d-flex align-items-center justify-content-between gap-2">
                            <div>
                              <div className="text-light">{displayUser(m)}</div>
                              <div className="text-muted small">
                                {isOwner ? "Owner" : isCoach ? "Coach" : "Member"}
                              </div>
                            </div>

                            {canManageGroups && groups.length > 0 && (
                              <Button
                                variant="outline-secondary"
                                size="sm"
                                onClick={() => {
                                  setAssignUserId(m.userId);
                                  setAssignGroupId(groups[0].groupId);
                                  setShowAssignModal(true);
                                }}
                              >
                                Assign
                              </Button>
                            )}

                            {canManageMembers && !isOwner && (
                              <DeleteButton
                                className="mobile-full"
                                onDelete={() => removeMember(m.userId)}
                                message="Remove this member from the team?"
                              />
                            )}
                          </Card.Body>
                        </Card>
                      </Col>
                    );
                  })}

                  {unassignedMembers.length === 0 && (
                    <Col xs={12}>
                      <div className="text-muted">
                        Everyone is assigned to a group.
                      </div>
                    </Col>
                  )}
                </Row>
              </Card.Body>
            </Card>
          </Col>

          <Col lg={8} xs={12}>
            <div className="d-flex flex-column gap-4">
              <Card className="p-3">
                <Card.Header className="d-flex align-items-center justify-content-between gap-2">
                  <h5 className="text-light mb-0">Groups</h5>

                  {canManageGroups && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setShowAddGroup(true)}
                    >
                      + Add Group
                    </Button>
                  )}
                </Card.Header>

                <Card.Body>
                  <Row className="g-4">
                    {(team.groups ?? []).map((g) => (
                      <Col key={g.groupId} md={6} xs={12}>
                        <Card
                          className="h-100 p-3"
                          onDragOver={(e) => {
                            if (!canManageGroups) return;
                            e.preventDefault();
                            e.dataTransfer.dropEffect = "move";
                          }}
                          onDrop={(e) => {
                            if (!canManageGroups) return;
                            e.preventDefault();
                            const userId = e.dataTransfer.getData("text/plain");
                            if (!userId) return;
                            void assignMemberToGroup(g.groupId, userId);
                          }}
                        >
                          <Card.Body className="d-flex flex-column gap-3">
                            <div className="d-flex align-items-center justify-content-between gap-2">
                              <div>
                                <div className="text-light fw-semibold">
                                  {g.groupName}
                                </div>
                                <div className="text-muted small">
                                  Drop members here
                                </div>
                              </div>

                              {canManageGroups && (
                                <DeleteButton
                                  onDelete={() => deleteGroup(g.groupId)}
                                  title="Delete Group"
                                  message={`Delete group "${g.groupName}"?`}
                                />
                              )}
                            </div>

                            <Row className="g-3">
                              {g.members.map((m) => (
                                <Col key={m.userId} xs={12}>
                                  <Card className="p-3">
                                    <Card.Body className="p-0 d-flex align-items-center justify-content-between gap-2">
                                      <div className="text-light">
                                        {displayUser(m)}
                                      </div>

                                      {canManageGroups && (
                                        <DeleteButton
                                          onDelete={() =>
                                            removeMemberFromGroup(
                                              g.groupId,
                                              m.userId,
                                            )
                                          }
                                          title="Remove From Group"
                                          message="Remove this member from the group?"
                                        >
                                          Remove
                                        </DeleteButton>
                                      )}
                                    </Card.Body>
                                  </Card>
                                </Col>
                              ))}

                              {g.members.length === 0 && (
                                <Col xs={12}>
                                  <div className="text-muted small">
                                    No members in this group yet.
                                  </div>
                                </Col>
                              )}
                            </Row>
                          </Card.Body>
                        </Card>
                      </Col>
                    ))}

                    {(team.groups ?? []).length === 0 && (
                      <Col xs={12}>
                        <Card className="p-3 p-sm-5 text-center">
                          <Card.Body>
                            <h5 className="text-light mb-2">No groups yet</h5>
                            <p className="text-muted mb-4">
                              Create a group and drag members into it
                            </p>
                            {canManageGroups && (
                              <Button
                                variant="primary"
                                onClick={() => setShowAddGroup(true)}
                              >
                                Add Group
                              </Button>
                            )}
                          </Card.Body>
                        </Card>
                      </Col>
                    )}
                  </Row>
                </Card.Body>
              </Card>
            </div>
          </Col>
        </Row>
      </Container>

      <Modal show={showAddGroup} onHide={() => setShowAddGroup(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Add Group</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Group Name</Form.Label>
            <Form.Control
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              placeholder="e.g. Group A"
            />
          </Form.Group>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setShowAddGroup(false)}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={async () => {
              const name = newGroupName.trim();
              if (!name) return;
              await createGroup(name);
              setNewGroupName("");
              setShowAddGroup(false);
            }}
          >
            Create
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal
        show={showAssignModal}
        onHide={() => setShowAssignModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Assign Member</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Group</Form.Label>
            <Form.Select
              value={assignGroupId}
              onChange={(e) => setAssignGroupId(Number(e.target.value))}
            >
              {groups.map((g) => (
                <option key={g.groupId} value={g.groupId}>
                  {g.groupName}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
          <div className="text-muted small mt-2">
            Tip: drag and drop works best on desktop; use this on mobile.
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-secondary"
            onClick={() => setShowAssignModal(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!assignUserId || assignGroupId === ""}
            onClick={async () => {
              if (!assignUserId || assignGroupId === "") return;
              await assignMemberToGroup(assignGroupId, assignUserId);
              setShowAssignModal(false);
              setAssignUserId(null);
              setAssignGroupId("");
            }}
          >
            Assign
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
