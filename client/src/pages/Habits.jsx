import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search, Pause, Archive, Play } from "lucide-react";
import api from "../api";
import { PageTitle, Empty } from "../components/UI";
export default function Habits() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("active");
  const [error, setError] = useState("");
  const load = () =>
    api
      .get("/habits", { params: { status, search } })
      .then((r) => setItems(r.data))
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, [status]);
  const update = async (h, s) => {
    try {
      await api.patch(`/habits/${h._id}/status`, { status: s });
      load();
    } catch (e) {
      setError(e.message);
    }
  };
  return (
    <div className="stack">
      <PageTitle
        eyebrow="YOUR ROUTINES"
        title="My habits"
        subtitle="Create routines that support the person you're becoming."
        action={
          <Link className="btn primary" to="/habits/new">
            <Plus size={16} /> Add habit
          </Link>
        }
      />
      <div className="toolbar">
        <div className="searchbox">
          <Search size={16} />
          <input
            placeholder="Search habits…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && load()}
          />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="active">Active</option>
          <option value="paused">Paused</option>
          <option value="archived">Archived</option>
        </select>
        <button className="btn secondary" onClick={load}>
          Search
        </button>
      </div>
      {error && <p className="error-text">{error}</p>}
      <div className="habit-grid">
        {items.map((h) => (
          <article className="panel habit-card" key={h._id}>
            <div className="habit-card-top">
              <span className="habit-dot">
                {h.title.slice(0, 1).toUpperCase()}
              </span>
              <span
                className={`status ${h.status === "active" ? "success" : ""}`}
              >
                {h.status}
              </span>
            </div>
            <h3>{h.title}</h3>
            <p className="muted">{h.description || "No description added."}</p>
            <div className="habit-meta">
              <span>{h.category}</span>
              <span>{h.frequency}</span>
              <span>{h.priority} priority</span>
            </div>
            <div className="card-actions">
              <Link to={`/habits/${h._id}/edit`} className="btn secondary">
                Edit
              </Link>
              {h.status === "active" ? (
                <button
                  className="btn ghost"
                  onClick={() => update(h, "paused")}
                >
                  <Pause size={14} /> Pause
                </button>
              ) : h.status === "paused" ? (
                <button
                  className="btn ghost"
                  onClick={() => update(h, "active")}
                >
                  <Play size={14} /> Resume
                </button>
              ) : (
                <button
                  className="btn ghost"
                  onClick={() => update(h, "active")}
                >
                  <Play size={14} /> Reactivate
                </button>
              )}
              {h.status !== "archived" && (
                <button
                  className="icon-btn"
                  title="Archive"
                  onClick={() => update(h, "archived")}
                >
                  <Archive size={16} />
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
      {!items.length && (
        <Empty
          title="No habits found"
          body="Create your first habit and start building consistency."
        />
      )}
    </div>
  );
}
