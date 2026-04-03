import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users, ChevronDown, Grid2X2,
  Clock, BarChart2, AlertTriangle, ArrowRight,
} from "lucide-react";

const COURSES = [
  {
    code: "CS301",
    name: "Data Structures & Algorithms",
    schedule: "Mon, Wed • 2:00 PM",
    room: "Room 402, Building A",
    enrolled: 42,
    attendance: 95,
    atRisk: 2,
    sessions: { held: 24, total: 26 },
  },
  {
    code: "MTH205",
    name: "Linear Algebra",
    schedule: "Tue, Thu • 10:00 PM",
    room: "Hall B, Room 12",
    enrolled: 38,
    attendance: 78,
    atRisk: 8,
    sessions: { held: 20, total: 26 },
  },
  {
    code: "ENG102",
    name: "Technical Writing",
    schedule: "Friday • 1:00 PM",
    room: "Media Lab, Floor 3",
    enrolled: 28,
    attendance: 100,
    atRisk: 0,
    sessions: { held: 12, total: 12 },
  },
];

/* ── helpers ── */
const attColor  = (a) => a >= 75 ? "#16a34a" : "#dc2626";
const attBg     = (a) => a >= 75 ? "#f0fdf4" : "#fef2f2";
const attBorder = (a) => a >= 75 ? "#bbf7d0" : "#fecaca";

/* ── Single course card ── */
const CourseCard = ({ course }) => {
  const navigate = useNavigate();
  const { code, name, schedule, enrolled, attendance, atRisk, sessions } = course;

  const ac   = attColor(attendance);
  const ab   = attBg(attendance);
  const abrd = attBorder(attendance);

  const riskColor  = atRisk > 0 ? "#dc2626" : "#9ca3af";
  const riskBg     = atRisk > 0 ? "#fef2f2" : "#f9fafb";
  const riskBorder = atRisk > 0 ? "#fecaca" : "#e5e7eb";

  const pct = Math.round((sessions.held / sessions.total) * 100);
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
            <span>{schedule}</span>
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
            className="flex-1 rounded-[9px] border border-[#e5e7eb] bg-white px-3 py-2 text-[0.82rem] font-semibold text-slate-500 transition hover:bg-[#f9fafb]"
          >
            Manage Students
          </button>
          <button
            onClick={go}
            className="group flex flex-1 items-center justify-center gap-1.5 rounded-[9px] bg-[#05100E] px-3 py-2 text-[0.9rem] font-bold text-white transition hover:bg-[#1a2e28]"
          >
            View Details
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
const TeacherCourses = () => {
  const [view, setView] = useState("grid");

  const totalEnrolled = COURSES.reduce((s, c) => s + c.enrolled, 0);
  const avgAttendance = Math.round(
    COURSES.reduce((s, c) => s + c.attendance, 0) / COURSES.length
  );
  const totalAtRisk = COURSES.reduce((s, c) => s + c.atRisk, 0);

  return (
    <div className="rounded-3xl border border-[#e5e7eb] bg-white p-4 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:p-7">
      {/* Header */}
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="ml-[-0.25rem] flex items-center gap-3">
          <h3 className="text-[1.75rem] font-bold tracking-tight text-[#05100E]">
            My Courses
          </h3>
          <span className="rounded-full border border-[#e5e7eb] bg-[#f9fafb] px-2.5 py-0.5 text-[0.82rem] font-semibold text-slate-500">
            {COURSES.length} active
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button className="flex items-center gap-2 rounded-2xl border border-[#e5e7eb] bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-[#f9fafb]">
            Spring 2024 <ChevronDown size={15} />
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
      <div className="grid items-stretch grid-cols-1 gap-[14px] sm:grid-cols-2 xl:grid-cols-3">
        {COURSES.map((course) => (
          <CourseCard key={course.code} course={course} />
        ))}
      </div>
    </div>
  );
};

export default TeacherCourses;