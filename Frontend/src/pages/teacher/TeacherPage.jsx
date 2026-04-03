import React from "react";
import TeacherDashboard from "./TeacherDashboard";   // adjust path
import TeacherCourses from "./TeacherCourses";       // adjust path
import TeacherAppeals from "./TeacherAppeals";       // adjust path

const TeacherPage = () => (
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
        <TeacherDashboard />
      </div>

      <div id="courses" className="scroll-mt-32 pt-6">
        <TeacherCourses />
      </div>

      <div id="appeals" className="scroll-mt-32 pt-6">
        <TeacherAppeals />
      </div>

    </div>
  </div>
);

export default TeacherPage;