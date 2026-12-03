import { useEffect, useState } from "react";
import { Check, Clock3, Flame, RefreshCw } from "lucide-react";
import api from "../api";
import { PageTitle } from "../components/UI";
export default function Today() {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    completed: 0,
    pending: 0,
  });
  const [date, setDate] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const load = () =>
    api
      .get("/habits/today")
      .then((r) => {
        setItems(r.data);
        setSummary(r.summary);
        setDate(r.date);
      })
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);
  const toggle = async (item) => {
    setBusy(item.habit._id);
    setError("");
    try {
      if (item.completed)
        await api.delete(`/habits/${item.habit._id}/complete`);
      else await api.post(`/habits/${item.habit._id}/complete`);
      await load();
    } catch (e) {
      setError(e.message || "Could not update check-in");
    } finally {
      setBusy("");
    }
  };
  const percent = summary.total
    ? Math.round((summary.completed / summary.total) * 100)
    : 0;
  return (
    <div className="stack">
      <PageTitle
        eyebrow="DAILY ROUTINE"
        title="Today's habits"
        subtitle={`${date || "Loading date…"} · One day at a time.`}
      />
      <div className="today-banner">
        <div>
          <small>DAILY CHECK-IN</small>
          <h2>Show up for yourself today.</h2>
          <p>
            Every completed habit is a vote for the person you want to become.
          </p>
        </div>
        <div className="today-percent">
          {percent}%<small>completed</small>
        </div>
      </div>
      <div className="section-heading">
        <div>
          <h2>
            Your checklist{" "}
            <span className="pill">
              {summary.completed}/{summary.total}
            </span>
          </h2>
          <p className="muted">
            No date picker. Check-ins are recorded for today by the server.
          </p>
        </div>
        <button className="icon-btn" onClick={load} aria-label="Refresh">
          <RefreshCw size={17} />
        </button>
      </div>
      {error && <div className="notice error-text">{error}</div>}
      <section className="list-panel">
        {items.map((item) => (
          <article className="check-row" key={item.habit._id}>
            <button
              disabled={busy === item.habit._id}
              onClick={() => toggle(item)}
              className={`check-box ${item.completed ? "done" : ""}`}
              aria-label={
                item.completed ? "Undo today check-in" : "Complete habit"
              }
            >
              {item.completed && <Check size={16} />}
            </button>
            <span className="habit-dot">
              {item.habit.title.slice(0, 1).toUpperCase()}
            </span>
            <div className="check-copy">
              <b>{item.habit.title}</b>
              <small>
                {item.habit.category} · {item.habit.frequency}
                {item.log?.completedAt
                  ? ` · ${new Date(item.log.completedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
                  : ""}
              </small>
            </div>
            <span className={`status ${item.completed ? "success" : ""}`}>
              {item.completed ? "Completed" : "Pending"}
            </span>
          </article>
        ))}
        {!items.length && (
          <div className="empty">
            <div>✦</div>
            <b>No habits scheduled today</b>
            <p>Create a habit or check your weekly/monthly schedule.</p>
          </div>
        )}
      </section>
      <div className="notice">
        <Flame size={17} />
        <span>
          <b>Same-day correction is enabled.</b> You can undo a check-in today.
          Previous-day records are locked automatically after your local day
          ends.
        </span>
      </div>
    </div>
  );
}
