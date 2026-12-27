const taskService = require("../services/taskService");

async function listTasks(request, response) {
  const tasks = await taskService.listTasks({
    search: typeof request.query.search === "string" ? request.query.search : "",
    status: typeof request.query.status === "string" ? request.query.status : "all",
  });
  response.json({ tasks });
}

async function getTask(request, response) {
  const task = await taskService.getTask(request.params.id);
  response.json({ task });
}

async function createTask(request, response) {
  const task = await taskService.createTask(request.body);
  response.status(201).json({ task });
}

async function updateTask(request, response) {
  const task = await taskService.updateTask(request.params.id, request.body);
  response.json({ task });
}

async function deleteTask(request, response) {
  await taskService.deleteTask(request.params.id);
  response.status(204).end();
}

module.exports = { getTask, listTasks, createTask, updateTask, deleteTask };