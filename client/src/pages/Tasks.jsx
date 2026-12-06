
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays, List, Clock3, Plus, ChevronLeft, ChevronRight,
  Search, Filter, Check, Pencil, Trash2, X, Bell, Repeat,
  LayoutGrid, AlertCircle, Calendar, Timer, Circle,
} from "lucide-react";
import api from "../api";
import "./Tasks.css";

const today = new Date();

const emptyTask = () => ({
  title: "",
  description: "",
  category: "Personal",
  priority: "medium",
  status: "pending",
  startAt: toLocalInput(new Date()),
  dueAt: "",
  timezone: "Asia/Kolkata",
  reminder: {
    enabled: true,
    offsetsMinutes: [15],
    channels: ["in_app", "push", "email"],
    sound: true,
  },
  recurrence: {
    enabled: false,
    frequency: "daily",
    interval: 1,
    daysOfWeek: [],
  },
  notes: "",
});

function toLocalInput(date) {
  const d = new Date(date);
  const offset = d.getTimezoneOffset();
  return new Date(d.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 16);
}

function dateKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function sameDay(a, b) {
  return dateKey(a) === dateKey(b);
}

function formatDate(date, options = { day: "numeric", month: "short" }) {
  if (!date) return "No date";
  return new Date(date).toLocaleDateString("en-IN", options);
}

function formatTime(date) {
  if (!date) return "";
  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function startOfWeek(date) {
  const d = new Date(date);
  d.setDate(d.getDate() - d.getDay());
  d.setHours(0, 0, 0, 0);
  return d;
}

function priorityLabel(priority) {
  return priority?.charAt(0).toUpperCase() + priority?.slice(1);
}

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [view, setView] = useState("month");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyTask());

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/tasks?limit=100");
      setTasks(response.data || []);
    } catch (err) {
      setError(err.message || "Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch =
        !search ||
        task.title?.toLowerCase().includes(search.toLowerCase()) ||
        task.description?.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || task.status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" || task.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, search, statusFilter, priorityFilter]);

  const openCreate = (date = selectedDate) => {
    const next = emptyTask();
    next.startAt = toLocalInput(date);
    setForm(next);
    setEditingTask(null);
    setShowModal(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setForm({
      ...emptyTask(),
      ...task,
      startAt: toLocalInput(task.startAt),
      dueAt: task.dueAt ? toLocalInput(task.dueAt) : "",
      reminder: {
        ...emptyTask().reminder,
        ...task.reminder,
      },
      recurrence: {
        ...emptyTask().recurrence,
        ...task.recurrence,
      },
    });
    setShowModal(true);
  };

  const updateForm = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const saveTask = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) return;

    if (form.dueAt && new Date(form.dueAt) < new Date(form.startAt)) {
      setError("Due date cannot be before the start date.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        ...form,
        title: form.title.trim(),
        startAt: new Date(form.startAt).toISOString(),
        dueAt: form.dueAt ? new Date(form.dueAt).toISOString() : null,
      };

      if (editingTask) {
        await api.patch(`/tasks/${editingTask._id}`, payload);
      } else {
        await api.post("/tasks", payload);
      }

      setShowModal(false);
      await fetchTasks();
    } catch (err) {
      setError(err.message || "Unable to save task.");
    } finally {
      setSaving(false);
    }
  };

  const completeTask = async (task) => {
    try {
      if (task.status === "completed") {
        await api.patch(`/tasks/${task._id}/reopen`);
      } else {
        await api.patch(`/tasks/${task._id}/complete`);
      }
      await fetchTasks();
    } catch (err) {
      setError(err.message || "Unable to update task.");
    }
  };

  const deleteTask = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;

    try {
      await api.delete(`/tasks/${task._id}`);
      await fetchTasks();
    } catch (err) {
      setError(err.message || "Unable to delete task.");
    }
  };

  const changeDate = (amount) => {
    const next = new Date(selectedDate);
    if (view === "month") next.setMonth(next.getMonth() + amount);
    else if (view === "week") next.setDate(next.getDate() + amount * 7);
    else next.setDate(next.getDate() + amount);
    setSelectedDate(next);
  };

  const monthDays = useMemo(() => {
    const first = new Date(
      selectedDate.getFullYear(),
      selectedDate.getMonth(),
      1
    );
    const start = startOfWeek(first);
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [selectedDate]);

  const weekDays = useMemo(() => {
    const start = startOfWeek(selectedDate);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  }, [selectedDate]);

  const selectedTasks = filteredTasks
    .filter((task) => sameDay(task.startAt, selectedDate) || (task.dueAt && sameDay(task.dueAt, selectedDate)))
    .sort((a, b) => new Date(a.startAt) - new Date(b.startAt));

  const titleDate =
    view === "month"
      ? selectedDate.toLocaleDateString("en-IN", {
          month: "long",
          year: "numeric",
        })
      : view === "week"
      ? `${formatDate(weekDays[0])} – ${formatDate(weekDays[6])}`
      : formatDate(selectedDate, {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        });

  const stats = {
    total: tasks.length,
    pending: tasks.filter((t) => t.status === "pending").length,
    completed: tasks.filter((t) => t.status === "completed").length,
    overdue: tasks.filter(
      (t) =>
        t.status !== "completed" &&
        t.dueAt &&
        new Date(t.dueAt) < new Date()
    ).length,
  };

  const tasksForDate = (date) =>
    filteredTasks.filter(
      (task) =>
        sameDay(task.startAt, date) ||
        (task.dueAt && sameDay(task.dueAt, date))
    );

  return (
    <div className="tasks-page">
      <div className="tasks-heading">
        <div>
          <span className="tasks-eyebrow">PLAN YOUR DAY</span>
          <h1>Tasks & Calendar</h1>
          <p>Organise your tasks, manage your time and stay on track.</p>
        </div>
        <button className="tasks-primary-btn" onClick={() => openCreate()}>
          <Plus size={18} /> Add task
        </button>
      </div>

      {error && (
        <div className="tasks-error">
          <AlertCircle size={17} />
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="tasks-stats">
        <div className="tasks-stat-card">
          <span>Total tasks</span>
          <strong>{stats.total}</strong>
          <LayoutGrid size={20} />
        </div>
        <div className="tasks-stat-card">
          <span>Pending</span>
          <strong>{stats.pending}</strong>
          <Clock3 size={20} />
        </div>
        <div className="tasks-stat-card">
          <span>Completed</span>
          <strong>{stats.completed}</strong>
          <Check size={20} />
        </div>
        <div className="tasks-stat-card">
          <span>Overdue</span>
          <strong>{stats.overdue}</strong>
          <AlertCircle size={20} />
        </div>
      </div>

      <div className="tasks-workspace">
        <section className="tasks-calendar-panel">
          <div className="tasks-toolbar">
            <div className="tasks-view-switch">
              <button
                className={view === "month" ? "active" : ""}
                onClick={() => setView("month")}
              >
                <CalendarDays size={16} /> Month
              </button>
              <button
                className={view === "week" ? "active" : ""}
                onClick={() => setView("week")}
              >
                Week
              </button>
              <button
                className={view === "day" ? "active" : ""}
                onClick={() => setView("day")}
              >
                Day
              </button>
              <button
                className={view === "timeline" ? "active" : ""}
                onClick={() => setView("timeline")}
              >
                <Clock3 size={16} /> Timeline
              </button>
            </div>
          </div>

          <div className="tasks-calendar-title">
            <div>
              <h2>{titleDate}</h2>
              <span>Choose a date to see your schedule</span>
            </div>
            <div className="tasks-date-actions">
              <button onClick={() => setSelectedDate(new Date())}>Today</button>
              <button onClick={() => changeDate(-1)} aria-label="Previous">
                <ChevronLeft size={19} />
              </button>
              <button onClick={() => changeDate(1)} aria-label="Next">
                <ChevronRight size={19} />
              </button>
            </div>
          </div>

          {view === "month" && (
            <div className="tasks-month-grid">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div className="tasks-weekday" key={day}>{day}</div>
              ))}
              {monthDays.map((date) => {
                const dayTasks = tasksForDate(date);
                const isCurrentMonth =
                  date.getMonth() === selectedDate.getMonth();
                return (
                  <button
                    key={dateKey(date)}
                    className={`tasks-day-cell ${!isCurrentMonth ? "muted" : ""} ${sameDay(date, selectedDate) ? "selected" : ""} ${sameDay(date, today) ? "today" : ""}`}
                    onClick={() => setSelectedDate(date)}
                  >
                    <span>{date.getDate()}</span>
                    <div className="tasks-day-dots">
                      {dayTasks.slice(0, 3).map((task) => (
                        <i
                          key={task._id}
                          className={`task-dot ${task.priority}`}
                          title={task.title}
                        />
                      ))}
                    </div>
                    {dayTasks.length > 0 && (
                      <small>{dayTasks.length} task{dayTasks.length > 1 ? "s" : ""}</small>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {view === "week" && (
            <div className="tasks-week-grid">
              {weekDays.map((date) => (
                <button
                  key={dateKey(date)}
                  className={`tasks-week-day ${sameDay(date, selectedDate) ? "selected" : ""}`}
                  onClick={() => setSelectedDate(date)}
                >
                  <span>{date.toLocaleDateString("en-IN", { weekday: "short" })}</span>
                  <strong>{date.getDate()}</strong>
                  <small>{tasksForDate(date).length} tasks</small>
                  <div className="tasks-week-items">
                    {tasksForDate(date).slice(0, 3).map((task) => (
                      <i key={task._id} className={`task-week-pill ${task.priority}`}>
                        {task.title}
                      </i>
                    ))}
                  </div>
                </button>
              ))}
            </div>
          )}

          {(view === "day" || view === "timeline") && (
            <div className="tasks-timeline">
              {selectedTasks.length === 0 ? (
                <div className="tasks-empty">
                  <Calendar size={32} />
                  <strong>No tasks scheduled</strong>
                  <span>Your day is clear. Add a task to get started.</span>
                  <button onClick={() => openCreate(selectedDate)}>
                    <Plus size={16} /> Add a task
                  </button>
                </div>
              ) : (
                selectedTasks.map((task) => (
                  <div className="tasks-timeline-row" key={task._id}>
                    <div className="tasks-timeline-time">
                      {formatTime(task.startAt)}
                    </div>
                    <div className={`tasks-timeline-card ${task.priority}`}>
                      <div>
                        <strong>{task.title}</strong>
                        <span>{task.category} · {priorityLabel(task.priority)}</span>
                        {task.dueAt && (
                          <small>Due {formatTime(task.dueAt)}</small>
                        )}
                      </div>
                      <button onClick={() => openEdit(task)} aria-label="Edit task">
                        <Pencil size={16} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </section>

        <aside className="tasks-side-panel">
          <div className="tasks-side-heading">
            <div>
              <span className="tasks-eyebrow">YOUR SCHEDULE</span>
              <h2>{formatDate(selectedDate, {
                weekday: "short",
                day: "numeric",
                month: "long",
              })}</h2>
            </div>
            <button onClick={() => openCreate(selectedDate)} aria-label="Add task">
              <Plus size={19} />
            </button>
          </div>

          <div className="tasks-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
            />
          </div>

          <div className="tasks-filters">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In progress</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
              <option value="all">All priorities</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div className="tasks-list-heading">
            <strong>Tasks</strong>
            <span>{selectedTasks.length} scheduled</span>
          </div>

          {loading ? (
            <div className="tasks-loading">Loading your tasks...</div>
          ) : selectedTasks.length === 0 ? (
            <div className="tasks-empty-small">
              <CalendarDays size={28} />
              <strong>Nothing planned yet</strong>
              <span>Add a task for this date to get started.</span>
              <button onClick={() => openCreate(selectedDate)}>Create task</button>
            </div>
          ) : (
            <div className="tasks-list">
              {selectedTasks.map((task) => (
                <article className={`tasks-item ${task.status}`} key={task._id}>
                  <button
                    className="tasks-check"
                    onClick={() => completeTask(task)}
                    title={task.status === "completed" ? "Reopen task" : "Complete task"}
                  >
                    {task.status === "completed" ? <Check size={15} /> : <Circle size={17} />}
                  </button>
                  <div className="tasks-item-content">
                    <strong>{task.title}</strong>
                    <span>{formatTime(task.startAt)}{task.dueAt ? ` – ${formatTime(task.dueAt)}` : ""}</span>
                    <div className="tasks-item-meta">
                      <i className={`priority-indicator ${task.priority}`} />
                      {priorityLabel(task.priority)}
                      {task.recurrence?.enabled && <Repeat size={13} />}
                      {task.reminder?.enabled && <Bell size={13} />}
                    </div>
                  </div>
                  <div className="tasks-item-actions">
                    <button onClick={() => openEdit(task)} title="Edit">
                      <Pencil size={15} />
                    </button>
                    <button onClick={() => deleteTask(task)} title="Delete">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </aside>
      </div>

      {showModal && (
        <div className="tasks-modal-backdrop" onMouseDown={(e) => {
          if (e.target === e.currentTarget) setShowModal(false);
        }}>
          <form className="tasks-modal" onSubmit={saveTask}>
            <div className="tasks-modal-header">
              <div>
                <span className="tasks-eyebrow">{editingTask ? "UPDATE TASK" : "NEW TASK"}</span>
                <h2>{editingTask ? "Edit task" : "Create a task"}</h2>
                <p>Add the details. You can change them anytime.</p>
              </div>
              <button type="button" onClick={() => setShowModal(false)}>
                <X size={20} />
              </button>
            </div>

            <label className="tasks-field">
              Task name *
              <input
                required
                maxLength={200}
                placeholder="e.g. Complete project report"
                value={form.title}
                onChange={(e) => updateForm("title", e.target.value)}
              />
            </label>

            <label className="tasks-field">
              Description
              <textarea
                rows="2"
                placeholder="Add a few details..."
                value={form.description}
                onChange={(e) => updateForm("description", e.target.value)}
              />
            </label>

            <div className="tasks-form-grid">
              <label className="tasks-field">
                Start date & time *
                <input
                  type="datetime-local"
                  required
                  value={form.startAt}
                  onChange={(e) => updateForm("startAt", e.target.value)}
                />
              </label>
              <label className="tasks-field">
                Due date & time
                <input
                  type="datetime-local"
                  min={form.startAt}
                  value={form.dueAt}
                  onChange={(e) => updateForm("dueAt", e.target.value)}
                />
              </label>
              <label className="tasks-field">
                Category
                <select value={form.category} onChange={(e) => updateForm("category", e.target.value)}>
                  <option>Personal</option>
                  <option>Work</option>
                  <option>Study</option>
                  <option>Health</option>
                  <option>Other</option>
                </select>
              </label>
              <label className="tasks-field">
                Priority
                <select value={form.priority} onChange={(e) => updateForm("priority", e.target.value)}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </label>
            </div>

            <div className="tasks-form-section">
              <div className="tasks-form-section-title">
                <Bell size={17} /> Reminder settings
              </div>
              <label className="tasks-toggle">
                <input
                  type="checkbox"
                  checked={form.reminder.enabled}
                  onChange={(e) => updateForm("reminder", {
                    ...form.reminder,
                    enabled: e.target.checked,
                  })}
                />
                <span>Remind me before this task</span>
              </label>

              {form.reminder.enabled && (
                <>
                  <label className="tasks-field">
                    Remind me
                    <select
                      value={form.reminder.offsetsMinutes[0] || 15}
                      onChange={(e) => updateForm("reminder", {
                        ...form.reminder,
                        offsetsMinutes: [Number(e.target.value)],
                      })}
                    >
                      <option value="5">5 minutes before</option>
                      <option value="10">10 minutes before</option>
                      <option value="15">15 minutes before</option>
                      <option value="30">30 minutes before</option>
                      <option value="60">1 hour before</option>
                      <option value="120">2 hours before</option>
                      <option value="1440">1 day before</option>
                    </select>
                  </label>

                  <div className="tasks-channel-options">
                    {[
                      ["in_app", "In-app"],
                      ["push", "Push"],
                      ["email", "Email"],
                    ].map(([value, label]) => (
                      <label key={value}>
                        <input
                          type="checkbox"
                          checked={form.reminder.channels.includes(value)}
                          onChange={(e) => {
                            const channels = e.target.checked
                              ? [...form.reminder.channels, value]
                              : form.reminder.channels.filter((v) => v !== value);
                            updateForm("reminder", { ...form.reminder, channels });
                          }}
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                  <label className="tasks-toggle">
                    <input
                      type="checkbox"
                      checked={form.reminder.sound}
                      onChange={(e) => updateForm("reminder", {
                        ...form.reminder,
                        sound: e.target.checked,
                      })}
                    />
                    <span>Enable sound when alert is delivered</span>
                  </label>
                </>
              )}
            </div>

            <div className="tasks-form-section">
              <div className="tasks-form-section-title">
                <Repeat size={17} /> Repeat task
              </div>
              <label className="tasks-toggle">
                <input
                  type="checkbox"
                  checked={form.recurrence.enabled}
                  onChange={(e) => updateForm("recurrence", {
                    ...form.recurrence,
                    enabled: e.target.checked,
                  })}
                />
                <span>Repeat this task</span>
              </label>

              {form.recurrence.enabled && (
                <div className="tasks-form-grid">
                  <label className="tasks-field">
                    Repeat
                    <select
                      value={form.recurrence.frequency}
                      onChange={(e) => updateForm("recurrence", {
                        ...form.recurrence,
                        frequency: e.target.value,
                      })}
                    >
                      <option value="daily">Daily</option>
                      <option value="weekly">Weekly</option>
                      <option value="monthly">Monthly</option>
                      <option value="yearly">Yearly</option>
                      <option value="custom">Custom</option>
                    </select>
                  </label>
                  <label className="tasks-field">
                    Every
                    <input
                      type="number"
                      min="1"
                      max="365"
                      value={form.recurrence.interval}
                      onChange={(e) => updateForm("recurrence", {
                        ...form.recurrence,
                        interval: Math.max(1, Number(e.target.value)),
                      })}
                    />
                  </label>
                </div>
              )}
            </div>

            <label className="tasks-field">
              Notes
              <textarea
                rows="2"
                placeholder="Anything else to remember?"
                value={form.notes}
                onChange={(e) => updateForm("notes", e.target.value)}
              />
            </label>

            <div className="tasks-modal-actions">
              <button type="button" className="tasks-cancel-btn" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="submit" className="tasks-primary-btn" disabled={saving}>
                {saving ? "Saving..." : editingTask ? "Save changes" : "Create task"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
