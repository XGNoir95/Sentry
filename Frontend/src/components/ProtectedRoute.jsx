import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, role }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7FA]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#e5e7eb] border-t-[#4DB990]" />
          <span className="text-sm font-semibold text-slate-400">Loading…</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Role check: if role is specified, verify the user has that role
  if (role && user.role !== role) {
    // Redirect to the correct dashboard
    const redirect = user.role === "teacher" ? "/teacher/dashboard" : "/student/dashboard";
    return <Navigate to={redirect} replace />;
  }

  return children;
};

export default ProtectedRoute;
