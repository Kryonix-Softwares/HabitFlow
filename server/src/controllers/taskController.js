
import mongoose from "mongoose";
import Task from "../models/Task.js";

const getUserId = (req) =>
  req.user?._id || req.user?.id || req.user?.userId;

const allowedFields = [
  "title",
  "description",
  "category",
  "priority",
  "status",
  "startAt",
  "dueAt",
  "timezone",
  "reminder",
  "recurrence",
  "subtasks",
  "notes",
];

const sendError = (res, error) => {
  if (error.name === "ValidationError") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid task ID or field value",
    });
  }

  console.error("Task API error:", error);

  return res.status(500).json({
    success: false,
    message: "Something went wrong while processing the task",
  });
};

const validateDates = (startAt, dueAt) => {
  const start = new Date(startAt);

  if (Number.isNaN(start.getTime())) {
    return "A valid start date and time are required";
  }

  if (dueAt !== undefined && dueAt !== null && dueAt !== "") {
    const due = new Date(dueAt);

    if (Number.isNaN(due.getTime())) {
      return "Invalid due date and time";
    }

    if (due < start) {
      return "Due date cannot be before the start date";
    }
  }

  return null;
};

// CREATE TASK
export const createTask = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    const { title, startAt, dueAt } = req.body;

    if (!title?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required",
      });
    }

    const dateError = validateDates(startAt, dueAt);

    if (dateError) {
      return res.status(400).json({
        success: false,
        message: dateError,
      });
    }

    const taskData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        taskData[field] = req.body[field];
      }
    });

    const task = await Task.create({
      ...taskData,
      userId,
    });

    return res.status(201).json({
      success: true,
      message: "Task created successfully",
      data: task,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

// GET ALL TASKS WITH FILTERS
export const getTasks = async (req, res) => {
  try {
    const userId = getUserId(req);

    const {
      status,
      priority,
      category,
      search,
      from,
      to,
      page = 1,
      limit = 100,
    } = req.query;

    const filter = { userId };

    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { title: { $regex: safeSearch, $options: "i" } },
        { description: { $regex: safeSearch, $options: "i" } },
      ];
    }

    if (from || to) {
      const fromDate = from ? new Date(from) : null;
      const toDate = to ? new Date(to) : null;

      if (
        (fromDate && Number.isNaN(fromDate.getTime())) ||
        (toDate && Number.isNaN(toDate.getTime()))
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid date filter",
        });
      }

      if (fromDate && toDate && fromDate > toDate) {
        return res.status(400).json({
          success: false,
          message: "'from' date cannot be after 'to' date",
        });
      }

      const startRange = {};
      const dueRange = {};

      if (fromDate) {
        startRange.$gte = fromDate;
        dueRange.$gte = fromDate;
      }

      if (toDate) {
        startRange.$lte = toDate;
        dueRange.$lte = toDate;
      }

      const dateConditions = [];

      // Task starts inside selected range.
      dateConditions.push({ startAt: startRange });

      // Task deadline falls inside selected range.
      dateConditions.push({ dueAt: dueRange });

      // Task spans across the entire selected range.
      if (fromDate && toDate) {
        dateConditions.push({
          startAt: { $lte: fromDate },
          dueAt: { $gte: toDate },
        });
      }

      filter.$and = [{ $or: dateConditions }];
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(limit) || 100));
    const skip = (pageNumber - 1) * pageSize;

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .sort({ startAt: 1, priority: -1 })
        .skip(skip)
        .limit(pageSize)
        .lean(),

      Task.countDocuments(filter),
    ]);

    return res.json({
      success: true,
      data: tasks,
      pagination: {
        total,
        page: pageNumber,
        limit: pageSize,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    return sendError(res, error);
  }
};

// GET SINGLE TASK
export const getTaskById = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: getUserId(req),
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.json({
      success: true,
      data: task,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

// UPDATE TASK
export const updateTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: getUserId(req),
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    const nextStartAt =
      req.body.startAt !== undefined ? req.body.startAt : task.startAt;

    const nextDueAt =
      req.body.dueAt !== undefined ? req.body.dueAt : task.dueAt;

    const dateError = validateDates(nextStartAt, nextDueAt);

    if (dateError) {
      return res.status(400).json({
        success: false,
        message: dateError,
      });
    }

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    });

    if (task.status === "completed" && !task.completedAt) {
      task.completedAt = new Date();
    } else if (task.status !== "completed") {
      task.completedAt = null;
    }

    await task.save();

    return res.json({
      success: true,
      message: "Task updated successfully",
      data: task,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

// COMPLETE TASK
export const completeTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: getUserId(req),
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    task.status = "completed";
    task.completedAt = new Date();

    await task.save();

    return res.json({
      success: true,
      message: "Task completed successfully",
      data: task,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

// REOPEN TASK
export const reopenTask = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: getUserId(req),
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    task.status = "pending";
    task.completedAt = null;

    await task.save();

    return res.json({
      success: true,
      message: "Task reopened successfully",
      data: task,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

// DELETE TASK
export const deleteTask = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID",
      });
    }

    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: getUserId(req),
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    return res.json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    return sendError(res, error);
  }
};
