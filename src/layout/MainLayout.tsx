import { Outlet } from 'react-router-dom';
import { Navbar, Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { logoutUser } from '../api/auth';
import { useAuth } from '../hooks/useAuth';

export default function Layout() {
  const navigate = useNavigate();
  const { user } = useAuth();

  async function handleLogout() {
    await logoutUser();
    navigate('/login');
  }

  return (
    <>
      <Navbar variant="dark" className="px-3 text-light">
        <Navbar.Brand href="/">MyApp</Navbar.Brand>
        <div className="ms-auto d-flex align-items-center gap-3">
          <span className="text-white-50">{user?.email}</span>
          <Button variant="primary" size="sm" onClick={handleLogout}>
            Sign out
          </Button>
        </div>
      </Navbar>
      <Outlet />
    </>
  );
}