import { useState, useRef } from 'react';
import type { FormEvent } from 'react';
import { Form, Button, Card, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../../api/auth';
import { validateForm, clearFieldError } from '../../hooks/useValidation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
      await loginUser({ email, password });
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{ backgroundColor: 'var(--app-bg)' }}
    >
      <Card className="p-3" style={{ minWidth: 360 }}>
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
                onChange={e => {
                  setEmail(e.target.value);
                  clearFieldError(e);
                }}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                className="Required"
                type="password"
                placeholder="Password"
                value={password}
                onChange={e => {
                  setPassword(e.target.value);
                  clearFieldError(e);
                }}
              />
            </Form.Group>
            <div className="d-flex justify-content-center align-items-center gap-3">
              <Button variant="primary" type="submit" disabled={loading}>
                {loading ? <><Spinner animation="border" size="sm" /> Signing in...</> : 'Sign in'}
              </Button>
              <Button variant="link" onClick={() => { setEmail(''); setPassword(''); }}>
                Clear
              </Button>
            </div>
            <div className="mt-3 text-center">
              <Button variant="link" onClick={() => navigate('/login/create')}>
                Create an account
              </Button>
            </div>
          </Form>
          {status && <div className="mt-3 text-center text-danger">{status}</div>}
        </Card.Body>
      </Card>
    </div>
  );
}