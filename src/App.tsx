import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/login/LoginPage';
import CreateAccountPage from './pages/login/CreateAccountPage';
import HomePage from './pages/home/HomePage';
import MainLayout from './layout/MainLayout';
import { useAuth } from './hooks/useAuth';

export default function App() {
  const { user } = useAuth();

  return (
    <BrowserRouter>
      <Routes>
        {/* Login routes - no layout */}
        <Route path="/login" element={!user ? <LoginPage /> : <Navigate to="/" />} />
        <Route path="/login/create" element={!user ? <CreateAccountPage /> : <Navigate to="/" />} />

        {/* Protected routes - with layout */}
        <Route element={user ? <MainLayout /> : <Navigate to="/login" />}>
          <Route path="/" element={<HomePage />} />
          {/* add more pages here and they all get the navbar automatically */}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}