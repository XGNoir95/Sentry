import Teacher from "../models/Teacher.js";
import Class from "../models/Class.js";
import Student from "../models/Student.js";
import AttendanceRecord from "../models/AttendanceRecord.js";
import AttendanceSession from "../models/AttendanceSession.js";
import catchAsync from "../utils/catchAsync.js";
import apiResponse from "../utils/apiResponse.js";

// ── GET /api/teacher/classes ───────────────────────────────────────────────
export const getClasses = catchAsync(async (req, res) => {
  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) {
    return apiResponse(res, 404, "Teacher profile not found");
  }

  const classes = await Class.find({ teacher: teacher._id })
    .populate("students", "student_id name")
    .lean();

  apiResponse(res, 200, "Teacher classes retrieved", { classes });
});

// ── POST /api/teacher/classes ──────────────────────────────────────────────
export const createClass = catchAsync(async (req, res) => {
  const { class_name, class_code, schedule, scheduleDays, department, semester } =
    req.body;

  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) {
    return apiResponse(res, 404, "Teacher profile not found");
  }

  // Check for duplicate class code
  const existing = await Class.findOne({
    class_code: class_code.toUpperCase().trim(),
  });
  if (existing) {
    return apiResponse(res, 400, "A class with this code already exists");
  }

  const cls = await Class.create({
    class_name,
    class_code: class_code.toUpperCase().trim(),
    teacher: teacher._id,
    schedule,
    scheduleDays: scheduleDays || [],
    department,
    semester,
  });

  apiResponse(res, 201, "Class created successfully", { class: cls });
});

// ── POST /api/teacher/classes/:classId/students ────────────────────────────
export const addStudents = catchAsync(async (req, res) => {
  const { student_ids } = req.body; // Array of student_id strings

  if (!student_ids || !Array.isArray(student_ids) || student_ids.length === 0) {
    return apiResponse(res, 400, "student_ids array is required");
  }

  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) {
    return apiResponse(res, 404, "Teacher profile not found");
  }

  const cls = await Class.findOne({
    _id: req.params.classId,
    teacher: teacher._id,
  });

  if (!cls) {
    return apiResponse(res, 404, "Class not found or you are not the teacher");
  }

  // Find student documents by their student_id strings
  const students = await Student.find({ student_id: { $in: student_ids } });
  const foundIds = students.map((s) => s._id);

  // Add only new students
  const existingSet = new Set(cls.students.map((id) => id.toString()));
  const newStudents = foundIds.filter((id) => !existingSet.has(id.toString()));
  cls.students.push(...newStudents);
  await cls.save();

  apiResponse(res, 200, `${newStudents.length} student(s) added to class`, {
    addedCount: newStudents.length,
    totalStudents: cls.students.length,
  });
});

// ── GET /api/teacher/attendance/:classId ───────────────────────────────────
export const getAttendanceByClass = catchAsync(async (req, res) => {
  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) {
    return apiResponse(res, 404, "Teacher profile not found");
  }

  const cls = await Class.findOne({
    _id: req.params.classId,
    teacher: teacher._id,
  }).populate("students", "student_id name");

  if (!cls) {
    return apiResponse(res, 404, "Class not found");
  }

  const records = await AttendanceRecord.find({ class: cls._id })
    .populate("student", "student_id name")
    .sort({ date: -1 })
    .lean();

  // Group records by date
  const byDate = {};
  for (const r of records) {
    const dateKey = r.date.toISOString().split("T")[0];
    if (!byDate[dateKey]) byDate[dateKey] = [];
    byDate[dateKey].push({
      student_id: r.student?.student_id,
      student_name: r.student?.name,
      status: r.status,
      confidence: r.confidence_score,
    });
  }

  apiResponse(res, 200, "Class attendance records", {
    class_name: cls.class_name,
    class_code: cls.class_code,
    totalStudents: cls.students.length,
    attendanceByDate: byDate,
  });
});

// ── GET /api/teacher/session/:sessionId ────────────────────────────────────
export const getSessionDetail = catchAsync(async (req, res) => {
  const session = await AttendanceSession.findById(req.params.sessionId)
    .populate("class", "class_name class_code")
    .populate("teacher", "name")
    .lean();

  if (!session) {
    return apiResponse(res, 404, "Session not found");
  }

  const records = await AttendanceRecord.find({ session: session._id })
    .populate("student", "student_id name")
    .lean();

  apiResponse(res, 200, "Session detail retrieved", {
    session: {
      _id: session._id,
      class: session.class,
      teacher: session.teacher,
      image_uploaded: session.image_uploaded,
      recognized_students: session.recognized_students,
      status: session.status,
      createdAt: session.createdAt,
    },
    records: records.map((r) => ({
      student_id: r.student?.student_id,
      student_name: r.student?.name,
      status: r.status,
      confidence: r.confidence_score,
    })),
  });
});
