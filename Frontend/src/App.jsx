import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Activity, ScanFace, PencilLine } from "lucide-react";

/* ── Layouts ── */
import DashboardLayout        from "./Layouts/DashboardLayout";
import TeacherDashboardLayout from "./Layouts/TeacherDashboardLayout";

/* ── Auth pages ── */
import LoginPage    from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";

/* ── Student pages ── */
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentCourses   from "./pages/student/StudentCourses";
import StudentSummary   from "./pages/student/StudentSummary";

/* ── Teacher pages ── */
import TeacherPage          from "./pages/teacher/TeacherPage";
import TeacherCourseDetails from "./pages/teacher/TeacherCourseDetails";

/* ── Shared course data (student) ─────────────────────────────────────── */
const COURSES = [
  {
    code: "CS301",
    name: "Data Structures & Algorithms",
    instructor: "Dr. Alan Turing",
    schedule: "Mon, Wed • 2:00 PM",
    attendance: 95,
    accent: "#4DB990",
    icon: Activity,
    attendanceColor: "#22c55e",
    chipBg: "bg-[#4DB990]/15",
    chipText: "text-[#108465]",
    scheduleDays: [0, 2],
    attendanceMap: {
      "2024-03-01": "present", "2024-03-04": "present", "2024-03-06": "absent",
      "2024-03-08": "present", "2024-03-11": "present", "2024-03-13": "present",
      "2024-03-15": "present", "2024-03-18": "present", "2024-03-20": "present",
      "2024-03-22": "present", "2024-03-25": "present", "2024-03-27": "present",
    },
  },
  {
    code: "MTH205",
    name: "Linear Algebra",
    instructor: "Prof. Sarah Connor",
    schedule: "Tue, Thu • 10:00 AM",
    attendance: 78,
    accent: "#71d6c1",
    icon: ScanFace,
    attendanceColor: "#ef4444",
    chipBg: "bg-[#B5EACB]/25",
    chipText: "text-[#0f766e]",
    scheduleDays: [1, 3],
    attendanceMap: {
      "2024-03-05": "present", "2024-03-07": "absent", "2024-03-12": "present",
      "2024-03-14": "absent",  "2024-03-19": "present", "2024-03-21": "present",
      "2024-03-26": "present", "2024-03-28": "present",
    },
  },
  {
    code: "ENG102",
    name: "Technical Writing",
    instructor: "Dr. Emily Chen",
    schedule: "Friday • 1:00 PM",
    attendance: 100,
    accent: "#108465",
    icon: PencilLine,
    attendanceColor: "#22c55e",
    chipBg: "bg-[#B5EACB]/20",
    chipText: "text-[#108465]",
    scheduleDays: [4],
    attendanceMap: {
      "2024-03-01": "present", "2024-03-08": "present", "2024-03-15": "present",
      "2024-03-22": "present", "2024-03-29": "present",
    },
  },
];

/* ── Student page shell ────────────────────────────────────────────────── */
const StudentPage = () => {
  const [view, setView] = useState("grid");
  return (
    <div
      className="mx-auto lg:mx-27 min-h-screen bg-[#F5F7FA] px-4 sm:px-6 lg:px-10"
      style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        html { scroll-behavior: smooth; }
      `}</style>
      <div className="mx-auto w-full max-w-[1640px] py-6 lg:py-8">

        <div id="dashboard" className="scroll-mt-32">
          <StudentDashboard />
        </div>

        <div id="courses" className="scroll-mt-32">
          <StudentCourses courses={COURSES} view={view} setView={setView} />
        </div>

        <div id="summary" className="scroll-mt-32 pt-6">
          <StudentSummary />
        </div>

      </div>
    </div>
  );
};

/* ── App ───────────────────────────────────────────────────────────────── */
function App() {
  return (
    <Router>
      <Routes>
        {/* Auth */}
        <Route path="/"         element={<LoginPage />}    />
        <Route path="/register" element={<RegisterPage />} />

        {/* Student */}
        <Route path="/student" element={<DashboardLayout />}>
          <Route index           element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<StudentPage />} />
        </Route>

        {/* Teacher */}
        <Route path="/teacher" element={<TeacherDashboardLayout />}>
          <Route index            element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<TeacherPage />} />
          <Route path="courses/:courseCode" element={<TeacherCourseDetails />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;