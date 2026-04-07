import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users, ChevronDown, Grid2X2,
  Clock, BarChart2, AlertTriangle, ArrowRight, Trash2,
} from "lucide-react";
import { teacherAPI } from "../../services/api";

/* ── helpers ── */
const attColor  = (a) => a >= 75 ? "#16a34a" : "#dc2626";
const attBg     = (a) => a >= 75 ? "#f0fdf4" : "#fef2f2";
const attBorder = (a) => a >= 75 ? "#bbf7d0" : "#fecaca";

/* ── Single course card ── */
const CourseCard = ({ course, onDelete }) => {
  const navigate = useNavigate();
  const {
    _id,
    class_code,
    class_name,
    schedule,
    students,
    attendance = 100,
    atRisk = 0,
    sessions = { held: 0, total: 0 },
  } = course;

  const code = class_code;
  const name = class_name;
  const enrolled = students?.length || 0;

  const ac   = attColor(attendance);
  const ab   = attBg(attendance);
  const abrd = attBorder(attendance);

  const riskColor  = atRisk > 0 ? "#dc2626" : "#9ca3af";
  const riskBg     = atRisk > 0 ? "#fef2f2" : "#f9fafb";
  const riskBorder = atRisk > 0 ? "#fecaca" : "#e5e7eb";

  const pct = sessions.total > 0 ? Math.round((sessions.held / sessions.total) * 100) : 0;
  const go  = () => navigate(`/teacher/courses/${code.toLowerCase()}`);

  return (
    <div className="flex w-full flex-col rounded-[20px] border border-[#e5e7eb] border-l-[3px] border-l-[#4DB990] bg-white overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all duration-200 ease-[cubic-bezier(.34,1.56,.64,1)] hover:-translate-y-1 hover:shadow-[0_12px_36px_rgba(0,0,0,0.10)]">
      <div className="flex flex-col flex-1 p-5">
        {/* Zone 1: title + code badge */}
        <div className="mb-0.5 flex items-start justify-between gap-3">
          <h4
            className="text-[1.2rem] font-bold leading-[1.35] text-[#111827]"
            style={{ minHeight: "2.84rem" }}
          >
            {name}
          </h4>
          <span className="mt-0.5 shrink-0 rounded-[8px] bg-[#EEF7F3] px-2.5 py-1 text-[0.73rem] font-bold tracking-[0.06em] text-[#108465]">
            {code}
          </span>
        </div>

        {/* Zone 2: meta */}
        <div className="mb-[18px] flex flex-col gap-[6px]">
          <div className="flex items-center gap-[7px] text-[0.9rem] text-slate-500">
            <Clock size={13} className="shrink-0 text-[#d1d5db]" />
            <span>{schedule || "No schedule set"}</span>
          </div>
          <div className="flex items-center gap-[7px] text-[0.9rem] text-slate-500">
            <Users size={13} className="shrink-0 text-[#d1d5db]" />
            <span>{enrolled} students enrolled</span>
          </div>
        </div>

        {/* Zone 3: stat tiles */}
        <div className="mb-[18px] grid grid-cols-2 gap-[10px]">
          {/* Attendance */}
          <div
            className="relative flex flex-col items-center overflow-hidden rounded-[14px] border py-[14px]"
            style={{ background: ab, borderColor: abrd }}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-2/5 rounded-[14px_14px_60%_60%] bg-white/40" />
            <BarChart2
              size={14}
              color={ac}
              strokeWidth={2.5}
              className="relative z-10 mb-2"
            />
            <span
              className="relative z-10 text-[1.25rem] font-bold leading-none tracking-tight"
              style={{ color: ac }}
            >
              {attendance}%
            </span>
            <span className="relative z-10 mt-[5px] text-[0.72rem] font-bold uppercase tracking-[0.08em] text-slate-400">
              Attendance
            </span>
          </div>

          {/* At Risk */}
          <div
            className="relative flex flex-col items-center overflow-hidden rounded-[14px] border py-[14px]"
            style={{ background: riskBg, borderColor: riskBorder }}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-2/5 rounded-[14px_14px_60%_60%] bg-white/40" />
            <AlertTriangle
              size={14}
              color={riskColor}
              strokeWidth={2.5}
              className="relative z-10 mb-2"
            />
            <span
              className="relative z-10 text-[1.25rem] font-bold leading-none tracking-tight"
              style={{ color: riskColor }}
            >
              {atRisk}
            </span>
            <span className="relative z-10 mt-[5px] text-[0.72rem] font-bold uppercase tracking-[0.08em] text-slate-400">
              At Risk
            </span>
          </div>
        </div>

        {/* Zone 4: sessions progress */}
        <div className="mb-5">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[0.9rem] font-medium text-slate-500">
              Sessions
            </span>
            <span className="text-[0.82rem] font-bold text-[#374151]">
              {sessions.held}/{sessions.total}
            </span>
          </div>
          <div className="h-[5px] overflow-hidden rounded-full bg-[#f3f4f6]">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${pct}%`, background: "#05100E" }}
            />
          </div>
        </div>

        {/* Zone 5: action buttons */}
        <div className="mt-auto flex gap-2">
          <button
            onClick={go}
            title="Manage Students"
            className="flex-1 rounded-[9px] border border-[#e5e7eb] bg-white px-2 py-2 text-[0.82rem] font-semibold text-slate-500 transition hover:bg-[#f9fafb]"
          >
            Manage
          </button>
          <button
            onClick={() => onDelete(course._id)}
            title="Delete Course"
            className="flex items-center justify-center rounded-[9px] border border-red-200 bg-red-50/50 px-3 py-2 text-red-600 transition hover:bg-red-50 hover:border-red-300"
          >
            <Trash2 size={16} />
          </button>
          <button
            onClick={go}
            className="group flex flex-1 items-center justify-center gap-1.5 rounded-[9px] bg-[#05100E] px-3 py-2 text-[0.9rem] font-bold text-white transition hover:bg-[#1a2e28]"
          >
            Details
            <ArrowRight
              size={13}
              strokeWidth={2.5}
              className="transition-transform duration-150 group-hover:translate-x-[3px]"
            />
          </button>
        </div>
      </div>
    </div>
  );
};

/* ── Main ── */
const TeacherCourses = ({ refreshKey = 0, onDataChange, searchQuery = "" }) => {
  const [view, setView] = useState("grid");
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [classRes, statsRes] = await Promise.all([
          teacherAPI.getClasses(),
          teacherAPI.getStats(),
        ]);
        const classes = classRes.data.data.classes || [];
        const classStats = statsRes.data.data.classStats || [];

        // Merge stats into each class
        const merged = classes.map((cls) => {
          const stat = classStats.find(
            (s) => s._id === cls._id || s.class_code === cls.class_code
          );
          return {
            ...cls,
            attendance: stat?.attendance ?? 100,
            atRisk: stat?.atRisk ?? 0,
            sessions: { held: stat?.sessionsHeld ?? 0, total: stat?.sessionsHeld ?? 0 },
          };
        });

        setCourses(merged);
      } catch (err) {
        console.error("Failed to fetch classes:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [refreshKey]);

  const handleDelete = async (classId) => {
    if (!window.confirm("Are you sure you want to delete this course? All attendance data will be permanently lost.")) return;
    try {
      await teacherAPI.deleteClass(classId);
      setCourses(courses.filter((c) => c._id !== classId));
      if (onDataChange) onDataChange();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete course");
    }
  };

  const totalEnrolled = courses.reduce((s, c) => s + (c.students?.length || 0), 0);
  const avgAttendance = courses.length > 0
    ? Math.round(courses.reduce((s, c) => s + (c.attendance ?? 100), 0) / courses.length)
    : 0;
  const totalAtRisk = courses.reduce((s, c) => s + (c.atRisk || 0), 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#e5e7eb] border-t-[#4DB990]" />
      </div>
    );
  }

  const filteredCourses = courses.filter((c) => {
    if (!searchQuery) return true;
    const lowerQ = searchQuery.toLowerCase();
    return c.class_name?.toLowerCase().includes(lowerQ) || c.class_code?.toLowerCase().includes(lowerQ);
  });

  return (
    <div className="rounded-3xl border border-[#e5e7eb] bg-white p-4 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:p-7">
      {/* Header */}
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="ml-[-0.25rem] flex items-center gap-3">
          <h3 className="text-[1.75rem] font-bold tracking-tight text-[#05100E]">
            My Courses
          </h3>
          <span className="rounded-full border border-[#e5e7eb] bg-[#f9fafb] px-2.5 py-0.5 text-[0.82rem] font-semibold text-slate-500">
            {filteredCourses.length} {searchQuery ? "found" : "active"}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="flex items-center gap-2 rounded-2xl border border-[#e5e7eb] bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-[#f9fafb]">
            Current Semester <ChevronDown size={15} />
          </button>
          <button
            onClick={() => setView("grid")}
            className={`flex h-11 w-11 items-center justify-center rounded-2xl border shadow-sm transition ${
              view === "grid"
                ? "border-[#4DB990]/20 bg-[#EEF8F4] text-[#108465]"
                : "border-[#e5e7eb] bg-white text-slate-500"
            }`}
          >
            <Grid2X2 size={18} />
          </button>
        </div>
      </div>

      {/* Summary strip */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          {
            label: "Total Enrolled",
            value: totalEnrolled,
            Icon: Users,
            color: "#4DB990",
            bg: "#f0fdf4",
          },
          {
            label: "Avg Attendance",
            value: `${avgAttendance}%`,
            Icon: BarChart2,
            color: "#108465",
            bg: "#EEF7F3",
          },
          {
            label: "Students At Risk",
            value: totalAtRisk,
            Icon: AlertTriangle,
            color: "#dc2626",
            bg: "#fef2f2",
          },
        ].map(({ label, value, Icon: I, color, bg }) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-[12px] border border-[#e5e7eb] bg-[#f9fafb] px-4 py-3"
          >
            <div
              className="mr-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px]"
              style={{ background: bg }}
            >
              <I size={18} color={color} strokeWidth={2.2} />
            </div>
            <div>
              <p className="mt-1 text-[1.2rem] font-bold leading-none tracking-tight text-[#111827]">
                {value}
              </p>
              <p className="mt-1 text-[1rem] font-medium text-slate-400">
                {label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Card grid */}
      {filteredCourses.length > 0 ? (
        <div className="grid items-stretch grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course) => (
            <CourseCard key={course._id || course.class_code} course={course} onDelete={handleDelete} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
          <Users size={40} strokeWidth={1.2} className="mb-3 opacity-30" />
          <p className="text-[1rem] font-medium">No courses yet</p>
          <p className="mt-1 text-[0.88rem]">Create your first course from the dashboard above.</p>
        </div>
      )}
    </div>
  );
};

export default TeacherCourses;