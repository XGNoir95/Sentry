import React, { useState, useCallback, useEffect } from "react";
import TeacherDashboard from "./TeacherDashboard";
import TeacherCourses from "./TeacherCourses";
import TeacherAppeals from "./TeacherAppeals";
import { useAuth } from "../../context/AuthContext";
import { socket, connectSocket, disconnectSocket } from "../../services/socket";

const TeacherPage = () => {
  // Shared refresh key — increment to trigger re-fetch in all sections
  const [refreshKey, setRefreshKey] = useState(0);
  const triggerRefresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  const [searchQuery, setSearchQuery] = useState("");
  const { user } = useAuth();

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
          <TeacherDashboard refreshKey={refreshKey} onDataChange={triggerRefresh} searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        </div>

        <div id="courses" className="scroll-mt-32 pt-6">
          <TeacherCourses refreshKey={refreshKey} onDataChange={triggerRefresh} searchQuery={searchQuery} />
        </div>

        <div id="appeals" className="scroll-mt-32 pt-6">
          <TeacherAppeals refreshKey={refreshKey} onDataChange={triggerRefresh} />
        </div>

      </div>
    </div>
  );
};

export default TeacherPage;