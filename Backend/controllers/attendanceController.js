import Teacher from "../models/Teacher.js";
import Class from "../models/Class.js";
import AttendanceSession from "../models/AttendanceSession.js";
import sendImageToRecognitionAPI from "../services/faceRecognitionService.js";
import processAttendance from "../services/attendanceService.js";
import catchAsync from "../utils/catchAsync.js";
import apiResponse from "../utils/apiResponse.js";

// ── POST /api/attendance/upload ────────────────────────────────────────────
export const uploadAttendance = catchAsync(async (req, res) => {
  const { classId } = req.body;

  if (!classId) {
    return apiResponse(res, 400, "classId is required");
  }

  if (!req.file) {
    return apiResponse(res, 400, "Image file is required");
  }

  // Verify teacher
  const teacher = await Teacher.findOne({ user: req.user._id });
  if (!teacher) {
    return apiResponse(res, 404, "Teacher profile not found");
  }

  // Verify class belongs to teacher
  const cls = await Class.findOne({
    _id: classId,
    teacher: teacher._id,
  });

  if (!cls) {
    return apiResponse(res, 404, "Class not found or you are not the teacher");
  }

  if (cls.students.length === 0) {
    return apiResponse(res, 400, "No students enrolled in this class");
  }

  // 1. Create attendance session (status: processing)
  const session = await AttendanceSession.create({
    class: cls._id,
    teacher: teacher._id,
    image_uploaded: req.file.path,
    status: "processing",
  });

  try {
    // 2. Send image to Face Recognition API
    const recognitionResult = await sendImageToRecognitionAPI(req.file.path);

    // 3. Process attendance (mark present/absent)
    const result = await processAttendance(
      session._id,
      cls._id,
      recognitionResult.recognized_students,
      cls.students
    );

    apiResponse(res, 200, "Attendance processed successfully", {
      session_id: session._id,
      image: req.file.path,
      recognized_count: result.presentCount,
      absent_count: result.absentCount,
      total_students: result.totalStudents,
      recognized_students: recognitionResult.recognized_students,
    });
  } catch (error) {
    // Mark session as failed
    await AttendanceSession.findByIdAndUpdate(session._id, {
      status: "failed",
    });

    return apiResponse(
      res,
      503,
      `Attendance processing failed: ${error.message}`
    );
  }
});
