import { Card, Button } from "react-bootstrap";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div
      style={{
        backgroundColor: "var(--app-bg)",
        minHeight: "calc(100vh - 56px)",
      }}
      className="d-flex align-items-center justify-content-center p-3"
    >
      <div style={{ maxWidth: 600, width: "100%" }} className="py-3 py-sm-5">
        <h1 className="text-light mb-2" style={{ fontWeight: 500 }}>
          Welcome back, {user?.email?.split("@")[0]}
        </h1>
        <p className="text-secondary mb-4" style={{ fontSize: "1.1rem" }}>
          Plan, track, and progress your training all in one place.
        </p>

        <div className="d-flex flex-column gap-3 mb-5">
          <Card className="p-3">
            <Card.Body>
              <h5 className="text-light mb-1">Build your programs</h5>
              <p className="text-secondary small mb-0">
                Create structured training programs with weeks, days, and
                exercises. Set planned sets, reps, weight, percent, and RPE for
                every movement.
              </p>
            </Card.Body>
          </Card>

          <Card className="p-3">
            <Card.Body>
              <h5 className="text-light mb-1">Track your actuals</h5>
              <p className="text-secondary small mb-0">
                Log what you actually did against what was planned. See how your
                training stacks up over time.
              </p>
            </Card.Body>
          </Card>

          <Card className="p-3">
            <Card.Body>
              <h5 className="text-light mb-1">Use templates</h5>
              <p className="text-secondary small mb-0">
                Save programs as templates and copy them into new training
                blocks. Build a library of proven programs you can reuse.
              </p>
            </Card.Body>
          </Card>
        </div>

        <Button
          variant="primary"
          className="mobile-full"
          onClick={() => navigate("/myprograms")}
        >
          Go to my programs →
        </Button>
      </div>
    </div>
  );
}
