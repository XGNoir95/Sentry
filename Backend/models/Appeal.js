import mongoose from "mongoose";

const appealSchema = new mongoose.Schema(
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
    attendanceRecord: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "AttendanceRecord",
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    teacherNote: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// One appeal per attendance record
appealSchema.index({ attendanceRecord: 1 }, { unique: true });
// Quick lookup by student
appealSchema.index({ student: 1, status: 1 });
// Quick lookup by class (for teacher)
appealSchema.index({ class: 1, status: 1 });

const Appeal = mongoose.model("Appeal", appealSchema);
export default Appeal;
