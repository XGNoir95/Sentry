import mongoose from "mongoose";

const attendanceSessionSchema = new mongoose.Schema(
  {
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Class",
      required: true,
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Teacher",
      required: true,
    },
    image_uploaded: {
      type: String, // file path in uploads/
      required: true,
    },
    recognized_students: [
      {
        student_id: { type: String },
        confidence: { type: Number },
      },
    ],
    status: {
      type: String,
      enum: ["processing", "completed", "failed"],
      default: "processing",
    },
  },
  {
    timestamps: true,
  }
);

const AttendanceSession = mongoose.model(
  "AttendanceSession",
  attendanceSessionSchema
);
export default AttendanceSession;
