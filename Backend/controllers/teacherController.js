import Teacher from "../models/Teacher.js";
import Class from "../models/Class.js";
import Student from "../models/Student.js";
import AttendanceRecord from "../models/AttendanceRecord.js";
import AttendanceSession from "../models/AttendanceSession.js";
import Appeal from "../models/Appeal.js";
import catchAsync from "../utils/catchAsync.js";
import apiResponse from "../utils/apiResponse.js";
import { getIO } from "../utils/socket.js";

// Convert a Date to "YYYY-MM-DD" in local timezone (avoids UTC shift)
const localDateKey = (d) => {
  const dt = new Date(d);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
};

// ── GET /api/teacher/stats ────────────────────────────────────────────────
export const getStats = catchAsync(async (req, res) => {
  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) {
    return apiResponse(res, 404, "Teacher profile not found");
  }

  const classes = await Class.find({ teacher: teacher._id })
    .populate("students", "student_id name")
    .lean();

  let globalPresent = 0;
  let globalTotal = 0;
  let totalAtRisk = 0;

  const classStats = await Promise.all(
    classes.map(async (cls) => {
      const records = await AttendanceRecord.find({ class: cls._id }).lean();

      // Count sessions (unique dates)
      const sessionDates = new Set(
        records.map((r) => localDateKey(r.date))
      );
      const sessionsHeld = sessionDates.size;

      // Per-student stats
      const studentMap = {};
      for (const s of cls.students) {
        studentMap[s._id.toString()] = {
          student_id: s.student_id,
          name: s.name,
          present: 0,
          absent: 0,
        };
      }

      for (const r of records) {
        const sid = r.student.toString();
        if (studentMap[sid]) {
          if (r.status === "present") studentMap[sid].present++;
          else studentMap[sid].absent++;
        }
      }

      let classPresent = 0;
      let classTotal = 0;
      let classAtRisk = 0;

      const studentStats = Object.values(studentMap).map((s) => {
        const total = s.present + s.absent;
        const rate = total > 0 ? Math.round((s.present / total) * 100) : 100;
        classPresent += s.present;
        classTotal += total;
        if (total > 0 && rate < 75) classAtRisk++;
        return { ...s, total, rate };
      });

      globalPresent += classPresent;
      globalTotal += classTotal;
      totalAtRisk += classAtRisk;

      const classAttendancePct =
        classTotal > 0 ? Math.round((classPresent / classTotal) * 100) : 100;

      return {
        _id: cls._id,
        class_code: cls.class_code,
        class_name: cls.class_name,
        attendance: classAttendancePct,
        atRisk: classAtRisk,
        sessionsHeld,
        totalStudents: cls.students.length,
        studentStats,
      };
    })
  );

  const avgAttendance =
    globalTotal > 0 ? Math.round((globalPresent / globalTotal) * 100) : 0;

  apiResponse(res, 200, "Teacher stats retrieved", {
    avgAttendance,
    totalAtRisk,
    totalStudents: classes.reduce((s, c) => s + c.students.length, 0),
    activeCourses: classes.length,
    classStats,
  });
});

// ── GET /api/teacher/appeals ──────────────────────────────────────────────
export const getAppeals = catchAsync(async (req, res) => {
  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) {
    return apiResponse(res, 404, "Teacher profile not found");
  }

  const classes = await Class.find({ teacher: teacher._id }).lean();
  const classIds = classes.map((c) => c._id);

  const appeals = await Appeal.find({ class: { $in: classIds } })
    .populate("student", "student_id name")
    .populate("class", "class_name class_code")
    .populate("attendanceRecord", "date status")
    .sort({ createdAt: -1 })
    .lean();

  apiResponse(res, 200, "Appeals retrieved", { appeals });
});

// ── PATCH /api/teacher/appeals/:appealId ──────────────────────────────────
export const resolveAppeal = catchAsync(async (req, res) => {
  const { status, teacherNote } = req.body;

  if (!["approved", "rejected"].includes(status)) {
    return apiResponse(res, 400, "Status must be 'approved' or 'rejected'");
  }

  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) {
    return apiResponse(res, 404, "Teacher profile not found");
  }

  const appeal = await Appeal.findById(req.params.appealId);
  if (!appeal) {
    return apiResponse(res, 404, "Appeal not found");
  }

  // Verify teacher owns the class
  const cls = await Class.findOne({
    _id: appeal.class,
    teacher: teacher._id,
  });
  if (!cls) {
    return apiResponse(res, 403, "You are not the teacher of this class");
  }

  appeal.status = status;
  appeal.teacherNote = teacherNote || "";
  await appeal.save();

  // If approved, flip the attendance record to present
  if (status === "approved") {
    await AttendanceRecord.findByIdAndUpdate(appeal.attendanceRecord, {
      status: "present",
    });
  }

  // Notify all connected clients to refresh data
  getIO().emit("refresh-data");

  apiResponse(res, 200, `Appeal ${status}`, { appeal });
});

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

  // Notify all connected clients to refresh data
  getIO().emit("refresh-data");

  apiResponse(res, 201, "Class created successfully", { class: cls });
});

// ── DELETE /api/teacher/classes/:classId ──────────────────────────────────────────────
export const deleteClass = catchAsync(async (req, res) => {
  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) {
    return apiResponse(res, 404, "Teacher profile not found");
  }

  const cls = await Class.findOne({
    _id: req.params.classId,
    teacher: teacher._id,
  });

  if (!cls) {
    return apiResponse(res, 404, "Class not found or you are not authorized to delete it");
  }

  // Clean up associated records to avoid orphans
  await AttendanceRecord.deleteMany({ class: cls._id });
  await AttendanceSession.deleteMany({ class: cls._id });
  await Appeal.deleteMany({ class: cls._id });

  await Class.findByIdAndDelete(cls._id);

  // Notify all connected clients to refresh data
  getIO().emit("refresh-data");

  apiResponse(res, 200, "Class deleted successfully");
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
    const dateKey = localDateKey(r.date);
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

// ── DELETE /api/teacher/classes/:classId/students/:studentId ──────────────────
export const removeStudent = catchAsync(async (req, res) => {
  const { classId, studentId } = req.params;

  const cls = await Class.findById(classId);
  if (!cls) return apiResponse(res, 404, "Class not found");

  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) return apiResponse(res, 404, "Teacher profile not found");

  if (cls.teacher.toString() !== teacher._id.toString()) {
    return apiResponse(res, 403, "Not authorized");
  }

  cls.students = cls.students.filter((id) => id.toString() !== studentId.toString());
  await cls.save();

  // Clean orphans
  await AttendanceRecord.deleteMany({ class: classId, student: studentId });
  await Appeal.deleteMany({ class: classId, student: studentId });

  getIO().emit("refresh-data");
  apiResponse(res, 200, "Student removed from class");
});

// ── POST /api/teacher/classes/:classId/announcements ─────────────────────────
export const postAnnouncement = catchAsync(async (req, res) => {
  const { classId } = req.params;
  const { text } = req.body;

  if (!text) return apiResponse(res, 400, "Announcement text is required");

  const cls = await Class.findById(classId);
  if (!cls) return apiResponse(res, 404, "Class not found");

  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) return apiResponse(res, 404, "Teacher profile not found");

  if (cls.teacher.toString() !== teacher._id.toString()) {
    return apiResponse(res, 403, "Not authorized");
  }

  if (!cls.announcements) cls.announcements = [];
  cls.announcements.unshift({ text, date: new Date() });
  await cls.save();

  getIO().emit("refresh-data");
  apiResponse(res, 201, "Announcement posted successfully");
});

// ── DELETE /api/teacher/classes/:classId/announcements/:announcementId ───────
export const deleteAnnouncement = catchAsync(async (req, res) => {
  const { classId, announcementId } = req.params;

  const cls = await Class.findById(classId);
  if (!cls) return apiResponse(res, 404, "Class not found");

  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) return apiResponse(res, 404, "Teacher profile not found");

  if (cls.teacher.toString() !== teacher._id.toString()) {
    return apiResponse(res, 403, "Not authorized");
  }

  cls.announcements = cls.announcements.filter((a) => a._id.toString() !== announcementId.toString());
  await cls.save();

  getIO().emit("refresh-data");
  apiResponse(res, 200, "Announcement deleted successfully");
});
