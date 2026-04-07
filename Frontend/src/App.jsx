import React, { useState, useEffect, useCallback } from "react";
import { socket, connectSocket, disconnectSocket } from "./services/socket";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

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

/* ── Auth & Protection ── */
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import { studentAPI } from "./services/api";

/* ── Student page shell ────────────────────────────────────────────────── */
const StudentPage = () => {
  const { user } = useAuth();
  const [view, setView] = useState("grid");
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const triggerRefresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    connectSocket(user);

    socket.on("refresh-data", () => {
      console.log("Real-time event: refreshing data");
      triggerRefresh();
    });

    return () => {
      socket.off("refresh-data");
      disconnectSocket();
    };
  }, [user, triggerRefresh]);

  const fetchCourses = useCallback(async () => {
    try {
      const res = await studentAPI.getCourses();
      setCourses(res.data.data.courses || []);
    } catch (err) {
      console.error("Failed to fetch courses:", err);
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses, refreshKey]);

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
          <StudentDashboard refreshKey={refreshKey} onDataChange={triggerRefresh} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        </div>

        <div id="courses" className="scroll-mt-32">
          {loadingCourses ? (
            <div className="flex items-center justify-center py-16">
              <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#e5e7eb] border-t-[#4DB990]" />
            </div>
          ) : (
            <StudentCourses courses={courses} view={view} setView={setView} onDataChange={triggerRefresh} searchQuery={searchQuery} />
          )}
        </div>

        <div id="summary" className="scroll-mt-32 pt-6">
          <StudentSummary />
        </div>

      </div>
    </div>
  );
};


/* ── Auth redirect: if already logged in, redirect to dashboard ── */
const AuthRedirect = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated && user) {
    const dest = user.role === "teacher" ? "/teacher/dashboard" : "/student/dashboard";
    return <Navigate to={dest} replace />;
  }
  return children;
};

/* ── App ───────────────────────────────────────────────────────────────── */
function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Auth — redirect if already logged in */}
          <Route path="/" element={<AuthRedirect><LoginPage /></AuthRedirect>} />
          <Route path="/register" element={<AuthRedirect><RegisterPage /></AuthRedirect>} />

          {/* Student */}
          <Route path="/student" element={
            <ProtectedRoute role="student">
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<StudentPage />} />
          </Route>

          {/* Teacher */}
          <Route path="/teacher" element={
            <ProtectedRoute role="teacher">
              <TeacherDashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<TeacherPage />} />
            <Route path="courses/:courseCode" element={<TeacherCourseDetails />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;