
import { Navigate, Route, Routes } from "react-router-dom";

import { AuthProvider, useAuth } from "./AuthContext";
import Layout from "./components/Layout";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import VerifyEmail from "./pages/VerifyEmail";

import Dashboard from "./pages/Dashboard";
import Today from "./pages/Today";
import Habits from "./pages/Habits";
import HabitForm from "./pages/HabitForm";
import Reports from "./pages/Reports";
import Goals from "./pages/Goals";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";
import Tasks from "./pages/Tasks";

// Protect private pages
function Guard({ children, admin = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading HabitFlow…</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (admin && user.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* PUBLIC PAGES */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />

      {/* PRIVATE USER PAGES */}
      <Route
        element={
          <Guard>
            <Layout />
          </Guard>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/today" element={<Today />} />
        <Route path="/habits" element={<Habits />} />
        <Route path="/habits/new" element={<HabitForm />} />
        <Route path="/habits/:id/edit" element={<HabitForm />} />
        <Route path="/reports" element={<Reports />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/goals" element={<Goals />} />
        <Route path="/profile" element={<Profile />} />

        {/* ADMIN PAGE */}
        <Route
          path="/admin"
          element={
            <Guard admin>
              <Admin />
            </Guard>
          }
        />
      </Route>

      {/* UNKNOWN URL */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}
