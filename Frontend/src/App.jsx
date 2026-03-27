import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardLayout from "./Layouts/DashboardLayout";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentCourses from "./pages/student/StudentCourses";
import StudentAppeals from "./pages/student/StudentAppeals";
import StudentSummary from "./pages/student/StudentSummary";

function App() {
  return (
    <Router>
      <Routes>
        {/* Auth pages - no navbar/footer */}
        <Route path="/" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Student pages - navbar/footer enabled */}
        <Route path="/student" element={<DashboardLayout />}>
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="courses" element={<StudentCourses />} />
          <Route path="appeals" element={<StudentAppeals />} />
          <Route path="summary" element={<StudentSummary />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;