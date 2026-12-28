import { useEffect, useMemo, useState } from "react";
import { createTask, getTasks, isDemoMode, isTemporaryStorage, removeTask, updateTask } from "./api/taskApi";
import SearchBar from "./components/SearchBar";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import "./App.css";

const filters = [
  { label: "All tasks", value: "all" },
  { label: "In progress", value: "active" },
  { label: "Completed", value: "completed" },
];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyIds, setBusyIds] = useState([]);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [revision, setRevision] = useState(0);
  const reload = () => setRevision((value) => value + 1);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setLoading(true);
    setLoadError("");
    const timer = window.setTimeout(async () => {
      try {
        const results = await getTasks({ search, status: filter, signal });
        if (!signal.aborted) setTasks(results);
      } catch (err) {
        if (!signal.aborted) setLoadError(err.message);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    }, search ? 250 : 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [filter, search, revision]);

  const completedCount = useMemo(() => tasks.filter((task) => task.completed).length, [tasks]);

  async function handleAdd(task) {
    setSaving(true);
    setError("");
    try {
      await createTask(task);
      setSearch("");
      setFilter("all");
      reload();
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function changeTask(task, changes) {
    const id = task._id;
    setBusyIds((ids) => [...ids, id]);
    setError("");
    try {
      if (changes === null) await removeTask(id);
      else await updateTask(id, changes);
      reload();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusyIds((ids) => ids.filter((value) => value !== id));
    }
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Daybook home">
          <span className="brand-mark" aria-hidden="true">d.</span>
          <span>daybook</span>
        </a>
        <span className="topbar-note">
          {isDemoMode ? "Browser tasks" : "A little more focus, every day."}
        </span>
      </header>

      <section className="todo-panel" aria-labelledby="page-title">
        <div className="intro">
          <p className="eyebrow"><span /> YOUR PERSONAL SPACE</p>
          <h1 id="page-title">Make room for<br /><em>what matters.</em></h1>
          <p className="intro-copy">
            {isDemoMode
              ? "Tasks stay in this browser and don’t sync across devices."
              : "A clear mind starts with a clear list."}
          </p>
        </div>

        {isDemoMode && isTemporaryStorage() && (
          <p role="alert">Browser storage unavailable. Changes will be lost on refresh.</p>
        )}
        <TaskForm onAdd={handleAdd} saving={saving} />

        <div className="list-toolbar">
          <div className="filter-tabs" role="tablist" aria-label="Filter tasks">
            {filters.map((item) => (
              <button
                key={item.value}
                className={filter === item.value ? "filter-tab selected" : "filter-tab"}
                type="button"
                role="tab"
                aria-selected={filter === item.value}
                onClick={() => setFilter(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>
          <SearchBar value={search} onChange={setSearch} />
        </div>

        <div className="list-summary" aria-live="polite">
          <span>{filter === "all" ? "YOUR TASKS" : filters.find((item) => item.value === filter).label.toUpperCase()}</span>
          {!loading && !loadError && <span>{tasks.length} {tasks.length === 1 ? "TASK" : "TASKS"}{filter === "all" && completedCount ? ` · ${completedCount} DONE` : ""}</span>}
        </div>

        {error && (
          <div className="error-message" role="alert">
            <span>{error}</span>
            <button type="button" onClick={() => setError("")}>Dismiss</button>
          </div>
        )}
        {loadError ? (
          <div className="error-message" role="alert">
            <span>{loadError}</span>
            <button type="button" onClick={reload}>Try again</button>
          </div>
        ) : loading ? (
          <div className="loading-state" role="status"><span className="spinner" /> Loading tasks…</div>
        ) : (
          <TaskList
            tasks={tasks}
            onToggle={(task) => changeTask(task, { completed: !task.completed })}
            onDelete={(task) => changeTask(task, null)}
            onUpdate={changeTask}
            busyIds={busyIds}
          />
        )}

        <footer className="panel-footer">
          <span>One thing at a time.</span>
          <span>DAYBOOK <span aria-hidden="true">✳</span></span>
        </footer>
      </section>
    </main>
  );
}
