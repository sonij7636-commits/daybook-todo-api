const API_URL = (import.meta.env.VITE_API_URL?.trim() || (import.meta.env.DEV ? "http://localhost:5000/api" : "")).replace(
  /\/$/,
  "",
);
export const isDemoMode = !API_URL || new URLSearchParams(window.location.search).get("demo") === "1";
const DEMO_STORAGE_KEY = "daybook-demo-tasks";

let sessionTasks = null;
export function isTemporaryStorage() {
  return sessionTasks !== null;
}

function readDemoTasks() {
  if (sessionTasks !== null) return sessionTasks;
  let savedTasks;
  try {
    savedTasks = window.localStorage.getItem(DEMO_STORAGE_KEY);
  } catch {
    sessionTasks = [];
    return sessionTasks;
  }
  if (savedTasks !== null) {
    const tasks = JSON.parse(savedTasks);
    if (!Array.isArray(tasks)) {
      throw new Error("Demo task data is invalid. Clear this site's local storage and reload.");
    }
    return tasks;
  }

  const now = Date.now();
  const tasks = [
    {
      _id: "demo-plan-week",
      title: "Plan the week ahead",
      description: "Choose a few priorities and leave space for breaks.",
      completed: false,
      createdAt: new Date(now - 1000).toISOString(),
    },
    {
      _id: "demo-project-update",
      title: "Send the project update",
      description: "Share progress and next steps with the team.",
      completed: false,
      createdAt: new Date(now - 2000).toISOString(),
    },
    {
      _id: "demo-review-notes",
      title: "Review meeting notes",
      description: "Capture decisions and follow-up items.",
      completed: true,
      createdAt: new Date(now - 3000).toISOString(),
    },
    {
      _id: "demo-water-plants",
      title: "Water the plants",
      description: "",
      completed: false,
      createdAt: new Date(now - 4000).toISOString(),
    },
  ];
  saveDemoTasks(tasks);
  return tasks;
}

function saveDemoTasks(tasks) {
  if (sessionTasks === null) {
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(tasks));
      return;
    } catch {
      // Keep edits available until reload when storage is blocked or full.
    }
  }
  sessionTasks = tasks;
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error("Could not connect to the server. Check that the API is running.");
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.error || `Request failed (${response.status})`);
  }

  if (response.status === 204) return null;
  return response.json().catch(() => {
    throw new Error("Unexpected server response. Check the API URL.");
  });
}

export async function getTasks({ search = "", status = "all", signal } = {}) {
  if (isDemoMode) {
    const normalizedSearch = search.trim().toLowerCase();
    return readDemoTasks()
      .filter((task) => status === "all" || (status === "completed" ? task.completed : !task.completed))
      .filter((task) =>
        !normalizedSearch ||
        `${task.title} ${task.description}`.toLowerCase().includes(normalizedSearch),
      )
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  }
  const query = new URLSearchParams({ status });
  if (search.trim()) query.set("search", search.trim());
  const result = await request(`/tasks?${query.toString()}`, { signal });
  if (!Array.isArray(result?.tasks)) throw new Error("The server returned an invalid task list.");
  return result.tasks;
}

export async function createTask(task) {
  if (isDemoMode) {
    const createdTask = {
      ...task,
      _id: window.crypto?.randomUUID?.() ?? `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveDemoTasks([createdTask, ...readDemoTasks()]);
    return createdTask;
  }
  const result = await request("/tasks", {
    method: "POST",
    body: JSON.stringify(task),
  });
  return result.task;
}

export async function updateTask(id, changes) {
  if (isDemoMode) {
    const tasks = readDemoTasks();
    const index = tasks.findIndex((task) => task._id === id);
    if (index === -1) throw new Error("Task not found");
    const updatedTask = { ...tasks[index], ...changes, updatedAt: new Date().toISOString() };
    tasks[index] = updatedTask;
    saveDemoTasks(tasks);
    return updatedTask;
  }
  const result = await request(`/tasks/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
  return result.task;
}

export async function removeTask(id) {
  if (isDemoMode) {
    const tasks = readDemoTasks();
    if (!tasks.some((task) => task._id === id)) throw new Error("Task not found");
    saveDemoTasks(tasks.filter((task) => task._id !== id));
    return;
  }
  await request(`/tasks/${encodeURIComponent(id)}`, { method: "DELETE" });
}