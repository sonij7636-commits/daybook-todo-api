const mongoose = require("mongoose");
const Task = require("../models/task");

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function validateTaskInput(input, { partial = false } = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    const error = new Error("Request body must be an object");
    error.statusCode = 400;
    throw error;
  }

  const allowedFields = ["title", "description", "completed"];
  const fields = Object.keys(input);
  const unknownFields = fields.filter((field) => !allowedFields.includes(field));
  if (unknownFields.length > 0) {
    const error = new Error(`Unknown field: ${unknownFields.join(", ")}`);
    error.statusCode = 400;
    throw error;
  }

  if (!partial && !Object.prototype.hasOwnProperty.call(input, "title")) {
    const error = new Error("Title is required");
    error.statusCode = 400;
    throw error;
  }

  if (Object.prototype.hasOwnProperty.call(input, "title")) {
    if (typeof input.title !== "string" || input.title.trim().length === 0) {
      const error = new Error("Title must be a non-empty string");
      error.statusCode = 400;
      throw error;
    }
    if (input.title.trim().length > 120) {
      const error = new Error("Title must be 120 characters or fewer");
      error.statusCode = 400;
      throw error;
    }
  }

  if (Object.prototype.hasOwnProperty.call(input, "description")) {
    if (typeof input.description !== "string") {
      const error = new Error("Description must be a string");
      error.statusCode = 400;
      throw error;
    }
    if (input.description.trim().length > 1000) {
      const error = new Error("Description must be 1000 characters or fewer");
      error.statusCode = 400;
      throw error;
    }
  }

  if (
    Object.prototype.hasOwnProperty.call(input, "completed") &&
    typeof input.completed !== "boolean"
  ) {
    const error = new Error("Completed must be a boolean");
    error.statusCode = 400;
    throw error;
  }

  return input;
}

function validateId(id) {
  if (!mongoose.isValidObjectId(id)) {
    const error = new Error("Invalid task ID");
    error.statusCode = 400;
    throw error;
  }
}

async function listTasks({ search = "", status = "all" } = {}) {
  if (typeof search !== "string" || typeof status !== "string") {
    const error = new Error("Search and status must each be a single string");
    error.statusCode = 400;
    throw error;
  }
  if (!["all", "active", "completed"].includes(status)) {
    const error = new Error("Status must be all, active, or completed");
    error.statusCode = 400;
    throw error;
  }

  const filter = {};
  if (status === "active") filter.completed = false;
  if (status === "completed") filter.completed = true;
  if (search.trim()) {
    const pattern = new RegExp(escapeRegex(search.trim()), "i");
    filter.$or = [{ title: pattern }, { description: pattern }];
  }

  return Task.find(filter).sort({ createdAt: -1 });
}

async function getTask(id) {
  validateId(id);
  const task = await Task.findById(id);
  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }
  return task;
}

async function createTask(input) {
  return Task.create(validateTaskInput(input));
}

async function updateTask(id, input) {
  validateId(id);
  const changes = validateTaskInput(input, { partial: true });
  if (Object.keys(changes).length === 0) {
    const error = new Error("At least one task field must be provided");
    error.statusCode = 400;
    throw error;
  }

  const task = await Task.findByIdAndUpdate(id, changes, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }
  return task;
}

async function deleteTask(id) {
  validateId(id);
  const task = await Task.findByIdAndDelete(id);
  if (!task) {
    const error = new Error("Task not found");
    error.statusCode = 404;
    throw error;
  }
}

module.exports = { getTask, listTasks, createTask, updateTask, deleteTask };
