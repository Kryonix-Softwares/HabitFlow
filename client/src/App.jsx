import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import Layout from "./components/Layout";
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
function HomeRedirect() {
  const { user } = useAuth();
  return (
    <Navigate to={user?.role === "admin" ? "/admin" : "/dashboard"} replace />
  );
}
function Guard({ children, admin = false }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading HabitFlow…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== "admin")
    return <Navigate to="/dashboard" replace />;
  return children;
}
function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/verify-email" element={<VerifyEmail />} />
      <Route
        path="/"
        element={
          <Guard>
            <Layout />
          </Guard>
        }
      >
        <Route index element={<HomeRedirect />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="today" element={<Today />} />
        <Route path="habits" element={<Habits />} />
        <Route path="habits/new" element={<HabitForm />} />
        <Route path="habits/:id/edit" element={<HabitForm />} />
        <Route path="reports" element={<Reports />} />
        <Route path="goals" element={<Goals />} />
        <Route path="profile" element={<Profile />} />
        <Route
          path="admin"
          element={
            <Guard admin>
              <Admin />
            </Guard>
          }
        />
      </Route>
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
