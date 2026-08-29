// App.tsx

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import LoginPage from "./pages/login/LoginPage";
import CreateAccountPage from "./pages/login/CreateAccountPage";
import ForgotPasswordPage from "./pages/login/ForgotPasswordPage";
import ResetPasswordPage from "./pages/login/ResetPasswordPage";

import HomePage from "./pages/home/HomePage";

import MainLayout from "./layout/MainLayout";

import AdminWorkoutPage from "./pages/admin/workouts/AdminWorkoutPage";

import {
  MyProgramsPage,
  ProgramEditorPage,
  WeekEditorPage,
  DayEditorPage,
  WorkoutLoggerPage,
} from "./pages/program";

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

        <Route
          path="/forgot-password"
          element={!user ? <ForgotPasswordPage /> : <Navigate to="/" />}
        />

        {/* No auth guard here — the recovery link creates a session
            before the user has "really" logged in */}
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route element={user ? <MainLayout /> : <Navigate to="/login" />}>
          <Route path="/" element={<HomePage />} />

          <Route
            path="/admin/workout"
            element={
              role === "sysadmin" ? <AdminWorkoutPage /> : <Navigate to="/" />
            }
          />

          <Route path="/myprograms" element={<MyProgramsPage />} />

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
