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
    department: "CSE",
  },
  {
    name: "Prof. Sarah Connor",
    email: "connor@university.edu",
    teacher_id: "TCH002",
    department: "CSE",
  },
];

const STUDENTS_DATA = [
  { name: "Nabila Rahman Medha",       email: "nabila.cse.20220104001@aust.edu",      student_id: "20220104001", department: "CSE", batch: "2022" },
  { name: "Nadia Yeasmin",             email: "nadia.cse.20220104002@aust.edu",       student_id: "20220104002", department: "CSE", batch: "2022" },
  { name: "Atandrila Pushpa",          email: "atandrila.cse.20220104003@aust.edu",   student_id: "20220104003", department: "CSE", batch: "2022" },
  { name: "Mahia Rahman",              email: "mahia.cse.20220104004@aust.edu",       student_id: "20220104004", department: "CSE", batch: "2022" },
  { name: "Asif Avass Khuda",          email: "asif.cse.20220104005@aust.edu",        student_id: "20220104005", department: "CSE", batch: "2022" },
  { name: "A.S.M Tahsin Tajware",      email: "tahsin.cse.20220104006@aust.edu",      student_id: "20220104006", department: "CSE", batch: "2022" },
  { name: "Md Zannatun Nayeem Elman",  email: "zannatun.cse.20220104008@aust.edu",    student_id: "20220104008", department: "CSE", batch: "2022" },
  { name: "Md Tanjir Rahman",          email: "tanjir.cse.20220104009@aust.edu",      student_id: "20220104009", department: "CSE", batch: "2022" },
  { name: "Mantaka Nusaiba",           email: "mantaka.cse.20220104010@aust.edu",     student_id: "20220104010", department: "CSE", batch: "2022" },
  { name: "Arkanullah Saad",           email: "arkanullah.cse.20220104011@aust.edu",  student_id: "20220104011", department: "CSE", batch: "2022" },
  { name: "Sanjida Amin",              email: "sanjida.cse.20220104012@aust.edu",     student_id: "20220104012", department: "CSE", batch: "2022" },
  { name: "Syed Abir Hossain",         email: "abir.cse.20220104013@aust.edu",        student_id: "20220104013", department: "CSE", batch: "2022" },
  { name: "Abdullah Al Tamim",         email: "tamim.cse.20220104014@aust.edu",       student_id: "20220104014", department: "CSE", batch: "2022" },
  { name: "Md Nasidur Rahman Auloy",   email: "nasidur.cse.20220104015@aust.edu",     student_id: "20220104015", department: "CSE", batch: "2022" },
  { name: "Alim Bin Yeasin",           email: "alim.cse.20220104016@aust.edu",        student_id: "20220104016", department: "CSE", batch: "2022" },
  { name: "Pranto Biswas",             email: "pranto.cse.20220104018@aust.edu",      student_id: "20220104018", department: "CSE", batch: "2022" },
  { name: "Hridoy Nandi",              email: "hridoy.cse.20220104019@aust.edu",      student_id: "20220104019", department: "CSE", batch: "2022" },
  { name: "Khairun Nahar Shila",       email: "khairun.cse.20220104020@aust.edu",     student_id: "20220104020", department: "CSE", batch: "2022" },
  { name: "Ashik Mahmud",              email: "ashik.cse.20220104021@aust.edu",       student_id: "20220104021", department: "CSE", batch: "2022" },
  { name: "Ahnaf Hasin Labib",         email: "ahnaf.cse.20220104022@aust.edu",       student_id: "20220104022", department: "CSE", batch: "2022" },
  { name: "Khadiza Khanom",            email: "khadiza.cse.20220104023@aust.edu",     student_id: "20220104023", department: "CSE", batch: "2022" },
  { name: "Antik Dhar",                email: "antik.cse.20220104024@aust.edu",       student_id: "20220104024", department: "CSE", batch: "2022" },
  { name: "Sonod Sadman",              email: "sonod.cse.20220104025@aust.edu",       student_id: "20220104025", department: "CSE", batch: "2022" },
  { name: "Tasfia Jannat",             email: "tasfia.cse.20220104026@aust.edu",      student_id: "20220104026", department: "CSE", batch: "2022" },
  { name: "Khalid Hasan Ratin",        email: "khaled.cse.20220104027@aust.edu",      student_id: "20220104027", department: "CSE", batch: "2022" },
  { name: "Shuhrid Abrar",             email: "shuhrid.cse.20220104028@aust.edu",     student_id: "20220104028", department: "CSE", batch: "2022" },
  { name: "Farhan Labib",              email: "farhan.cse.20220104029@aust.edu",      student_id: "20220104029", department: "CSE", batch: "2022" },
  { name: "Zubaer Mahmud Shihab",      email: "zubaer.cse.20220104030@aust.edu",      student_id: "20220104030", department: "CSE", batch: "2022" },
  { name: "Farhan Islam Ifti",         email: "farhan.cse.20220104031@aust.edu",      student_id: "20220104031", department: "CSE", batch: "2022" },
  { name: "Eusha Ahmed Mahi",          email: "eusha.cse.20220104032@aust.edu",       student_id: "20220104032", department: "CSE", batch: "2022" },
  { name: "Md Tanvir Arif",            email: "tanvir.cse.20220104033@aust.edu",      student_id: "20220104033", department: "CSE", batch: "2022" },
  { name: "Adnan Shahriar Zihan",      email: "adnan.cse.20220104035@aust.edu",       student_id: "20220104035", department: "CSE", batch: "2022" },
  { name: "Adnan Shahriar Bhuiyan",    email: "adnan.cse.20220104036@aust.edu",       student_id: "20220104036", department: "CSE", batch: "2022" },
  { name: "Sharadindu Dutta",          email: "sharadindu.cse.20220104037@aust.edu",  student_id: "20220104037", department: "CSE", batch: "2022" },
  { name: "Kalvin Chakma",             email: "kalvin.cse.20220104038@aust.edu",      student_id: "20220104038", department: "CSE", batch: "2022" },
  { name: "Ahnaf Amer",                email: "ahnaf.cse.20220104040@aust.edu",       student_id: "20220104040", department: "CSE", batch: "2022" },
  { name: "Md. Asaduzzaman Nur Limon", email: "asaduzzaman.cse.20220104041@aust.edu", student_id: "20220104041", department: "CSE", batch: "2022" },
  { name: "Amirul Momin Utshaw",       email: "amirul.cse.20220104042@aust.edu",      student_id: "20220104042", department: "CSE", batch: "2022" },
  { name: "Mahadir Rahman",            email: "mahadir.cse.20220104046@aust.edu",     student_id: "20220104046", department: "CSE", batch: "2022" },
  { name: "Maisha Ahmed Meha",         email: "maisha.cse.20220104050@aust.edu",      student_id: "20220104050", department: "CSE", batch: "2022" },
  { name: "Lamisa Rahman Zimy",        email: "lamisa.cse.20220104051@aust.edu",      student_id: "20220104051", department: "CSE", batch: "2022" },
  { name: "Ramisa Tasneem",            email: "ramisa.cse.20220104156@aust.edu",      student_id: "20220104156", department: "CSE", batch: "2022" },
];

// All student IDs for easy enrollment
const ALL_STUDENT_IDS = STUDENTS_DATA.map((s) => s.student_id);

const CLASSES_DATA = [
  {
    class_name: "Data Structures & Algorithms",
    class_code: "CS301",
    teacher_id: "TCH001",
    schedule: "Sun, Tue • 2:00 PM",
    scheduleDays: [0, 2],
    department: "CSE",
    semester: "Spring 2026",
    student_ids: ALL_STUDENT_IDS, // All students enrolled
  },
  {
    class_name: "Machine Learning",
    class_code: "CS405",
    teacher_id: "TCH001",
    schedule: "Mon, Wed • 10:00 AM",
    scheduleDays: [1, 3],
    department: "CSE",
    semester: "Spring 2026",
    student_ids: ALL_STUDENT_IDS, // All students enrolled
  },
  {
    class_name: "Database Systems",
    class_code: "CS302",
    teacher_id: "TCH002",
    schedule: "Sat, Mon • 11:30 AM",
    scheduleDays: [5, 0],
    department: "CSE",
    semester: "Spring 2026",
    student_ids: ALL_STUDENT_IDS, // All students enrolled
  },
];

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
      const enrolledStudents = studentDocs.filter((s) =>
        c.student_ids.includes(s.student_id)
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

    // ── Summary ──────────────────────────────────────────────────────────
    console.log("\n══════════════════════════════════════════════════════");
    console.log("  🌱 SEED COMPLETE!");
    console.log("══════════════════════════════════════════════════════");
    console.log(`  Teachers:   ${TEACHERS_DATA.length}`);
    console.log(`  Students:   ${STUDENTS_DATA.length}`);
    console.log(`  Classes:    ${CLASSES_DATA.length}`);
    console.log("══════════════════════════════════════════════════════");
    console.log("\n📌 Login credentials (all accounts):");
    console.log(`   Password:  ${DEFAULT_PASSWORD}`);
    console.log(`\n   Student:   nabila.cse.20220104001@aust.edu`);
    console.log(`   Teacher:   turing@university.edu`);
    console.log("══════════════════════════════════════════════════════\n");

    process.exit(0);
  } catch (error) {
    console.error("❌ Seed failed:", error);
    process.exit(1);
  }
};

seed();
