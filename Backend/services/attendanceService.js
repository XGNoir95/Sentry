import Student from "../models/Student.js";
import AttendanceRecord from "../models/AttendanceRecord.js";
import AttendanceSession from "../models/AttendanceSession.js";

/**
 * Process attendance results from face recognition API.
 *
 * 1. Mark recognized students as "present"
 * 2. Mark remaining class students as "absent"
 * 3. Update the session with recognized_students and status
 *
 * @param {string}   sessionId           AttendanceSession _id
 * @param {string}   classId             Class _id
 * @param {Array}    recognizedStudents  [{ student_id, confidence }]
 * @param {Array}    classStudentIds     Array of Student ObjectIds in the class
 * @returns {Object} { presentCount, absentCount, records }
 */
const processAttendance = async (
  sessionId,
  classId,
  recognizedStudents,
  classStudentIds
) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Map student_id strings → Student documents
  const recognizedIdStrings = recognizedStudents.map((r) => r.student_id);

  const matchedStudents = await Student.find({
    student_id: { $in: recognizedIdStrings },
    _id: { $in: classStudentIds },
  });

  const matchedObjectIds = new Set(matchedStudents.map((s) => s._id.toString()));

  // Build a confidence lookup
  const confidenceLookup = {};
  for (const r of recognizedStudents) {
    confidenceLookup[r.student_id] = r.confidence;
  }

  const studentIdToStudentDocMap = {};
  for (const s of matchedStudents) {
    studentIdToStudentDocMap[s._id.toString()] = s;
  }

  const records = [];

  // ── Present records ────────────────────────────────────────────────────
  for (const student of matchedStudents) {
    const record = await AttendanceRecord.findOneAndUpdate(
      { student: student._id, class: classId, date: today },
      {
        student: student._id,
        class: classId,
        session: sessionId,
        date: today,
        status: "present",
        confidence_score: confidenceLookup[student.student_id] || null,
      },
      { upsert: true, new: true }
    );
    records.push(record);
  }

  // ── Absent records ─────────────────────────────────────────────────────
  for (const studentObjId of classStudentIds) {
    if (matchedObjectIds.has(studentObjId.toString())) continue;

    const record = await AttendanceRecord.findOneAndUpdate(
      { student: studentObjId, class: classId, date: today },
      {
        student: studentObjId,
        class: classId,
        session: sessionId,
        date: today,
        status: "absent",
        confidence_score: null,
      },
      { upsert: true, new: true }
    );
    records.push(record);
  }

  // ── Update session ─────────────────────────────────────────────────────
  await AttendanceSession.findByIdAndUpdate(sessionId, {
    recognized_students: recognizedStudents,
    status: "completed",
  });

  const presentCount = matchedStudents.length;
  const absentCount = classStudentIds.length - presentCount;

  return { presentCount, absentCount, totalStudents: classStudentIds.length, records };
};

export default processAttendance;
