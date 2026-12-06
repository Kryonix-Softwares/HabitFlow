
import { useState, useEffect } from "react";
import api from "../api";
import { useAuth } from "../AuthContext";
import { Button, ErrorText, PageTitle } from "../components/UI";
import {
  enablePushNotifications,
  disablePushNotifications,
  sendTestPushNotification,
} from "../utils/pushNotifications";

export default function Profile() {
  const { user, setUser } = useAuth();

  const [name, setName] = useState(user?.name || "");
  const [timezone, setTimezone] = useState(
    user?.timezone || "Asia/Kolkata"
  );

  const [prefs, setPrefs] = useState({
    email: user?.notificationPreferences?.email ?? true,
    reminders: user?.notificationPreferences?.reminders ?? true,
    inApp: user?.notificationPreferences?.inApp ?? true,
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushLoading, setPushLoading] = useState(false);
  const [testLoading, setTestLoading] = useState(false);
  const [pushMessage, setPushMessage] = useState("");
  const [pushError, setPushError] = useState("");

  // Check existing browser subscription
  useEffect(() => {
    let cancelled = false;

    async function checkPushStatus() {
      if (
        !("serviceWorker" in navigator) ||
        !("PushManager" in window)
      ) {
        return;
      }

      try {
        const registration = await navigator.serviceWorker.ready;
        const subscription =
          await registration.pushManager.getSubscription();

        if (!cancelled) {
          setPushEnabled(Boolean(subscription));
        }
      } catch (err) {
        console.error("Push status check failed:", err);
      }
    }

    checkPushStatus();

    return () => {
      cancelled = true;
    };
  }, []);

  // Save existing profile settings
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
      setError(e.message || "Unable to update profile");
    }
  };

  // Enable browser push notifications
  const handleEnablePush = async () => {
    setPushLoading(true);
    setPushMessage("");
    setPushError("");

    try {
      await enablePushNotifications();

      setPushEnabled(true);
      setPushMessage("Push notifications enabled successfully!");
    } catch (err) {
      setPushError(
        err?.response?.data?.message ||
        err.message ||
        "Unable to enable push notifications."
      );
    } finally {
      setPushLoading(false);
    }
  };

  // Disable browser push notifications
  const handleDisablePush = async () => {
    setPushLoading(true);
    setPushMessage("");
    setPushError("");

    try {
      await disablePushNotifications();

      setPushEnabled(false);
      setPushMessage("Push notifications disabled.");
    } catch (err) {
      setPushError(
        err?.response?.data?.message ||
        err.message ||
        "Unable to disable push notifications."
      );
    } finally {
      setPushLoading(false);
    }
  };

  // Send test notification
  const handleTestPush = async () => {
    setTestLoading(true);
    setPushMessage("");
    setPushError("");

    try {
      const result = await sendTestPushNotification();

      setPushMessage(
        result.message || "Test notification request sent."
      );
    } catch (err) {
      setPushError(
        err?.response?.data?.message ||
        err.message ||
        "Test notification failed."
      );
    } finally {
      setTestLoading(false);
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
          Your timezone determines the date used for daily check-ins
          and when reminders are delivered. Changing it does not
          rewrite historical check-in dates.
        </p>

        {/* Existing notification preferences */}
        <div className="profile-preferences">
          <h2>Notification Preferences</h2>

          <label className="inline-check">
            <input
              type="checkbox"
              checked={prefs.email}
              onChange={(e) =>
                setPrefs({ ...prefs, email: e.target.checked })
              }
            />
            Email notifications
          </label>

          <label className="inline-check">
            <input
              type="checkbox"
              checked={prefs.reminders}
              onChange={(e) =>
                setPrefs({ ...prefs, reminders: e.target.checked })
              }
            />
            Habit reminders
          </label>

          <label className="inline-check">
            <input
              type="checkbox"
              checked={prefs.inApp}
              onChange={(e) =>
                setPrefs({ ...prefs, inApp: e.target.checked })
              }
            />
            In-app notifications
          </label>

          <p className="muted">
            Set a reminder time on an individual habit to receive
            reminders through your configured notification channels.
          </p>
        </div>

        <ErrorText>{error}</ErrorText>

        {message && (
          <p className="success-text">{message}</p>
        )}

        <Button type="submit">Save settings</Button>
      </form>

      {/* Push notification settings */}
      <div className="panel form-stack">
        <div className="profile-preferences">
          <h2>Push Notifications</h2>

          <p className="muted">
            Receive HabitFlow reminders directly on your Android
            device, including when the app is in the background.
          </p>

          <div className="inline-check">
            <strong>Push notification status:</strong>
            <span
              style={{
                marginLeft: "8px",
                color: pushEnabled ? "#16a34a" : "#64748b",
                fontWeight: 600,
              }}
            >
              {pushEnabled ? "Enabled" : "Not enabled"}
            </span>
          </div>

          {!pushEnabled ? (
            <Button
              type="button"
              onClick={handleEnablePush}
              disabled={pushLoading}
            >
              {pushLoading
                ? "Enabling..."
                : "Enable Push Notifications"}
            </Button>
          ) : (
            <Button
              type="button"
              onClick={handleDisablePush}
              disabled={pushLoading}
            >
              {pushLoading
                ? "Disabling..."
                : "Disable Push Notifications"}
            </Button>
          )}

          <Button
            type="button"
            onClick={handleTestPush}
            disabled={!pushEnabled || testLoading}
          >
            {testLoading
              ? "Sending..."
              : "Send Test Notification"}
          </Button>

          {pushMessage && (
            <p className="success-text">{pushMessage}</p>
          )}

          {pushError && (
            <p style={{ color: "#dc2626" }}>
              {pushError}
            </p>
          )}
        </div>

        <p className="muted">
          Notification permission must be allowed in your Android
          browser settings. For the best experience, install
          HabitFlow on your home screen.
        </p>
      </div>
    </div>
  );
}
