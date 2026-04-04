import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";
import Class from "../models/Class.js";
import AttendanceRecord from "../models/AttendanceRecord.js";
import AttendanceSession from "../models/AttendanceSession.js";

// ═══════════════════════════════════════════════════════════════════════════
//  SENTRY — Database Seeder
//  Run:  npm run seed
// ═══════════════════════════════════════════════════════════════════════════

const DEFAULT_PASSWORD = "password123";

const TEACHERS_DATA = [
  {
    name: "Dr. Alan Turing",
    email: "turing@university.edu",
    teacher_id: "TCH001",
    department: "Computer Science",
  },
  {
    name: "Prof. Sarah Connor",
    email: "connor@university.edu",
    teacher_id: "TCH002",
    department: "Mathematics",
  },
  {
    name: "Dr. Emily Chen",
    email: "chen@university.edu",
    teacher_id: "TCH003",
    department: "English",
  },
];

const STUDENTS_DATA = [
  {
    name: "Jenny Wilson",
    email: "jenny@university.edu",
    student_id: "20220104031",
    department: "Computer Science",
    batch: "2022",
  },
  {
    name: "Alex Johnson",
    email: "alex@university.edu",
    student_id: "20220104032",
    department: "Computer Science",
    batch: "2022",
  },
  {
    name: "Maria Garcia",
    email: "maria@university.edu",
    student_id: "20220104033",
    department: "Computer Science",
    batch: "2022",
  },
  {
    name: "David Kim",
    email: "david@university.edu",
    student_id: "20220104034",
    department: "Mathematics",
    batch: "2022",
  },
  {
    name: "Sarah Ahmed",
    email: "sarah@university.edu",
    student_id: "20220104035",
    department: "Computer Science",
    batch: "2022",
  },
  {
    name: "James Taylor",
    email: "james@university.edu",
    student_id: "20220104036",
    department: "Mathematics",
    batch: "2022",
  },
  {
    name: "Emily Rodriguez",
    email: "emily@university.edu",
    student_id: "20220104037",
    department: "English",
    batch: "2022",
  },
  {
    name: "Michael Brown",
    email: "michael@university.edu",
    student_id: "20220104038",
    department: "Computer Science",
    batch: "2022",
  },
  {
    name: "Sophia Lee",
    email: "sophia@university.edu",
    student_id: "20220104039",
    department: "Mathematics",
    batch: "2022",
  },
  {
    name: "Daniel Martinez",
    email: "daniel@university.edu",
    student_id: "20220104040",
    department: "English",
    batch: "2022",
  },
];

const CLASSES_DATA = [
  {
    class_name: "Data Structures & Algorithms",
    class_code: "CS301",
    teacher_id: "TCH001",
    schedule: "Mon, Wed • 2:00 PM",
    scheduleDays: [0, 2], // Mon, Wed
    department: "Computer Science",
    semester: "Spring 2024",
  },
  {
    class_name: "Linear Algebra",
    class_code: "MTH205",
    teacher_id: "TCH002",
    schedule: "Tue, Thu • 10:00 AM",
    scheduleDays: [1, 3], // Tue, Thu
    department: "Mathematics",
    semester: "Spring 2024",
  },
  {
    class_name: "Technical Writing",
    class_code: "ENG102",
    teacher_id: "TCH003",
    schedule: "Friday • 1:00 PM",
    scheduleDays: [4], // Fri
    department: "English",
    semester: "Spring 2024",
  },
];

// Attendance data matching the frontend's hardcoded attendanceMap
const ATTENDANCE_DATA = {
  CS301: {
    "20220104031": {
      "2024-03-01": "present",
      "2024-03-04": "present",
      "2024-03-06": "absent",
      "2024-03-08": "present",
      "2024-03-11": "present",
      "2024-03-13": "present",
      "2024-03-15": "present",
      "2024-03-18": "present",
      "2024-03-20": "present",
      "2024-03-22": "present",
      "2024-03-25": "present",
      "2024-03-27": "present",
    },
    "20220104032": {
      "2024-03-01": "present",
      "2024-03-04": "absent",
      "2024-03-06": "present",
      "2024-03-08": "present",
      "2024-03-11": "absent",
      "2024-03-13": "present",
      "2024-03-15": "present",
      "2024-03-18": "present",
      "2024-03-20": "absent",
      "2024-03-22": "present",
      "2024-03-25": "present",
      "2024-03-27": "present",
    },
    "20220104033": {
      "2024-03-01": "present",
      "2024-03-04": "present",
      "2024-03-06": "present",
      "2024-03-08": "present",
      "2024-03-11": "present",
      "2024-03-13": "present",
      "2024-03-15": "present",
      "2024-03-18": "absent",
      "2024-03-20": "present",
      "2024-03-22": "present",
      "2024-03-25": "present",
      "2024-03-27": "present",
    },
    "20220104034": {
      "2024-03-01": "present",
      "2024-03-04": "present",
      "2024-03-06": "present",
      "2024-03-08": "absent",
      "2024-03-11": "present",
      "2024-03-13": "absent",
      "2024-03-15": "present",
      "2024-03-18": "present",
      "2024-03-20": "present",
      "2024-03-22": "absent",
      "2024-03-25": "present",
      "2024-03-27": "present",
    },
    "20220104035": {
      "2024-03-01": "present",
      "2024-03-04": "present",
      "2024-03-06": "present",
      "2024-03-08": "present",
      "2024-03-11": "present",
      "2024-03-13": "present",
      "2024-03-15": "absent",
      "2024-03-18": "present",
      "2024-03-20": "present",
      "2024-03-22": "present",
      "2024-03-25": "present",
      "2024-03-27": "present",
    },
  },
  MTH205: {
    "20220104031": {
      "2024-03-05": "present",
      "2024-03-07": "absent",
      "2024-03-12": "present",
      "2024-03-14": "absent",
      "2024-03-19": "present",
      "2024-03-21": "present",
      "2024-03-26": "present",
      "2024-03-28": "present",
    },
    "20220104034": {
      "2024-03-05": "present",
      "2024-03-07": "present",
      "2024-03-12": "present",
      "2024-03-14": "present",
      "2024-03-19": "absent",
      "2024-03-21": "present",
      "2024-03-26": "present",
      "2024-03-28": "present",
    },
    "20220104036": {
      "2024-03-05": "present",
      "2024-03-07": "present",
      "2024-03-12": "absent",
      "2024-03-14": "present",
      "2024-03-19": "present",
      "2024-03-21": "present",
      "2024-03-26": "absent",
      "2024-03-28": "present",
    },
    "20220104039": {
      "2024-03-05": "present",
      "2024-03-07": "present",
      "2024-03-12": "present",
      "2024-03-14": "present",
      "2024-03-19": "present",
      "2024-03-21": "absent",
      "2024-03-26": "present",
      "2024-03-28": "present",
    },
  },
  ENG102: {
    "20220104031": {
      "2024-03-01": "present",
      "2024-03-08": "present",
      "2024-03-15": "present",
      "2024-03-22": "present",
      "2024-03-29": "present",
    },
    "20220104037": {
      "2024-03-01": "present",
      "2024-03-08": "present",
      "2024-03-15": "absent",
      "2024-03-22": "present",
      "2024-03-29": "present",
    },
    "20220104040": {
      "2024-03-01": "present",
      "2024-03-08": "absent",
      "2024-03-15": "present",
      "2024-03-22": "present",
      "2024-03-29": "present",
    },
    "20220104038": {
      "2024-03-01": "present",
      "2024-03-08": "present",
      "2024-03-15": "present",
      "2024-03-22": "present",
      "2024-03-29": "present",
    },
  },
};

// ── Class → Student enrollment mapping ─────────────────────────────────────
const CLASS_STUDENTS = {
  CS301: [
    "20220104031",
    "20220104032",
    "20220104033",
    "20220104034",
    "20220104035",
    "20220104038",
  ],
  MTH205: [
    "20220104031",
    "20220104034",
    "20220104036",
    "20220104039",
  ],
  ENG102: [
    "20220104031",
    "20220104037",
    "20220104040",
    "20220104038",
  ],
};

// ═══════════════════════════════════════════════════════════════════════════
//  Seed function
// ═══════════════════════════════════════════════════════════════════════════
const seed = async () => {
  try {
    await connectDB();
    console.log("\n🌱 Starting database seed...\n");

    // ── Clear existing data ──────────────────────────────────────────────
    await Promise.all([
      User.deleteMany({}),
      Student.deleteMany({}),
      Teacher.deleteMany({}),
      Class.deleteMany({}),
      AttendanceRecord.deleteMany({}),
      AttendanceSession.deleteMany({}),
    ]);
    console.log("🗑️  Cleared existing data");

    // ── Create teachers ──────────────────────────────────────────────────
    const teacherDocs = [];
    for (const t of TEACHERS_DATA) {
      const user = await User.create({
        name: t.name,
        email: t.email,
        password: DEFAULT_PASSWORD,
        role: "teacher",
        department: t.department,
      });

      const teacher = await Teacher.create({
        teacher_id: t.teacher_id,
        user: user._id,
        name: t.name,
        department: t.department,
      });

      teacherDocs.push(teacher);
      console.log(`👩‍🏫 Teacher: ${t.name} (${t.email})`);
    }

    // ── Create students ──────────────────────────────────────────────────
    const studentDocs = [];
    for (const s of STUDENTS_DATA) {
      const user = await User.create({
        name: s.name,
        email: s.email,
        password: DEFAULT_PASSWORD,
        role: "student",
        student_id: s.student_id,
        department: s.department,
      });

      const student = await Student.create({
        student_id: s.student_id,
        user: user._id,
        name: s.name,
        department: s.department,
        batch: s.batch,
      });

      studentDocs.push(student);
      console.log(`🎓 Student: ${s.name} (${s.student_id})`);
    }

    // ── Create classes and enroll students ────────────────────────────────
    const classDocs = {};
    for (const c of CLASSES_DATA) {
      const teacher = teacherDocs.find((t) => t.teacher_id === c.teacher_id);
      const enrolledStudentIds = CLASS_STUDENTS[c.class_code] || [];
      const enrolledStudents = studentDocs.filter((s) =>
        enrolledStudentIds.includes(s.student_id)
      );

      const cls = await Class.create({
        class_name: c.class_name,
        class_code: c.class_code,
        teacher: teacher._id,
        students: enrolledStudents.map((s) => s._id),
        schedule: c.schedule,
        scheduleDays: c.scheduleDays,
        department: c.department,
        semester: c.semester,
      });

      classDocs[c.class_code] = cls;
      console.log(
        `📚 Class: ${c.class_name} (${c.class_code}) — ${enrolledStudents.length} students`
      );
    }

    // ── Create attendance records ────────────────────────────────────────
    let recordCount = 0;
    for (const [classCode, studentMap] of Object.entries(ATTENDANCE_DATA)) {
      const cls = classDocs[classCode];
      if (!cls) continue;

      for (const [studentId, dateMap] of Object.entries(studentMap)) {
        const student = studentDocs.find((s) => s.student_id === studentId);
        if (!student) continue;

        for (const [dateStr, status] of Object.entries(dateMap)) {
          await AttendanceRecord.create({
            student: student._id,
            class: cls._id,
            date: new Date(dateStr),
            status,
            confidence_score: status === "present" ? +(0.85 + Math.random() * 0.14).toFixed(2) : null,
          });
          recordCount++;
        }
      }
    }
    console.log(`✅ Created ${recordCount} attendance records`);

    // ── Summary ──────────────────────────────────────────────────────────
    console.log("\n══════════════════════════════════════════════════════");
    console.log("  🌱 SEED COMPLETE!");
    console.log("══════════════════════════════════════════════════════");
    console.log(`  Teachers:   ${TEACHERS_DATA.length}`);
    console.log(`  Students:   ${STUDENTS_DATA.length}`);
    console.log(`  Classes:    ${CLASSES_DATA.length}`);
    console.log(`  Records:    ${recordCount}`);
    console.log("══════════════════════════════════════════════════════");
    console.log("\n📌 Login credentials (all accounts):");
    console.log(`   Password:  ${DEFAULT_PASSWORD}`);
    console.log(`\n   Student:   jenny@university.edu`);
    console.log(`   Teacher:   turing@university.edu`);
    console.log("══════════════════════════════════════════════════════\n");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  }
};

seed();
