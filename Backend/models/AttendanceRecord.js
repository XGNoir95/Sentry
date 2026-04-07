import mongoose from "mongoose";

const attendanceRecordSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      required: true,
    },
    session: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AttendanceSession",
      default: null,
    },
    date: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["present", "absent"],
      required: true,
    },
    confidence_score: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index — one record per student per class per date
attendanceRecordSchema.index(
  { student: 1, class: 1, date: 1 },
  { unique: true }
);

const AttendanceRecord = mongoose.model(
  "AttendanceRecord",
  attendanceRecordSchema
);
export default AttendanceRecord;
