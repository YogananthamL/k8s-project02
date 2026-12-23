import { useEffect, useMemo, useState } from "react";

const API_URL = "/api/tasks/";

async function request(path, options) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Request failed (${response.status})`);
  }
  return response.status === 204 ? null : response.json();
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    request(API_URL)
      .then(setTasks)
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, []);

  const completedCount = tasks.filter((task) => task.completed).length;
  const visibleTasks = useMemo(
    () =>
      tasks.filter((task) => {
        if (filter === "active") return !task.completed;
        if (filter === "completed") return task.completed;
        return true;
      }),
    [tasks, filter],
  );

  async function addTask(event) {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    setError("");
    try {
      const task = await request(API_URL, {
        method: "POST",
        body: JSON.stringify({ title: cleanTitle }),
      });
      setTasks((current) => [task, ...current]);
      setTitle("");
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  async function toggleTask(task) {
    setError("");
    try {
      const updatedTask = await request(`${API_URL}${task.id}/`, {
        method: "PATCH",
        body: JSON.stringify({ completed: !task.completed }),
      });
      setTasks((current) =>
        current.map((item) => (item.id === task.id ? updatedTask : item)),
      );
    } catch (saveError) {
      setError(saveError.message);
    }
  }

  async function deleteTask(task) {
    setError("");
    try {
      await request(`${API_URL}${task.id}/`, { method: "DELETE" });
      setTasks((current) => current.filter((item) => item.id !== task.id));
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Taskflow home">
          <span className="brand-mark">✓</span>
          taskflow
        </a>
        <span className="topbar-note">A little progress, every day.</span>
      </header>

      <section className="task-panel" aria-labelledby="page-title">
        <div className="intro">
          <p className="eyebrow">YOUR WORKSPACE</p>
          <h1 id="page-title">Make today count.</h1>
          <p className="subtitle">Keep your priorities clear and moving.</p>
        </div>

        <form className="add-form" onSubmit={addTask}>
          <label className="sr-only" htmlFor="task-title">
            Add a task
          </label>
          <input
            id="task-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What needs to get done?"
            maxLength={200}
          />
          <button type="submit" disabled={!title.trim()}>
            <span aria-hidden="true">＋</span> Add task
          </button>
        </form>

        {error && (
          <p className="error-message" role="alert">
            Could not complete that action: {error}
          </p>
        )}

        <div className="list-heading">
          <div>
            <h2>Your tasks</h2>
            <p>
              {completedCount} of {tasks.length} completed
            </p>
          </div>
          <div className="filters" aria-label="Filter tasks">
            {["all", "active", "completed"].map((item) => (
              <button
                className={filter === item ? "filter active" : "filter"}
                key={item}
                onClick={() => setFilter(item)}
                type="button"
              >
                {item[0].toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="task-list" aria-live="polite">
          {loading ? (
            <p className="empty-state">Loading your tasks…</p>
          ) : visibleTasks.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">
                ✦
              </span>
              <p>{tasks.length ? "Nothing in this view." : "A clear start."}</p>
              <span>
                {tasks.length
                  ? "Choose another filter to see your tasks."
                  : "Add a task above and get your momentum going."}
              </span>
            </div>
          ) : (
            visibleTasks.map((task) => (
              <article
                className={task.completed ? "task completed" : "task"}
                key={task.id}
              >
                <button
                  aria-label={
                    task.completed
                      ? `Mark ${task.title} as active`
                      : `Complete ${task.title}`
                  }
                  aria-pressed={task.completed}
                  className="checkbox"
                  onClick={() => toggleTask(task)}
                  type="button"
                >
                  {task.completed && <span aria-hidden="true">✓</span>}
                </button>
                <span className="task-title">{task.title}</span>
                <button
                  aria-label={`Delete ${task.title}`}
                  className="delete-button"
                  onClick={() => deleteTask(task)}
                  type="button"
                >
                  <span aria-hidden="true">×</span>
                </button>
              </article>
            ))
          )}
        </div>
        <footer className="panel-footer">
          <span className="status-dot" />
          Your tasks are saved automatically
          Test
        </footer>
      </section>
      <p className="page-footer">Small steps add up.</p>
    </main>
  );
}
