import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";
import { Button, ErrorText, PageTitle } from "../components/UI";
const blank = {
  title: "",
  description: "",
  category: "Learning",
  habitType: "good",
  frequency: "daily",
  schedule: { weekdays: [], monthDays: [], monthlyLastDay: false },
  priority: "medium",
  startDate: new Date().toLocaleDateString("en-CA"),
  target: { count: 1, period: "day" },
  reminder: { enabled: false, time: "" },
};
export default function HabitForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (id)
      api
        .get(`/habits/${id}`)
        .then((r) =>
          setForm({
            ...blank,
            ...r.data,
            schedule: { ...blank.schedule, ...r.data.schedule },
          }),
        )
        .catch((e) => setError(e.message));
  }, [id]);
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const dayToggle = (n) =>
    setForm((f) => ({
      ...f,
      schedule: {
        ...f.schedule,
        weekdays: f.schedule.weekdays.includes(n)
          ? f.schedule.weekdays.filter((x) => x !== n)
          : [...f.schedule.weekdays, n],
      },
    }));
  const monthToggle = (n) =>
    setForm((f) => ({
      ...f,
      schedule: {
        ...f.schedule,
        monthDays: f.schedule.monthDays.includes(n)
          ? f.schedule.monthDays.filter((x) => x !== n)
          : [...f.schedule.monthDays, n],
      },
    }));
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (id) await api.put(`/habits/${id}`, form);
      else await api.post("/habits", form);
      nav("/habits");
    } catch (x) {
      setError(x.message || "Unable to save habit");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="stack narrow">
      <PageTitle
        eyebrow="HABIT SETUP"
        title={id ? "Edit habit" : "Create a habit"}
        subtitle="Make the action clear, achievable and easy to repeat."
      />
      <form className="panel form-stack" onSubmit={submit}>
        <label>
          Habit name
          <input
            required
            maxLength="100"
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="e.g. Read 10 pages"
          />
        </label>
        <label>
          Description
          <textarea
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="What does this habit look like?"
          />
        </label>
        <div className="form-grid">
          <label>
            Category
            <select
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
            >
              {[
                "Health",
                "Fitness",
                "Learning",
                "Career",
                "Productivity",
                "Personal Growth",
                "Finance",
                "Mindfulness",
                "Personal",
              ].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Habit type
            <select
              value={form.habitType}
              onChange={(e) => set("habitType", e.target.value)}
            >
              <option value="good">Build a good habit</option>
              <option value="bad">Reduce a bad habit</option>
            </select>
          </label>
          <label>
            Frequency
            <select
              value={form.frequency}
              onChange={(e) => set("frequency", e.target.value)}
            >
              {["daily", "weekly", "monthly"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Priority
            <select
              value={form.priority}
              onChange={(e) => set("priority", e.target.value)}
            >
              {["low", "medium", "high"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Start date
            <input
              type="date"
              required
              value={form.startDate}
              onChange={(e) => set("startDate", e.target.value)}
            />
          </label>
          <label>
            Target count
            <input
              type="number"
              min="1"
              value={form.target.count}
              onChange={(e) =>
                set("target", { ...form.target, count: Number(e.target.value) })
              }
            />
          </label>
        </div>
        {form.frequency === "weekly" && (
          <div>
            <b className="field-title">Repeat on</b>
            <div className="day-picks">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d, i) => (
                <button
                  type="button"
                  key={d}
                  className={
                    form.schedule.weekdays.includes(i + 1)
                      ? "day active"
                      : "day"
                  }
                  onClick={() => dayToggle(i + 1)}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}
        {form.frequency === "monthly" && (
          <div>
            <b className="field-title">Days of month</b>
            <div className="month-picks">
              {Array.from({ length: 31 }, (_, i) => i + 1).map((n) => (
                <button
                  type="button"
                  key={n}
                  className={
                    form.schedule.monthDays.includes(n) ? "day active" : "day"
                  }
                  onClick={() => monthToggle(n)}
                >
                  {n}
                </button>
              ))}
            </div>
            <label className="inline-check">
              <input
                type="checkbox"
                checked={form.schedule.monthlyLastDay}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    schedule: {
                      ...f.schedule,
                      monthlyLastDay: e.target.checked,
                    },
                  }))
                }
              />{" "}
              Also repeat on the last day of each month
            </label>
          </div>
        )}
        <label className="inline-check">
          <input
            type="checkbox"
            checked={form.reminder.enabled}
            onChange={(e) =>
              set("reminder", { ...form.reminder, enabled: e.target.checked })
            }
          />{" "}
          Enable reminder
        </label>
        {form.reminder.enabled && (
          <label>
            Reminder time
            <input
              type="time"
              required
              value={form.reminder.time || ""}
              onChange={(e) =>
                set("reminder", { ...form.reminder, time: e.target.value })
              }
            />
          </label>
        )}
        <ErrorText>{error}</ErrorText>
        <div className="form-actions">
          <Button type="submit" loading={busy}>
            {id ? "Save changes" : "Create habit"}
          </Button>
          <button
            type="button"
            className="btn secondary"
            onClick={() => nav("/habits")}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
