const express = require("express");
const taskController = require("../controllers/taskController");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router
  .route("/")
  .get(asyncHandler(taskController.listTasks))
  .post(asyncHandler(taskController.createTask));
router
  .route("/:id")
  .get(asyncHandler(taskController.getTask))
  .patch(asyncHandler(taskController.updateTask))
  .put(asyncHandler(taskController.updateTask))
  .delete(asyncHandler(taskController.deleteTask));

module.exports = router;