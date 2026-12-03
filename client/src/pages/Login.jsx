import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Zap } from "lucide-react";
import { useAuth } from "../AuthContext";
import { ErrorText, Button } from "../components/UI";
export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const u = await login(form);
      nav(u.role === "admin" ? "/admin" : "/dashboard");
    } catch (x) {
      setError(x.message || "Unable to login");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="brand auth-brand">
          <span className="brand-icon">
            <Zap size={18} />
          </span>
          habitflow
        </div>
        <p className="eyebrow">WELCOME BACK</p>
        <h1>Build better, one day at a time.</h1>
        <p className="muted">Sign in to continue your habit journey.</p>
        <form onSubmit={submit} className="form-stack">
          <label>
            Email address
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              required
              minLength="8"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Your password"
            />
          </label>
          <ErrorText>{error}</ErrorText>
          <Button loading={busy} type="submit">
            Sign in
          </Button>
        </form>
        <p className="auth-foot">
          New to HabitFlow? <Link to="/register">Create an account</Link>
        </p>
      </div>
    </div>
  );
}
