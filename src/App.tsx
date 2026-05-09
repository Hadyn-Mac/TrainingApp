import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { Form, Button, Card, Spinner } from 'react-bootstrap';
import { createClient } from '@supabase/supabase-js';
import type { Session } from '@supabase/supabase-js';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register fields
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    supabase.auth.onAuthStateChange((_e, session) => setSession(session));
  }, []);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setStatus(error.message);
    setLoading(false);
  }

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setStatus(null);
    const { data, error } = await supabase.auth.signUp({
      email: regEmail,
      password: regPassword,
      options: {
        data: { first_name: firstName, last_name: lastName, username }
      }
    });
    if (error) {
      setStatus(error.message);
    } else if (data.user) {
      setStatus('Account created! Check your email to confirm.');
    }
    setLoading(false);
  }

  if (session) {
    return (
      <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark">
        <Card className="p-3" style={{ minWidth: 360 }}>
          <Card.Body>
            <h3 className="mb-3">Welcome!</h3>
            <p className="text-muted">{session.user.email}</p>
            <Button variant="primary" onClick={() => supabase.auth.signOut()}>Sign out</Button>
          </Card.Body>
        </Card>
      </div>
    );
  }

  return (
    <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark">
      <Card className="p-3" style={{ minWidth: 360 }}>
        <Card.Body>
          {!isRegister ? (
            <>
              <h3 className="mb-3">Sign in</h3>
              <Form onSubmit={handleLogin}>
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control type="email" value={email} onChange={e => setEmail(e.target.value)} />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Password</Form.Label>
                  <Form.Control type="password" value={password} onChange={e => setPassword(e.target.value)} />
                </Form.Group>
                <div className="d-flex align-items-center">
                  <Button variant="primary" type="submit" disabled={loading}>
                    {loading ? <><Spinner animation="border" size="sm" /> Signing in...</> : 'Sign in'}
                  </Button>
                  <Button variant="link" className="ms-3" onClick={() => { setEmail(''); setPassword(''); }}>Clear</Button>
                </div>
                <div className="mt-3">
                  <Button variant="link" onClick={() => { setIsRegister(true); setStatus(null); }}>Create an account</Button>
                </div>
              </Form>
            </>
          ) : (
            <>
              <h3 className="mb-3">Create account</h3>
              <Form onSubmit={handleRegister}>
                <Form.Group className="mb-2">
                  <Form.Label>First name</Form.Label>
                  <Form.Control value={firstName} onChange={e => setFirstName(e.target.value)} />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label>Last name</Form.Label>
                  <Form.Control value={lastName} onChange={e => setLastName(e.target.value)} />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label>Username</Form.Label>
                  <Form.Control value={username} onChange={e => setUsername(e.target.value)} />
                </Form.Group>
                <Form.Group className="mb-2">
                  <Form.Label>Email</Form.Label>
                  <Form.Control type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)} />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Password</Form.Label>
                  <Form.Control type="password" value={regPassword} onChange={e => setRegPassword(e.target.value)} />
                </Form.Group>
                <div className="d-flex align-items-center">
                  <Button variant="primary" type="submit" disabled={loading}>
                    {loading ? <><Spinner animation="border" size="sm" /> Creating...</> : 'Create account'}
                  </Button>
                  <Button variant="link" className="ms-3" onClick={() => { setIsRegister(false); setStatus(null); }}>Back to sign in</Button>
                </div>
              </Form>
            </>
          )}
          {status && <div className="mt-3 text-muted">{status}</div>}
        </Card.Body>
      </Card>
    </div>
  );
}