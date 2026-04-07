import mongoose from "mongoose";

const classSchema = new mongoose.Schema(
  {
    class_name: {
      type: String,
      required: [true, "Class name is required"],
      trim: true,
    },
    class_code: {
      type: String,
      required: [true, "Class code is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      required: true,
    },
    students: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
      },
    ],
    schedule: {
      type: String,
      trim: true,
    },
    scheduleDays: {
      type: [Number], // 0=Sun, 1=Mon, ... 6=Sat  (JS getDay() convention)
      default: [],
    },
    department: {
      type: String,
      trim: true,
    },
    semester: {
      type: String,
      trim: true,
    },
    announcements: [
      {
        text: { type: String, required: true },
        date: { type: Date, default: Date.now },
      }
    ],
  },
  {
    timestamps: true,
  }
);

const Class = mongoose.model("Class", classSchema);
export default Class;
