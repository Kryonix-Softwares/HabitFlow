
import { useEffect, useState } from "react";
import {
  Activity,
  CalendarCheck,
  Flame,
  Plus,
  Trophy,
  ArrowUpRight,
  ListTodo,
  Clock,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
} from "lucide-react";
import { Link } from "react-router-dom";
import api from "../api";
import { PageTitle } from "../components/UI";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [today, setToday] = useState(null);
  const [habits, setHabits] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");
  const [taskError, setTaskError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      const results = await Promise.allSettled([
        api.get("/reports/overview"),
        api.get("/habits/today"),
        api.get("/habits"),
        api.get("/tasks?limit=100"),
      ]);

      const [overviewResult, todayResult, habitsResult, tasksResult] = results;

      if (overviewResult.status === "fulfilled") {
        setData(overviewResult.value.data);
      } else {
        setError("Unable to load habit overview.");
      }

      if (todayResult.status === "fulfilled") {
        setToday(todayResult.value.summary);
      } else {
        setError("Unable to load today's habit progress.");
      }

      if (habitsResult.status === "fulfilled") {
        setHabits(
          (habitsResult.value.data || [])
            .filter((h) => h.status === "active")
            .slice(0, 5)
        );
      }

      if (tasksResult.status === "fulfilled") {
        setTasks(tasksResult.value.data || []);
      } else {
        setTaskError("Tasks could not be loaded.");
      }
    };

    loadDashboard();
  }, []);

  const activeTasks = tasks.filter(
    (task) => !["completed", "cancelled"].includes(task.status)
  );

  const completedTasks = tasks.filter(
    (task) => task.status === "completed"
  );

  const now = new Date();

  const overdueTasks = activeTasks.filter(
    (task) => task.dueAt && new Date(task.dueAt) < now
  );

  const todayTasks = activeTasks.filter((task) => {
    if (!task.startAt && !task.dueAt) return false;

    const start = task.startAt ? new Date(task.startAt) : null;
    const due = task.dueAt ? new Date(task.dueAt) : null;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    return (
      (start && start <= todayEnd && (!due || due >= todayStart)) ||
      (due && due >= todayStart && due <= todayEnd)
    );
  });

  const upcomingTasks = activeTasks
    .filter((task) => {
      if (!task.dueAt) return false;
      return new Date(task.dueAt) > new Date(today.getDate ? now : now);
    })
    .sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt))
    .slice(0, 5);

  const habitCards = [
    ["Active habits", data?.activeHabits ?? "—", Activity],
    [
      "Completed today",
      today ? `${today.completed}/${today.total}` : "—",
      CalendarCheck,
    ],
    ["Pending habits", today?.pending ?? "—", Flame],
    [
      "Habit completion",
      today?.total
        ? `${Math.round((today.completed / today.total) * 100)}%`
        : "—",
      Trophy,
    ],
  ];

  const taskCards = [
    ["Pending tasks", activeTasks.length, ListTodo],
    ["Completed tasks", completedTasks.length, CheckCircle2],
    ["Overdue tasks", overdueTasks.length, AlertCircle],
  ];

  const formatDate = (date) => {
    if (!date) return "No deadline";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  const priorityColor = (priority) => {
    const colors = {
      urgent: "#DC2626",
      high: "#EA580C",
      medium: "#2563EB",
      low: "#64748B",
    };

    return colors[priority] || "#64748B";
  };

  return (
    <div className="stack">
      <PageTitle
        eyebrow="YOUR WORKSPACE"
        title="Good to see you 👋"
        subtitle="Build better habits and get your important tasks done."
        action={
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <Link className="btn secondary" to="/tasks">
              <ListTodo size={16} /> View tasks
            </Link>
            <Link className="btn primary" to="/habits/new">
              <Plus size={16} /> New habit
            </Link>
          </div>
        }
      />

      {error && <div className="notice error-text">{error}</div>}

      {/* HABIT OVERVIEW */}
      <section className="stack">
        <div className="panel-head">
          <div>
            <h2 style={{ color: "#7C3AED" }}>Habit Overview</h2>
            <p className="muted">Your daily consistency and routine progress</p>
          </div>
        </div>

        <div className="stats-grid">
          {habitCards.map(([label, value, Icon]) => (
            <div className="stat-card" key={label}>
              <span
                className="stat-icon"
                style={{ color: "#7C3AED", background: "#F3E8FF" }}
              >
                <Icon size={18} />
              </span>
              <small>{label}</small>
              <strong>{value}</strong>
              <span className="stat-sub">Your habit progress</span>
            </div>
          ))}
        </div>
      </section>

      {/* TASK OVERVIEW */}
      <section className="stack">
        <div className="panel-head">
          <div>
            <h2 style={{ color: "#2563EB" }}>Task Overview</h2>
            <p className="muted">Track deadlines and get things done</p>
          </div>

          <Link className="text-link" to="/tasks">
            Open task manager <ArrowUpRight size={14} />
          </Link>
        </div>

        {taskError && <div className="notice error-text">{taskError}</div>}

        <div className="stats-grid">
          {taskCards.map(([label, value, Icon]) => (
            <div className="stat-card" key={label}>
              <span
                className="stat-icon"
                style={{ color: "#2563EB", background: "#DBEAFE" }}
              >
                <Icon size={18} />
              </span>
              <small>{label}</small>
              <strong>{value}</strong>
              <span className="stat-sub">Your task progress</span>
            </div>
          ))}
        </div>
      </section>

      {/* HABITS AND TASKS */}
      <div className="two-col">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>Today's Habits</h2>
              <p className="muted">Your scheduled check-ins</p>
            </div>
            <Link className="text-link" to="/today">
              Open checklist <ArrowUpRight size={14} />
            </Link>
          </div>

          <div className="focus-number" style={{ color: "#7C3AED" }}>
            {today?.total
              ? Math.round((today.completed / today.total) * 100)
              : 0}
            %
          </div>

          <div className="progress">
            <span
              style={{
                width: `${
                  today?.total
                    ? (today.completed / today.total) * 100
                    : 0
                }%`,
                background: "#7C3AED",
              }}
            />
          </div>

          <p className="muted">
            {today?.completed || 0} completed · {today?.pending || 0} remaining
          </p>

          {habits.length ? (
            habits.map((h) => (
              <div className="simple-row" key={h._id}>
                <span
                  className="habit-dot"
                  style={{ background: "#F3E8FF", color: "#7C3AED" }}
                >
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

          <Link className="btn secondary full" to="/today">
            Go to today's habits
          </Link>
        </section>

        <section className="panel">
          <div className="panel-head">
            <div>
              <h2 style={{ color: "#2563EB" }}>Today's Tasks</h2>
              <p className="muted">Tasks scheduled for today</p>
            </div>
            <Link className="text-link" to="/tasks">
              View all <ArrowUpRight size={14} />
            </Link>
          </div>

          {todayTasks.length ? (
            todayTasks.slice(0, 5).map((task) => (
              <div className="simple-row" key={task._id}>
                <span
                  className="habit-dot"
                  style={{ background: "#DBEAFE", color: "#2563EB" }}
                >
                  <ListTodo size={17} />
                </span>

                <span style={{ minWidth: 0, flex: 1 }}>
                  <b>{task.title}</b>
                  <small>
                    {task.dueAt
                      ? `Due ${formatDate(task.dueAt)}`
                      : "Scheduled today"}
                  </small>
                </span>

                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: priorityColor(task.priority),
                    textTransform: "capitalize",
                  }}
                >
                  {task.priority || "Normal"}
                </span>
              </div>
            ))
          ) : (
            <div style={{ padding: "20px 0", textAlign: "center" }}>
              <CalendarDays
                size={30}
                color="#2563EB"
                style={{ marginBottom: 8 }}
              />
              <p className="muted">No tasks scheduled for today.</p>
            </div>
          )}

          <Link
            className="btn secondary full"
            to="/tasks"
            style={{ color: "#2563EB" }}
          >
            Open task manager
          </Link>
        </section>
      </div>

      {/* UPCOMING TASKS */}
      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Upcoming Tasks</h2>
            <p className="muted">Keep an eye on your next deadlines</p>
          </div>
          <Link className="text-link" to="/tasks">
            View calendar <ArrowUpRight size={14} />
          </Link>
        </div>

        {upcomingTasks.length ? (
          upcomingTasks.map((task) => (
            <div className="simple-row" key={task._id}>
              <span
                className="habit-dot"
                style={{ background: "#DBEAFE", color: "#2563EB" }}
              >
                <Clock size={17} />
              </span>

              <span style={{ flex: 1, minWidth: 0 }}>
                <b>{task.title}</b>
                <small>{task.category || "General"}</small>
              </span>

              <span style={{ fontSize: 12, fontWeight: 600 }}>
                {formatDate(task.dueAt)}
              </span>
            </div>
          ))
        ) : (
          <p className="muted">No upcoming deadlines.</p>
        )}
      </section>

      <div className="panel quote-panel">
        <b>Make it obvious. Make it easy. Make it satisfying.</b>
        <p className="muted">
          Build consistency with habits. Achieve results with tasks.
        </p>
      </div>
    </div>
  );
}
