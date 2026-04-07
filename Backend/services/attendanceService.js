import Student from "../models/Student.js";
import AttendanceRecord from "../models/AttendanceRecord.js";
import AttendanceSession from "../models/AttendanceSession.js";

/**
 * Process attendance results from face recognition API.
 *
 * The API returns identities as "last digits" (e.g. "21", "4", "25").
 * We match these against the numeric suffix of each enrolled student's
 * student_id (e.g. "20220104021" → suffix 21).
 *
 * 1. Match recognized identities → enrolled students using suffix matching
 * 2. Mark matched students as "present"
 * 3. Mark remaining class students as "absent"
 * 4. Update the session with recognized_students and status
 *
 * @param {string}   sessionId           AttendanceSession _id
 * @param {string}   classId             Class _id
 * @param {Array}    recognizedStudents  [{ student_id, confidence }]  student_id = identity string
 * @param {Array}    classStudentIds     Array of Student ObjectIds in the class
 * @returns {Object} { presentCount, absentCount, totalStudents, records }
 */
const processAttendance = async (
  sessionId,
  classId,
  recognizedStudents,
  classStudentIds
) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Load all enrolled student documents
  const enrolledStudents = await Student.find({
    _id: { $in: classStudentIds },
  });

  // Build a lookup: numeric suffix → Student document
  // e.g. "20220104021" → suffix 21
  const suffixToStudent = {};
  for (const student of enrolledStudents) {
    // Extract the trailing 3 digits and parse as integer to strip leading zeros
    const match = student.student_id.match(/(\d{3})$/);
    if (match) {
      const suffixNum = parseInt(match[1], 10);
      suffixToStudent[suffixNum] = student;
    }
  }

  // Match each recognized identity to an enrolled student
  const matchedStudents = [];
  const confidenceLookup = {};

  for (const r of recognizedStudents) {
    const identityNum = parseInt(r.student_id, 10);
    if (isNaN(identityNum)) continue;

    const student = suffixToStudent[identityNum];
    if (student) {
      matchedStudents.push(student);
      confidenceLookup[student._id.toString()] = r.confidence;
    } else {
      console.warn(
        `⚠️  Identity "${r.student_id}" did not match any enrolled student`
      );
    }
  }

  const matchedObjectIds = new Set(
    matchedStudents.map((s) => s._id.toString())
  );

  console.log(
    `📋 Matched ${matchedStudents.length}/${recognizedStudents.length} recognized identities to enrolled students`
  );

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
        confidence_score:
          confidenceLookup[student._id.toString()] || null,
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

  return {
    presentCount,
    absentCount,
    totalStudents: classStudentIds.length,
    records,
  };
};

export default processAttendance;
