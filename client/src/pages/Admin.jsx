import { useEffect, useState } from "react";
import {
  Users,
  Activity,
  CheckCircle2,
  UserPlus,
  Search,
  Eye,
  ArrowLeft,
  Save,
  RefreshCw,
  Mail,
  CalendarDays,
  Target,
  ClipboardList,
} from "lucide-react";
import api from "../api";
import { PageTitle } from "../components/UI";
const date = (v) => (v ? new Date(v).toLocaleDateString() : "—");
export default function Admin() {
  const [stats, setStats] = useState(null),
    [users, setUsers] = useState([]),
    [search, setSearch] = useState(""),
    [statusFilter, setStatusFilter] = useState(""),
    [error, setError] = useState(""),
    [selected, setSelected] = useState(null),
    [detail, setDetail] = useState(null),
    [saving, setSaving] = useState(false),
    [page, setPage] = useState(1),
    [pages, setPages] = useState(1);
  const load = () =>
    Promise.all([
      api.get("/admin/dashboard"),
      api.get("/admin/users", {
        params: { search, status: statusFilter, page, limit: 20 },
      }),
    ])
      .then(([a, b]) => {
        setStats(a.data);
        setUsers(b.data || []);
        setPages(b.pagination?.pages || 1);
      })
      .catch((e) => setError(e.message || "Unable to load admin data"));
  useEffect(() => {
    load();
  }, [page, statusFilter]);
  const openUser = async (u) => {
    setSelected(u);
    setDetail(null);
    try {
      const r = await api.get(`/admin/users/${u._id}`);
      setDetail(r.data);
    } catch (e) {
      setError(e.message);
    }
  };
  const update = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await api.put(`/admin/users/${detail.user._id}`, detail.user);
      setDetail({ ...detail, user: r.data });
      await load();
      setError("");
    } catch (e) {
      setError(e.message || "Could not save profile");
    } finally {
      setSaving(false);
    }
  };
  const setField = (key, value) =>
    setDetail((d) => ({ ...d, user: { ...d.user, [key]: value } }));
  return (
    <div className="stack admin-page">
      <PageTitle
        eyebrow="PLATFORM CONTROL"
        title="Admin dashboard"
        subtitle="Manage user accounts, review complete activity records and monitor platform health."
      />
      {stats && (
        <div className="stats-grid">
          {[
            ["Registered users", stats.users, Users],
            ["Active users", stats.activeUsers, UserPlus],
            ["Habits created", stats.habits, Activity],
            ["Completions", stats.completions, CheckCircle2],
          ].map(([l, v, I]) => (
            <div className="stat-card" key={l}>
              <span className="stat-icon">
                <I size={18} />
              </span>
              <small>{l}</small>
              <strong>{v ?? "—"}</strong>
            </div>
          ))}
        </div>
      )}
      {error && <p className="error-text">{error}</p>}
      {detail ? (
        <div className="stack">
          <div className="admin-detail-head">
            <button
              className="btn secondary"
              onClick={() => {
                setDetail(null);
                setSelected(null);
              }}
            >
              <ArrowLeft size={16} /> All users
            </button>
            <span className="muted">User record • {detail.user._id}</span>
          </div>
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Complete user profile</h2>
                <p className="muted">
                  Update account information and notification preferences.
                </p>
              </div>
              <span
                className={`status ${detail.user.status === "active" ? "success" : ""}`}
              >
                {detail.user.status}
              </span>
            </div>
            <form className="form-stack admin-profile-form" onSubmit={update}>
              <div className="form-grid">
                <label>
                  Full name
                  <input
                    value={detail.user.name || ""}
                    onChange={(e) => setField("name", e.target.value)}
                  />
                </label>
                <label>
                  Email address
                  <input
                    type="email"
                    value={detail.user.email || ""}
                    onChange={(e) => setField("email", e.target.value)}
                  />
                </label>
                <label>
                  Mobile number
                  <input
                    value={detail.user.phone || ""}
                    onChange={(e) => setField("phone", e.target.value)}
                  />
                </label>
                <label>
                  City
                  <input
                    value={detail.user.city || ""}
                    onChange={(e) => setField("city", e.target.value)}
                  />
                </label>
                <label>
                  Occupation
                  <input
                    value={detail.user.occupation || ""}
                    onChange={(e) => setField("occupation", e.target.value)}
                  />
                </label>
                <label>
                  Timezone
                  <input
                    value={detail.user.timezone || "Asia/Kolkata"}
                    onChange={(e) => setField("timezone", e.target.value)}
                  />
                </label>
                <label>
                  Account status
                  <select
                    value={detail.user.status}
                    onChange={(e) => setField("status", e.target.value)}
                  >
                    <option value="pending">Pending approval</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </label>
              </div>
              <div className="profile-facts">
                <span>
                  <Mail size={15} /> Email:{" "}
                  {detail.user.emailVerified ? "Verified" : "Not verified"}
                </span>
                <span>
                  <CalendarDays size={15} /> Joined:{" "}
                  {date(detail.user.createdAt)}
                </span>
                <span>Last updated: {date(detail.user.updatedAt)}</span>
              </div>
              <div className="preference-row">
                {[
                  ["email", "Email notifications"],
                  ["reminders", "Habit reminders"],
                  ["inApp", "In-app notifications"],
                ].map(([k, l]) => (
                  <label className="inline-check" key={k}>
                    <input
                      type="checkbox"
                      checked={!!detail.user.notificationPreferences?.[k]}
                      onChange={(e) =>
                        setField("notificationPreferences", {
                          ...detail.user.notificationPreferences,
                          [k]: e.target.checked,
                        })
                      }
                    />
                    {l}
                  </label>
                ))}
              </div>
              <button className="btn primary" disabled={saving}>
                <Save size={16} />
                {saving ? "Saving…" : "Save profile changes"}
              </button>
            </form>
          </section>
          <div className="stats-grid">
            {[
              ["Habits", detail.recordCounts.habits, Activity],
              ["Check-in records", detail.recordCounts.logs, ClipboardList],
              ["Completed", detail.recordCounts.completed, CheckCircle2],
              ["Goals", detail.recordCounts.goals, Target],
            ].map(([l, v, I]) => (
              <div className="stat-card" key={l}>
                <span className="stat-icon">
                  <I size={18} />
                </span>
                <small>{l}</small>
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>All habits</h2>
                <p className="muted">
                  Active, paused and archived habits belonging to this user.
                </p>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Habit</th>
                    <th>Category</th>
                    <th>Frequency</th>
                    <th>Status</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.habits.map((h) => (
                    <tr key={h._id}>
                      <td>{h.title}</td>
                      <td>{h.category}</td>
                      <td>{h.frequency}</td>
                      <td>{h.status}</td>
                      <td>{date(h.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!detail.habits.length && (
                <p className="empty">No habits created yet.</p>
              )}
            </div>
          </section>
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>Completion history</h2>
                <p className="muted">
                  Latest 500 check-in records. Historical records are view-only.
                </p>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Habit</th>
                    <th>Status</th>
                    <th>Completed at</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.logs.map((l) => (
                    <tr key={l._id}>
                      <td>{l.date}</td>
                      <td>{l.habitId?.title || "Habit removed"}</td>
                      <td>
                        <span
                          className={`status ${l.status === "completed" ? "success" : ""}`}
                        >
                          {l.status}
                        </span>
                      </td>
                      <td>
                        {l.completedAt
                          ? new Date(l.completedAt).toLocaleString()
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!detail.logs.length && (
                <p className="empty">No check-in records yet.</p>
              )}
            </div>
          </section>
          <section className="panel">
            <div className="panel-head">
              <div>
                <h2>User goals</h2>
                <p className="muted">All goals and their current status.</p>
              </div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Goal</th>
                    <th>Target date</th>
                    <th>Linked habits</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {detail.goals.map((g) => (
                    <tr key={g._id}>
                      <td>{g.title}</td>
                      <td>{g.targetDate || "—"}</td>
                      <td>
                        {g.linkedHabits?.map((h) => h.title).join(", ") || "—"}
                      </td>
                      <td>{g.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!detail.goals.length && (
                <p className="empty">No goals created yet.</p>
              )}
            </div>
          </section>
        </div>
      ) : (
        <section className="panel">
          <div className="panel-head admin-users-head">
            <div>
              <h2>User management</h2>
              <p className="muted">
                Search for a user and open their complete profile and activity
                records.
              </p>
            </div>
            <button className="btn secondary" onClick={load}>
              <RefreshCw size={15} /> Refresh
            </button>
          </div>
          <div className="toolbar admin-toolbar">
            <div className="searchbox">
              <Search size={16} />
              <input
                placeholder="Search by name or email"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (setPage(1), load())}
              />
              <button
                onClick={() => {
                  setPage(1);
                  load();
                }}
              >
                Search
              </button>
            </div>
            <select
              value={statusFilter}
              onChange={(e) => {
                setPage(1);
                setStatusFilter(e.target.value);
              }}
            >
              <option value="">All statuses</option>
              <option value="pending">Pending approval</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Joined</th>
                  <th>Status</th>
                  <th>Manage</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <b>{u.name}</b>
                    </td>
                    <td>{u.email}</td>
                    <td>{u.phone || "—"}</td>
                    <td>{date(u.createdAt)}</td>
                    <td>
                      <span
                        className={`status ${u.status === "active" ? "success" : ""}`}
                      >
                        {u.status}
                      </span>
                    </td>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          gap: "6px",
                          flexWrap: "wrap",
                        }}
                      >
                        {u.status === "pending" && (
                          <button
                            className="btn primary small-btn"
                            onClick={async () => {
                              try {
                                const r = await api.patch(
                                  `/admin/users/${u._id}/status`,
                                  { status: "active" },
                                );
                                await load();
                                if (r.activationEmailSent === false)
                                  setError(
                                    "Account activated, but activation email failed. Check SMTP settings.",
                                  );
                              } catch (e) {
                                setError(e.message || "Could not approve user");
                              }
                            }}
                          >
                            Approve
                          </button>
                        )}
                        <button
                          className="btn secondary small-btn"
                          onClick={() => openUser(u)}
                        >
                          <Eye size={14} /> View profile
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!users.length && <p className="empty">No users found.</p>}
          </div>
          <div className="pagination-row">
            <span className="muted">
              Page {page} of {pages}
            </span>
            <div>
              <button
                className="btn secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <button
                className="btn secondary"
                disabled={page >= pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
