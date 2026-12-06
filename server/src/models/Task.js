
import mongoose from "mongoose";

const reminderSchema = new mongoose.Schema(
  {
    enabled: {
      type: Boolean,
      default: true,
    },
    offsetsMinutes: {
      type: [Number],
      default: [15],
      validate: {
        validator: (values) =>
          values.every((value) =>
            [5, 10, 15, 30, 60, 120, 1440].includes(value)
          ),
        message: "Invalid reminder interval",
      },
    },
    channels: {
      type: [String],
      enum: ["in_app", "push", "email"],
      default: ["in_app", "push", "email"],
    },
    sound: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const recurrenceSchema = new mongoose.Schema(
  {
    enabled: {
      type: Boolean,
      default: false,
    },
    frequency: {
      type: String,
      enum: ["none", "daily", "weekly", "monthly", "yearly", "custom"],
      default: "none",
    },
    interval: {
      type: Number,
      min: 1,
      default: 1,
    },
    daysOfWeek: {
      type: [Number],
      default: [],
      validate: {
        validator: (days) => days.every((day) => day >= 0 && day <= 6),
        message: "Days of week must be between 0 and 6",
      },
    },
    dayOfMonth: {
      type: Number,
      min: 1,
      max: 31,
    },
    endDate: {
      type: Date,
      default: null,
    },
    maxOccurrences: {
      type: Number,
      min: 1,
      default: null,
    },
  },
  { _id: false }
);

const subtaskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    completed: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

const taskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    category: {
      type: String,
      trim: true,
      default: "Personal",
      maxlength: 60,
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },

    status: {
      type: String,
      enum: ["pending", "in_progress", "completed", "cancelled"],
      default: "pending",
      index: true,
    },

    startAt: {
      type: Date,
      required: true,
      index: true,
    },

    dueAt: {
      type: Date,
      default: null,
      index: true,
    },

    timezone: {
      type: String,
      default: "Asia/Kolkata",
    },

    reminder: {
      type: reminderSchema,
      default: () => ({}),
    },

    recurrence: {
      type: recurrenceSchema,
      default: () => ({}),
    },

    subtasks: {
      type: [subtaskSchema],
      default: [],
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 5000,
      default: "",
    },

    completedAt: {
      type: Date,
      default: null,
    },

    // Used later for recurring task occurrence generation.
    parentTaskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      default: null,
    },

    occurrenceNumber: {
      type: Number,
      default: 1,
      min: 1,
    },
  },
  {
    timestamps: true,
  }
);

taskSchema.index({ userId: 1, startAt: 1 });
taskSchema.index({ userId: 1, dueAt: 1 });
taskSchema.index({ userId: 1, status: 1 });
taskSchema.index({ userId: 1, priority: 1 });

const Task = mongoose.model("Task", taskSchema);

export default Task;
