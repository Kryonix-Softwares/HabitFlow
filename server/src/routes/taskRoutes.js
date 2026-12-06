
import express from "express";

import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  completeTask,
  reopenTask,
  deleteTask,
} from "../controllers/taskController.js";

const router = express.Router();

router.route("/")
  .get(getTasks)
  .post(createTask);

router.route("/:id")
  .get(getTaskById)
  .patch(updateTask)
  .delete(deleteTask);

router.patch("/:id/complete", completeTask);
router.patch("/:id/reopen", reopenTask);

export default router;
