import { useState, useRef } from "react";
import type { FormEvent } from "react";
import { Form, Button, Card, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { authHandler } from "../../api/handlers";
import { validateForm, clearFieldError } from "../../hooks/useValidation";

export default function CreateAccountPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const navigate = useNavigate();

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validateForm(formRef)) return;
    setLoading(true);
    setStatus(null);
    try {
      await authHandler.register({ firstName, lastName, email, password });
      setStatus("Account created! Check your email to confirm.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Registration failed";
      setStatus(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell d-flex align-items-center justify-content-center p-3">
      <Card className="auth-card p-2 p-sm-3">
        <Card.Body>
          <h3 className="mb-3 validation-group">Create account</h3>
          <Form ref={formRef} onSubmit={handleRegister}>
            <Form.Group className="mb-2">
              <Form.Label>First name</Form.Label>
              <Form.Control
                className="Required"
                placeholder="First name"
                value={firstName}
                onChange={(e) => {
                  setFirstName(e.target.value);
                  clearFieldError(e);
                }}
              />
            </Form.Group>
            <Form.Group className="mb-2 validation-group">
              <Form.Label>Last name</Form.Label>
              <Form.Control
                className="Required"
                placeholder="Last name"
                value={lastName}
                onChange={(e) => {
                  setLastName(e.target.value);
                  clearFieldError(e);
                }}
              />
            </Form.Group>
            <Form.Group className="mb-2 validation-group">
              <Form.Label>Email</Form.Label>
              <Form.Control
                className="Required"
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError(e);
                }}
              />
            </Form.Group>
            <Form.Group className="mb-3 validation-group">
              <Form.Label>Password</Form.Label>
              <Form.Control
                className="Required"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError(e);
                }}
              />
            </Form.Group>
            <div className="d-flex flex-column flex-sm-row justify-content-center align-items-stretch align-items-sm-center gap-2 gap-sm-3">
              <Button variant="primary" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Spinner animation="border" size="sm" /> Creating...
                  </>
                ) : (
                  "Create account"
                )}
              </Button>
              <Button variant="link" onClick={() => navigate("/login")}>
                Back to sign in
              </Button>
            </div>
          </Form>
          {status && (
            <div
              className={`mt-3 text-center ${status.includes("created") ? "text-success" : "text-danger"}`}
            >
              {status}
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}
