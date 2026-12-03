import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Zap } from "lucide-react";
import api from "../api";
import { Button, ErrorText } from "../components/UI";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const [status, setStatus] = useState(
    token
      ? "Verifying your email…"
      : "Open the verification link sent to your email address.",
  );
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!token) return;
    let active = true;
    api
      .post("/auth/verify-email", { token })
      .then((r) => {
        if (active)
          setStatus(
            r.message || "Email verified successfully. You can now sign in.",
          );
      })
      .catch((e) => {
        if (active)
          setError(
            e.message || "Verification failed. The link may have expired.",
          );
      });
    return () => {
      active = false;
    };
  }, [token]);
  const resend = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const r = await api.post("/auth/resend-verification", { email });
      setStatus(
        r.message ||
          "If the account needs verification, a new link has been sent.",
      );
    } catch (e) {
      setError(e.message || "Could not send a new verification email.");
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
        <p className="eyebrow">EMAIL VERIFICATION</p>
        <h1>Check your inbox.</h1>
        <p className="muted">{status}</p>
        <ErrorText>{error}</ErrorText>
        {!token && (
          <form className="form-stack" onSubmit={resend}>
            <label>
              Email address
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </label>
            <Button loading={busy}>Resend verification email</Button>
          </form>
        )}
        <p className="auth-foot">
          <Link to="/login">Go to sign in</Link>
        </p>
      </div>
    </div>
  );
}
