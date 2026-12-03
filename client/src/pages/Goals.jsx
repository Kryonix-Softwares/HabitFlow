import { useEffect, useState } from "react";
import { Plus, Target, Trash2 } from "lucide-react";
import api from "../api";
import { PageTitle, Empty } from "../components/UI";
export default function Goals() {
  const [goals, setGoals] = useState([]);
  const [title, setTitle] = useState("");
  const [targetDate, setTargetDate] = useState("");
  const [error, setError] = useState("");
  const load = () =>
    api
      .get("/goals")
      .then((r) => setGoals(r.data))
      .catch((e) => setError(e.message));
  useEffect(() => {
    load();
  }, []);
  const add = async (e) => {
    e.preventDefault();
    try {
      await api.post("/goals", { title, targetDate: targetDate || null });
      setTitle("");
      setTargetDate("");
      load();
    } catch (e) {
      setError(e.message);
    }
  };
  const remove = async (id) => {
    await api.delete(`/goals/${id}`);
    load();
  };
  return (
    <div className="stack">
      <PageTitle
        eyebrow="PERSONAL DIRECTION"
        title="Goals"
        subtitle="Connect the habits you repeat with the outcomes you care about."
      />
      <form className="panel inline-form" onSubmit={add}>
        <label>
          Goal title
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Become confident in JavaScript"
          />
        </label>
        <label>
          Target date
          <input
            type="date"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
          />
        </label>
        <button className="btn primary">
          <Plus size={16} /> Add goal
        </button>
      </form>
      {error && <p className="error-text">{error}</p>}
      <div className="goal-grid">
        {goals.map((g) => (
          <div className="panel goal-card" key={g._id}>
            <Target size={20} />
            <h3>{g.title}</h3>
            <p className="muted">
              {g.targetDate ? `Target: ${g.targetDate}` : "No target date"}
            </p>
            <span className="status">{g.status}</span>
            <button
              className="icon-btn danger-icon"
              onClick={() => remove(g._id)}
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
      {!goals.length && (
        <Empty
          title="No goals yet"
          body="Add a meaningful goal to give your habits direction."
        />
      )}
    </div>
  );
}
