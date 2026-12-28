import TaskItem from "./TaskItem";

export default function TaskList({ tasks, onToggle, onDelete, onUpdate, busyIds }) {
  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon" aria-hidden="true">✳</span>
        <h3>Nothing on this list</h3>
        <p>Add a task above or try another filter.</p>
      </div>
    );
  }

  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <TaskItem
          key={task._id}
          task={task}
          busy={busyIds.includes(task._id)}
          onToggle={onToggle}
          onDelete={onDelete}
          onUpdate={onUpdate}
        />
      ))}
    </ul>
  );
}