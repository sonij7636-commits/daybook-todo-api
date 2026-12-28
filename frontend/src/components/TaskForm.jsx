import { useState } from "react";

export default function TaskForm({ onAdd, saving }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim()) return;
    const added = await onAdd({ title: title.trim(), description: description.trim() });
    if (added) {
      setTitle("");
      setDescription("");
    }
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <div className="form-fields">
        <input
          disabled={saving}
          aria-label="Task title"
          maxLength={120}
          placeholder="What needs to get done?"
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <input
          disabled={saving}
          aria-label="Task details (optional)"
          maxLength={1000}
          placeholder="Add a note (optional)"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
        />
      </div>
      <button className="add-button" type="submit" disabled={saving || !title.trim()}>
        <span aria-hidden="true">+</span> {saving ? "Adding..." : "Add task"}
      </button>
    </form>
  );
}