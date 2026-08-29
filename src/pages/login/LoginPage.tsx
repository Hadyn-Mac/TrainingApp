import { useState, useRef } from "react";
import type { FormEvent } from "react";
import { Form, Button, Card, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { authHandler } from "../../api/handlers";
import { validateForm, clearFieldError } from "../../hooks/useValidation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const navigate = useNavigate();

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validateForm(formRef)) return;
    setLoading(true);
    setStatus(null);
    try {
      await authHandler.login({ email, password });
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell d-flex align-items-center justify-content-center p-3">
      <Card className="auth-card p-2 p-sm-3">
        <Card.Body>
          <h3 className="mb-3">Sign in</h3>
          <Form ref={formRef} onSubmit={handleLogin}>
            <Form.Group className="mb-3">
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
            <Form.Group className="mb-1">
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
            <div className="text-end mb-3">
              <Button
                variant="link"
                className="p-0 text-muted small text-decoration-none"
                onClick={() => navigate("/forgot-password")}
              >
                Forgot password?
              </Button>
            </div>
            <div className="d-flex flex-column flex-sm-row justify-content-center align-items-stretch align-items-sm-center gap-2 gap-sm-3">
              <Button variant="primary" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Spinner animation="border" size="sm" /> Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </Button>
              <Button
                variant="link"
                onClick={() => {
                  setEmail("");
                  setPassword("");
                }}
              >
                Clear
              </Button>
            </div>
            <div className="mt-3 text-center">
              <Button variant="link" onClick={() => navigate("/login/create")}>
                Create an account
              </Button>
            </div>
          </Form>
          {status && (
            <div className="mt-3 text-center text-danger">{status}</div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}
