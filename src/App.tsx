// App.tsx

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./pages/login/LoginPage";
import CreateAccountPage from "./pages/login/CreateAccountPage";

import HomePage from "./pages/home/HomePage";

import MainLayout from "./layout/MainLayout";

import AdminWorkoutPage from "./pages/admin/AdminWorkoutPage";

import {
  MyProgramsPage,
  ProgramEditorPage,
  WeekEditorPage,
  DayEditorPage,
  WorkoutLoggerPage,
} from "./pages/program";

import { MyTeamsPage, TeamEditorPage } from "./pages/team";

import { useAuth } from "./hooks/useAuth";

export default function App() {
  const { user, role, loading } = useAuth();

  if (loading) {
    return (
      <div
        style={{
          backgroundColor: "var(--app-bg)",
          minHeight: "100vh",
        }}
      />
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={!user ? <LoginPage /> : <Navigate to="/" />}
        />

        <Route
          path="/login/create"
          element={!user ? <CreateAccountPage /> : <Navigate to="/" />}
        />

        <Route element={user ? <MainLayout /> : <Navigate to="/login" />}>
          <Route path="/" element={<HomePage />} />

          <Route
            path="/admin/workout"
            element={
              role === "sysadmin" ? <AdminWorkoutPage /> : <Navigate to="/" />
            }
          />

          <Route path="/myprograms" element={<MyProgramsPage />} />

          <Route path="/myteams" element={<MyTeamsPage />} />

          <Route path="/myteams/teamEditor/:teamId" element={<TeamEditorPage />} />

          <Route
            path="/myprograms/programEditor"
            element={<ProgramEditorPage />}
          />

          <Route
            path="/myprograms/programEditor/:programId"
            element={<ProgramEditorPage />}
          />

          <Route
            path="/myPrograms/programEditor/:programId/week/:weekId"
            element={<WeekEditorPage />}
          />

          <Route
            path="/myPrograms/programEditor/:programId/week/:weekId/day/:dayId"
            element={<DayEditorPage />}
          />

          <Route
            path="/myprograms/workoutlogger/:programId"
            element={<WorkoutLoggerPage />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
