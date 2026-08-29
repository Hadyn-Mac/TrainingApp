import { useState, useRef } from "react";
import type { FormEvent } from "react";
import { Form, Button, Card, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { authHandler } from "../../api/handlers";
import { validateForm, clearFieldError } from "../../hooks/useValidation";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!validateForm(formRef)) return;
    if (password !== confirmPassword) {
      setStatus("Passwords do not match");
      return;
    }
    setLoading(true);
    setStatus(null);
    try {
      await authHandler.updatePassword({ password });
      setStatus("Password updated! Redirecting to sign in...");
      setTimeout(() => navigate("/login"), 1500);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Update failed";
      setStatus(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-shell d-flex align-items-center justify-content-center p-3">
      <Card className="auth-card p-2 p-sm-3">
        <Card.Body>
          <h3 className="mb-3 validation-group">Choose a new password</h3>
          <Form ref={formRef} onSubmit={handleSubmit}>
            <Form.Group className="mb-2">
              <Form.Label>New password</Form.Label>
              <Form.Control
                className="Required"
                type="password"
                placeholder="New password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError(e);
                }}
              />
            </Form.Group>
            <Form.Group className="mb-3 validation-group">
              <Form.Label>Confirm password</Form.Label>
              <Form.Control
                className="Required"
                type="password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearFieldError(e);
                }}
              />
            </Form.Group>
            <div className="d-flex justify-content-center">
              <Button variant="primary" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Spinner animation="border" size="sm" /> Updating...
                  </>
                ) : (
                  "Update password"
                )}
              </Button>
            </div>
          </Form>
          {status && (
            <div
              className={`mt-3 text-center ${status.includes("updated") ? "text-success" : "text-danger"}`}
            >
              {status}
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
}
