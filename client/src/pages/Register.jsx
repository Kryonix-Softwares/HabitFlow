import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Zap } from "lucide-react";
import { useAuth } from "../AuthContext";
import { ErrorText, Button } from "../components/UI";
export default function Register() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    occupation: "",
    password: "",
    timezone:
      Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { register } = useAuth();
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await register(form);
      setSubmitted(true);
    } catch (x) {
      setError(x.message || "Registration failed");
    } finally {
      setBusy(false);
    }
  };
  if (submitted)
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="brand auth-brand">
            <span className="brand-icon">
              <Zap size={18} />
            </span>
            habitflow
          </div>
          <div style={{ textAlign: "center", padding: "24px 4px" }}>
            <CheckCircle2 size={52} color="#16a36a" />
            <h1>Request submitted!</h1>
            <p className="muted">
              Your account will be activated within 24 hours.
            </p>
            <p>
              Once the admin approves your registration, you will receive an
              activation email. You can then log in using your registered email
              and password.
            </p>
            <Link className="btn primary" to="/login">
              Go to login
            </Link>
          </div>
        </div>
      </div>
    );
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="brand auth-brand">
          <span className="brand-icon">
            <Zap size={18} />
          </span>
          habitflow
        </div>
        <p className="eyebrow">START SMALL. GROW DAILY.</p>
        <h1>Request an account.</h1>
        <p className="muted">
          Submit your details. Your account will be reviewed by the HabitFlow
          admin.
        </p>
        <form onSubmit={submit} className="form-stack">
          <label>
            Full name
            <input
              required
              maxLength="80"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
            />
          </label>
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
            Mobile number
            <input
              type="tel"
              required
              minLength="10"
              maxLength="16"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="10-digit mobile number"
            />
          </label>
          <label>
            City / Location
            <input
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="e.g. Noida"
            />
          </label>
          <label>
            Occupation <span className="muted">(optional)</span>
            <select
              value={form.occupation}
              onChange={(e) => setForm({ ...form, occupation: e.target.value })}
            >
              <option value="">Select occupation</option>
              <option>Student</option>
              <option>Working professional</option>
              <option>Self-employed</option>
              <option>Business owner</option>
              <option>Other</option>
            </select>
          </label>
          <label>
            Create password
            <input
              type="password"
              minLength="8"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 8 characters"
            />
          </label>
          <ErrorText>{error}</ErrorText>
          <Button loading={busy}>Submit registration request</Button>
        </form>
        <p className="auth-foot">
          Already registered? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
