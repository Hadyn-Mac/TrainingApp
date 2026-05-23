import { useState } from "react";
import { Outlet, useNavigate, NavLink } from "react-router-dom";
import { Navbar, Button, Nav, Collapse } from "react-bootstrap";
import { logoutUser } from "../api/auth";
import { useAuth } from "../hooks/useAuth";
import AppToast from "../components/common/AppToast";
import { useToast } from "../hooks/useToast";
import { ToastContext } from "../context/ToastContext";

export default function MainLayout() {
  const navigate = useNavigate();
  const { user, role } = useAuth();
  const { toastMessage, toastType, showToast, clearToast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function handleLogout() {
    await logoutUser();
    navigate("/login");
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      <Navbar className="app-navbar px-3 px-sm-4 py-2 flex-wrap">
        <div className="navbar-mobile-header">
          <NavLink
            to="/"
            className="navbar-brand"
            onClick={() => setMobileMenuOpen(false)}
          >
            QuikMacTraining
          </NavLink>

          <Button
            variant="outline-light"
            size="sm"
            className="navbar-menu-toggle"
            aria-controls="mobile-navbar-menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            <span className="visually-hidden">Toggle navigation</span>
            <span className="navbar-chevron" aria-hidden="true" />
          </Button>
        </div>

        <Collapse in={mobileMenuOpen} className="navbar-mobile-collapse">
          <div id="mobile-navbar-menu">
            <Nav className="flex-column gap-1 py-2">
              {role === "sysadmin" && (
                <NavLink
                  to="/admin/workout"
                  className="nav-link"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Manage Workouts
                </NavLink>
              )}
              <NavLink
                to="/myprograms"
                className="nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                MyPrograms
              </NavLink>
              <NavLink
                to="/myteams"
                className="nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                MyTeams
              </NavLink>
            </Nav>

            <div className="user-actions d-flex align-items-stretch flex-column gap-2 pb-2">
              <span className="user-email text-secondary">{user?.email}</span>
              <Button variant="outline-light" size="sm" onClick={handleLogout}>
                Sign out
              </Button>
            </div>
          </div>
        </Collapse>

        <div className="navbar-desktop-menu">
          <Nav className="me-auto flex-row flex-wrap gap-2">
            {role === "sysadmin" && (
              <NavLink to="/admin/workout" className="nav-link">
                Manage Workouts
              </NavLink>
            )}
            <NavLink to="/myprograms" className="nav-link">
              MyPrograms
            </NavLink>
            <NavLink to="/myteams" className="nav-link">
              MyTeams
            </NavLink>
          </Nav>

          <div className="user-actions d-flex align-items-center gap-3">
            <span className="user-email text-secondary">{user?.email}</span>
            <Button variant="outline-light" size="sm" onClick={handleLogout}>
              Sign out
            </Button>
          </div>
        </div>
      </Navbar>
      <Outlet />
      <AppToast message={toastMessage} type={toastType} onClose={clearToast} />
    </ToastContext.Provider>
  );
}
