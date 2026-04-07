import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Student from "./models/Student.js";
import Teacher from "./models/Teacher.js";
import Class from "./models/Class.js";

const run = async () => {
  try {
    await connectDB();
    console.log("Connected to DB.");

    // Define schedules
    const labSchedule = "Tue • 10:00 AM";
    const labScheduleDays = [2]; // Tuesday is 2
    const theorySchedule = "Mon, Wed • 11:30 AM";
    const theoryScheduleDays = [1, 3];

    // 1. Create or Find Teacher Raihan
    let userRaihan = await User.findOne({ email: "raihantanvir.cse@aust.edu" });
    if (!userRaihan) {
      userRaihan = await User.create({
        name: "Raihan Tanvir",
        email: "raihantanvir.cse@aust.edu",
        password: "password123",
        role: "teacher",
        department: "CSE"
      });
      console.log("Created User: Raihan Tanvir");
    }

    let teacherRaihan = await Teacher.findOne({ user: userRaihan._id });
    if (!teacherRaihan) {
      teacherRaihan = await Teacher.create({
        teacher_id: "TCH_RAIHAN",
        user: userRaihan._id,
        name: "Raihan Tanvir",
        department: "CSE"
      });
      console.log("Created Teacher: Raihan Tanvir");
    }

    // 2. Create or Find Teacher Faisal
    let userFaisal = await User.findOne({ email: "faisal.cse@aust.edu" });
    if (!userFaisal) {
      userFaisal = await User.create({
        name: "Md. Faisal",
        email: "faisal.cse@aust.edu",
        password: "password123",
        role: "teacher",
        department: "CSE"
      });
      console.log("Created User: Md. Faisal");
    }

    let teacherFaisal = await Teacher.findOne({ user: userFaisal._id });
    if (!teacherFaisal) {
      teacherFaisal = await Teacher.create({
        teacher_id: "TCH_FAISAL",
        user: userFaisal._id,
        name: "Md. Faisal",
        department: "CSE"
      });
      console.log("Created Teacher: Md. Faisal");
    }

    // 3. Find students for Lab (id 26 to 156)
    const allStudents = await Student.find({});
    console.log(`Found ${allStudents.length} total students.`);
    
    const labStudents = allStudents.filter(s => {
      if (!s.student_id) return false;
      const match = s.student_id.match(/(\d{3})$/);
      if (!match) return false;
      const num = parseInt(match[1], 10);
      return num >= 26 && num <= 156;
    });
    console.log(`Found ${labStudents.length} students for Lab.`);

    // 4. Create Softcom Lab for Raihan
    let labClass = await Class.findOne({ class_code: "CSE-4138" });
    if (!labClass) {
      labClass = await Class.create({
        class_name: "Softcom Lab",
        class_code: "CSE-4138",
        teacher: teacherRaihan._id,
        students: labStudents.map(s => s._id),
        schedule: labSchedule,
        scheduleDays: labScheduleDays,
        department: "CSE",
        semester: "Spring 2026"
      });
      console.log("Created Class: Softcom Lab (CSE-4138)");
    } else {
      labClass.students = labStudents.map(s => s._id);
      labClass.teacher = teacherRaihan._id;
      await labClass.save();
      console.log("Updated Class: Softcom Lab (CSE-4138)");
    }

    // 5. Create Softcom Theory for Faisal
    let theoryClass = await Class.findOne({ class_code: "CSE-4137" });
    if (!theoryClass) {
      theoryClass = await Class.create({
        class_name: "Softcom theory",
        class_code: "CSE-4137",
        teacher: teacherFaisal._id,
        students: allStudents.map(s => s._id),
        schedule: theorySchedule,
        scheduleDays: theoryScheduleDays,
        department: "CSE",
        semester: "Spring 2026"
      });
      console.log("Created Class: Softcom theory (CSE-4137)");
    } else {
      theoryClass.students = allStudents.map(s => s._id);
      theoryClass.teacher = teacherFaisal._id;
      await theoryClass.save();
      console.log("Updated Class: Softcom theory (CSE-4137)");
    }

    console.log("Operation completed successfully.");
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

run();
