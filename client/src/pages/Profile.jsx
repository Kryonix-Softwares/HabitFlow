import { useState } from "react";
import api from "../api";
import { useAuth } from "../AuthContext";
import { Button, ErrorText, PageTitle } from "../components/UI";
export default function Profile() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [timezone, setTimezone] = useState(user?.timezone || "Asia/Kolkata");
  const [prefs, setPrefs] = useState({
    email: user?.notificationPreferences?.email ?? true,
    reminders: user?.notificationPreferences?.reminders ?? true,
    inApp: user?.notificationPreferences?.inApp ?? true,
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const save = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    try {
      const r = await api.put("/profile", {
        name,
        timezone,
        notificationPreferences: prefs,
      });
      setUser(r.user);
      localStorage.setItem("hf_user", JSON.stringify(r.user));
      setMessage("Profile and notification settings updated");
    } catch (e) {
      setError(e.message);
    }
  };
  return (
    <div className="stack narrow">
      <PageTitle
        eyebrow="ACCOUNT"
        title="Profile & settings"
        subtitle="Manage your personal details, local time and notification preferences."
      />
      <form className="panel form-stack" onSubmit={save}>
        <label>
          Full name
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          Email address
          <input disabled value={user?.email || ""} />
        </label>
        <label>
          Timezone
          <input
            required
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            placeholder="Asia/Kolkata"
          />
        </label>
        <p className="muted">
          Your timezone determines the date used for daily check-ins and when
          reminders are delivered. Changing it does not rewrite historical
          check-in dates.
        </p>
        <div className="profile-preferences">
          <h2>Notifications</h2>
          <label className="inline-check">
            <input
              type="checkbox"
              checked={prefs.email}
              onChange={(e) => setPrefs({ ...prefs, email: e.target.checked })}
            />{" "}
            Email notifications
          </label>
          <label className="inline-check">
            <input
              type="checkbox"
              checked={prefs.reminders}
              onChange={(e) =>
                setPrefs({ ...prefs, reminders: e.target.checked })
              }
            />{" "}
            Habit reminders
          </label>
          <label className="inline-check">
            <input
              type="checkbox"
              checked={prefs.inApp}
              onChange={(e) => setPrefs({ ...prefs, inApp: e.target.checked })}
            />{" "}
            In-app notifications
          </label>
          <p className="muted">
            Set a reminder time on an individual habit to receive a reminder by
            email and in the app.
          </p>
        </div>
        <ErrorText>{error}</ErrorText>
        {message && <p className="success-text">{message}</p>}
        <Button>Save settings</Button>
      </form>
    </div>
  );
}
