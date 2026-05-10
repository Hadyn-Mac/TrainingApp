import { Outlet, useNavigate, NavLink } from "react-router-dom";
import { Navbar, Button, Nav } from "react-bootstrap";
import { logoutUser } from "../api/auth";
import { useAuth } from "../hooks/useAuth";
import AppToast from "../components/common/AppToast";
import { useToast } from "../hooks/useToast";
import { ToastContext } from "../context/ToastContext";

export default function MainLayout() {
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const { toastMessage, toastType, showToast, clearToast } = useToast();

  async function handleLogout() {
    await logoutUser();
    navigate("/login");
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      <Navbar className="px-4 py-2">
        <NavLink to="/" className="navbar-brand">
          QuikMacTraining
        </NavLink>
        <Nav className="me-auto">
          {role === "sysadmin" && (
            <NavLink to="/admin/workout" className="nav-link">
              Manage Workouts
            </NavLink>
          )}
          <NavLink to="/myprograms" className="nav-link">
            MyPrograms
          </NavLink>
        </Nav>

        <div className="d-flex align-items-center gap-3">
          <span className="text-secondary">{user?.email}</span>
          <Button variant="outline-light" size="sm" onClick={handleLogout}>
            Sign out
          </Button>
        </div>
      </Navbar>
      <Outlet />
      <AppToast message={toastMessage} type={toastType} onClose={clearToast} />
    </ToastContext.Provider>
  );
}
