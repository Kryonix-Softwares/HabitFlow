import { useEffect, useState } from "react";
import api from "../api";
import { PageTitle } from "../components/UI";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
export default function Reports() {
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api
      .get("/reports/range")
      .then((r) => setReport(r.data))
      .catch((e) => setError(e.message));
  }, []);
  return (
    <div className="stack">
      <PageTitle
        eyebrow="YOUR PROGRESS"
        title="Reports & insights"
        subtitle="Understand your consistency and spot patterns over time."
      />
      <div className="stats-grid">
        <div className="stat-card">
          <small>Completion rate</small>
          <strong>{report ? `${report.completionRate}%` : "—"}</strong>
        </div>
        <div className="stat-card">
          <small>Scheduled check-ins</small>
          <strong>{report?.scheduledTotal ?? "—"}</strong>
        </div>
        <div className="stat-card">
          <small>Completed check-ins</small>
          <strong>{report?.completedTotal ?? "—"}</strong>
        </div>
        <div className="stat-card">
          <small>Reporting period</small>
          <strong className="date-value">
            {report ? `${report.start} – ${report.end}` : "—"}
          </strong>
        </div>
      </div>
      {error && <p className="error-text">{error}</p>}
      <section className="panel">
        <h2>Daily consistency</h2>
        <p className="muted">
          Completed scheduled habits per day · last 30 days
        </p>
        <div className="chart-area">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={report?.daily || []}>
              <CartesianGrid vertical={false} stroke="#edf0f5" />
              <XAxis
                dataKey="date"
                tickFormatter={(v) => v.slice(5)}
                tick={{ fontSize: 10 }}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="completed" fill="#7564e8" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="panel">
        <h2>Habit-wise performance</h2>
        {report?.perHabit?.length ? (
          report.perHabit.map((h) => (
            <div className="report-row" key={h.habitId}>
              <div>
                <b>{h.title}</b>
                <small>
                  {h.category} · {h.completed}/{h.scheduled} completed
                </small>
              </div>
              <strong>{h.rate}%</strong>
              <div className="progress">
                <span style={{ width: `${h.rate}%` }} />
              </div>
            </div>
          ))
        ) : (
          <p className="muted">
            Your habit performance will appear here once you have scheduled
            habits.
          </p>
        )}
      </section>
    </div>
  );
}
