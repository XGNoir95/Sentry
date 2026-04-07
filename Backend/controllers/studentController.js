import Student from "../models/Student.js";
import Class from "../models/Class.js";
import AttendanceRecord from "../models/AttendanceRecord.js";
import Appeal from "../models/Appeal.js";
import catchAsync from "../utils/catchAsync.js";
import apiResponse from "../utils/apiResponse.js";
import { getIO } from "../utils/socket.js";

// Convert a Date to "YYYY-MM-DD" in local timezone (avoids UTC shift)
const localDateKey = (d) => {
  const dt = new Date(d);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
};

// ── GET /api/student/dashboard ─────────────────────────────────────────────
export const getDashboard = catchAsync(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    return apiResponse(res, 404, "Student profile not found");
  }

  // Classes this student is enrolled in
  const classes = await Class.find({ students: student._id })
    .populate("teacher", "name")
    .lean();

  // Attendance records for this student
  const records = await AttendanceRecord.find({ student: student._id }).lean();
  const presentSessions = records.filter((r) => r.status === "present").length;
  const absentSessions = records.filter((r) => r.status === "absent").length;
  const totalSessions = presentSessions + absentSessions;
  const overallAttendance =
    totalSessions > 0 ? Math.round((presentSessions / totalSessions) * 100) : 0;

  apiResponse(res, 200, "Student dashboard data", {
    user: {
      name: req.user.name,
      role: req.user.role,
      student_id: student.student_id,
    },
    stats: {
      enrolledCourses: classes.length,
      overallAttendance,
      presentSessions,
      absentSessions,
    },
  });
});

// ── GET /api/student/courses ───────────────────────────────────────────────
export const getCourses = catchAsync(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    return apiResponse(res, 404, "Student profile not found");
  }

  const classes = await Class.find({ students: student._id })
    .populate("teacher", "name")
    .lean();

  // Build course data with attendanceMap (matches frontend shape)
  const courses = await Promise.all(
    classes.map(async (cls) => {
      const records = await AttendanceRecord.find({
        student: student._id,
        class: cls._id,
      })
        .sort({ date: 1 })
        .lean();

      // Build attendanceMap: { "YYYY-MM-DD": "present" | "absent" }
      const attendanceMap = {};
      const recordMap = {};
      for (const r of records) {
        const dateKey = localDateKey(r.date);
        attendanceMap[dateKey] = r.status;
        recordMap[dateKey] = r._id;
      }

      const presentCount = records.filter((r) => r.status === "present").length;
      const totalCount = records.length;
      const attendancePct =
        totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 100;

      return {
        _id: cls._id,
        code: cls.class_code,
        name: cls.class_name,
        instructor: cls.teacher?.name || "Unknown",
        schedule: cls.schedule || "",
        attendance: attendancePct,
        scheduleDays: cls.scheduleDays || [],
        attendanceMap,
        recordMap,
        department: cls.department,
        semester: cls.semester,
        announcements: cls.announcements || [],
      };
    })
  );

  apiResponse(res, 200, "Student courses retrieved", { courses });
});

// ── GET /api/student/attendance ────────────────────────────────────────────
export const getAttendance = catchAsync(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    return apiResponse(res, 404, "Student profile not found");
  }

  const records = await AttendanceRecord.find({ student: student._id })
    .populate("class", "class_name class_code")
    .sort({ date: -1 })
    .lean();

  apiResponse(res, 200, "Attendance history retrieved", { records });
});

// ── GET /api/student/attendance/:classId ───────────────────────────────────
export const getAttendanceByClass = catchAsync(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    return apiResponse(res, 404, "Student profile not found");
  }

  const records = await AttendanceRecord.find({
    student: student._id,
    class: req.params.classId,
  })
    .sort({ date: 1 })
    .lean();

  // Build attendanceMap
  const attendanceMap = {};
  for (const r of records) {
    const dateKey = localDateKey(r.date);
    attendanceMap[dateKey] = r.status;
  }

  const presentCount = records.filter((r) => r.status === "present").length;
  const absentCount = records.filter((r) => r.status === "absent").length;
  const totalCount = records.length;
  const attendancePct =
    totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 100;

  apiResponse(res, 200, "Class attendance retrieved", {
    attendanceMap,
    presentCount,
    absentCount,
    totalCount,
    attendancePct,
  });
});

// ── POST /api/student/join-class ───────────────────────────────────────────
export const joinClass = catchAsync(async (req, res) => {
  const { classCode } = req.body;

  if (!classCode) {
    return apiResponse(res, 400, "Class code is required");
  }

  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    return apiResponse(res, 404, "Student profile not found");
  }

  const cls = await Class.findOne({
    class_code: classCode.toUpperCase().trim(),
  });

  if (!cls) {
    return apiResponse(res, 404, "Class not found with that code");
  }

  // Check if already enrolled
  if (cls.students.includes(student._id)) {
    return apiResponse(res, 400, "You are already enrolled in this class");
  }

  cls.students.push(student._id);
  await cls.save();

  // Notify all connected clients
  getIO().emit("refresh-data");

  apiResponse(res, 200, "Successfully joined class", {
    class: {
      _id: cls._id,
      class_name: cls.class_name,
      class_code: cls.class_code,
    },
  });
});

// ── POST /api/student/leave-class ───────────────────────────────────────────
export const leaveClass = catchAsync(async (req, res) => {
  const { classId } = req.body;

  if (!classId) {
    return apiResponse(res, 400, "Class ID is required");
  }

  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    return apiResponse(res, 404, "Student profile not found");
  }

  const cls = await Class.findById(classId);

  if (!cls) {
    return apiResponse(res, 404, "Class not found");
  }

  // Remove student from class
  cls.students = cls.students.filter((id) => id.toString() !== student._id.toString());
  await cls.save();

  // Optional: delete associated attendance records and appeals for this class to prevent orphans
  await AttendanceRecord.deleteMany({ student: student._id, class: cls._id });
  await Appeal.deleteMany({ student: student._id, class: cls._id });

  // Notify all connected clients
  getIO().emit("refresh-data");

  apiResponse(res, 200, "Successfully left class");
});

// ── POST /api/student/appeal ──────────────────────────────────────────────
export const submitAppeal = catchAsync(async (req, res) => {
  const { attendanceRecordId, reason } = req.body;

  if (!attendanceRecordId || !reason?.trim()) {
    return apiResponse(res, 400, "Attendance record ID and reason are required");
  }

  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    return apiResponse(res, 404, "Student profile not found");
  }

  const record = await AttendanceRecord.findById(attendanceRecordId);
  if (!record) {
    return apiResponse(res, 404, "Attendance record not found");
  }

  // Verify the record belongs to this student
  if (record.student.toString() !== student._id.toString()) {
    return apiResponse(res, 403, "This attendance record does not belong to you");
  }

  // Only allow appeals for absent records
  if (record.status !== "absent") {
    return apiResponse(res, 400, "You can only appeal absent records");
  }

  // Check if already appealed
  const existingAppeal = await Appeal.findOne({ attendanceRecord: record._id });
  if (existingAppeal) {
    return apiResponse(res, 400, "You have already appealed this record");
  }

  const appeal = await Appeal.create({
    student: student._id,
    class: record.class,
    attendanceRecord: record._id,
    date: record.date,
    reason: reason.trim(),
  });

  // Notify all connected clients to refresh data
  getIO().emit("refresh-data");

  apiResponse(res, 201, "Appeal submitted successfully", { appeal });
});

// ── GET /api/student/appeals ──────────────────────────────────────────────
export const getAppeals = catchAsync(async (req, res) => {
  const student = await Student.findOne({ user: req.user._id });
  if (!student) {
    return apiResponse(res, 404, "Student profile not found");
  }

  const appeals = await Appeal.find({ student: student._id })
    .populate("class", "class_name class_code")
    .populate("attendanceRecord", "date status")
    .sort({ createdAt: -1 })
    .lean();

  apiResponse(res, 200, "Appeals retrieved", { appeals });
});

