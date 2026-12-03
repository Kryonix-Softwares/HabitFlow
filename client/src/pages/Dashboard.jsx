import { useEffect, useState } from "react";
import {
  Activity,
  CalendarCheck,
  Flame,
  Plus,
  Trophy,
  ArrowUpRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import api from "../api";
import { PageTitle } from "../components/UI";
export default function Dashboard() {
  const [data, setData] = useState(null);
  const [today, setToday] = useState(null);
  const [habits, setHabits] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([
      api.get("/reports/overview"),
      api.get("/habits/today"),
      api.get("/habits"),
    ])
      .then(([a, b, c]) => {
        setData(a.data);
        setToday(b.summary);
        setHabits(c.data.filter((h) => h.status === "active").slice(0, 5));
      })
      .catch((e) => setError(e.message));
  }, []);
  const cards = [
    ["Active habits", data?.activeHabits ?? "—", Activity],
    [
      "Completed today",
      today ? `${today.completed}/${today.total}` : "—",
      CalendarCheck,
    ],
    ["Pending today", today?.pending ?? "—", Flame],
    [
      "Completion today",
      today?.total
        ? `${Math.round((today.completed / today.total) * 100)}%`
        : "—",
      Trophy,
    ],
  ];
  return (
    <div className="stack">
      <PageTitle
        eyebrow="YOUR WORKSPACE"
        title="Good to see you 👋"
        subtitle="Small actions, repeated consistently, create remarkable results."
        action={
          <Link className="btn primary" to="/habits/new">
            <Plus size={16} /> New habit
          </Link>
        }
      />
      {error && <div className="notice error-text">{error}</div>}
      <div className="stats-grid">
        {cards.map(([label, value, Icon]) => (
          <div className="stat-card" key={label}>
            <span className="stat-icon">
              <Icon size={18} />
            </span>
            <small>{label}</small>
            <strong>{value}</strong>
            <span className="stat-sub">Your personal progress</span>
          </div>
        ))}
      </div>
      <div className="two-col">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Today's focus</h2>
              <p className="muted">Your scheduled check-ins</p>
            </div>
            <Link className="text-link" to="/today">
              Open checklist <ArrowUpRight size={14} />
            </Link>
          </div>
          <div className="focus-number">
            {today?.total
              ? Math.round((today.completed / today.total) * 100)
              : 0}
            %
          </div>
          <div className="progress">
            <span
              style={{
                width: `${today?.total ? (today.completed / today.total) * 100 : 0}%`,
              }}
            />
          </div>
          <p className="muted">
            {today?.completed || 0} completed · {today?.pending || 0} remaining
          </p>
          <Link className="btn secondary full" to="/today">
            Go to today's habits
          </Link>
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Your habits</h2>
              <p className="muted">A snapshot of your routines</p>
            </div>
            <Link className="text-link" to="/habits">
              View all
            </Link>
          </div>
          {habits.length ? (
            habits.map((h) => (
              <div className="simple-row" key={h._id}>
                <span className="habit-dot">
                  {h.title.slice(0, 1).toUpperCase()}
                </span>
                <span>
                  <b>{h.title}</b>
                  <small>
                    {h.category} · {h.frequency}
                  </small>
                </span>
              </div>
            ))
          ) : (
            <p className="muted">Create your first habit to see it here.</p>
          )}
        </section>
      </div>
      <div className="panel quote-panel">
        <b>Make it obvious. Make it easy. Make it satisfying.</b>
        <p className="muted">Focus on showing up. The results follow.</p>
      </div>
    </div>
  );
}
