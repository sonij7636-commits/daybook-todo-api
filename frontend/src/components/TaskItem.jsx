import { useState } from "react";

export default function TaskItem({ task, onToggle, onDelete, onUpdate, busy }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || "");

  async function handleSave(event) {
    event.preventDefault();
    const updated = await onUpdate(task, {
      title: title.trim(),
      description: description.trim(),
    });
    if (updated) setEditing(false);
  }

  if (editing) {
    return (
      <li className="task-row editing-row">
        <form className="edit-form" onSubmit={handleSave}>
          <input
            disabled={busy}
            aria-label="Edit task title"
            maxLength={120}
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
          <input
            disabled={busy}
            aria-label="Edit task details"
            maxLength={1000}
            placeholder="Add a note (optional)"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
          <div className="edit-actions">
            <button type="button" className="text-button" onClick={() => setEditing(false)}>Cancel</button>
            <button type="submit" className="text-button save-button" disabled={busy || !title.trim()}>Save</button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li className={`task-row${task.completed ? " is-complete" : ""}`}>
      <button
        className="check-button"
        type="button"
        aria-label={task.completed ? `Mark ${task.title} active` : `Complete ${task.title}`}
        aria-pressed={task.completed}
        disabled={busy}
        onClick={() => onToggle(task)}
      >
        {task.completed && <span aria-hidden="true">✓</span>}
      </button>
      <div className="task-copy">
        <p className="task-title">{task.title}</p>
        {task.description && <p className="task-description">{task.description}</p>}
      </div>
      <button
        className="edit-button"
        type="button"
        aria-label={`Edit ${task.title}`}
        disabled={busy}
        onClick={() => {
          setTitle(task.title);
          setDescription(task.description || "");
          setEditing(true);
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m14 5 5 5M4 20l4.3-1 10.4-10.4a2.1 2.1 0 0 0-3-3L5.3 16 4 20Z" />
        </svg>
      </button>
      <button
        className="delete-button"
        type="button"
        aria-label={`Delete ${task.title}`}
        disabled={busy}
        onClick={() => onDelete(task)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h16M9 7V4h6v3m3 0-.8 13H6.8L6 7m4 4v5m4-5v5" />
        </svg>
      </button>
    </li>
  );
}