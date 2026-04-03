import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft, Users, BarChart2, AlertTriangle,
  ShieldCheck, CheckCircle2, XCircle, Search, Download,
} from "lucide-react";

/* ── Course data ─────────────────────────────────────────────────────────── */
const COURSES_MAP = {
  "cs301": {
    code: "CS301", name: "Data Structures & Algorithms",
    schedule: "Mon, Wed • 2:00 PM", room: "Room 402, Building A",
    enrolled: 42, attendance: 95, atRisk: 2,
    sessions: { held: 24, total: 26 }, accent: "#4DB990",
    students: [
      { id: 1, name: "Jenny Wilson",    attendance: 95,  status: "present" },
      { id: 2, name: "Marcus Lee",      attendance: 72,  status: "absent"  },
      { id: 3, name: "Priya Sharma",    attendance: 100, status: "present" },
      { id: 4, name: "Omar Hassan",     attendance: 88,  status: "present" },
      { id: 5, name: "Sofia Martinez",  attendance: 68,  status: "absent"  },
      { id: 6, name: "James Park",      attendance: 91,  status: "present" },
    ],
  },
  "mth205": {
    code: "MTH205", name: "Linear Algebra",
    schedule: "Tue, Thu • 10:00 AM", room: "Hall B, Room 12",
    enrolled: 38, attendance: 78, atRisk: 8,
    sessions: { held: 20, total: 26 }, accent: "#108465",
    students: [
      { id: 1, name: "Alice Chen",   attendance: 82, status: "present" },
      { id: 2, name: "Bob Nguyen",   attendance: 65, status: "absent"  },
      { id: 3, name: "Clara Adams",  attendance: 90, status: "present" },
      { id: 4, name: "David Kim",    attendance: 71, status: "present" },
    ],
  },
  "eng102": {
    code: "ENG102", name: "Technical Writing",
    schedule: "Friday • 1:00 PM", room: "Media Lab, Floor 3",
    enrolled: 28, attendance: 100, atRisk: 0,
    sessions: { held: 12, total: 12 }, accent: "#05100E",
    students: [
      { id: 1, name: "Ella Thompson", attendance: 100, status: "present" },
      { id: 2, name: "Finn Carter",   attendance: 100, status: "present" },
    ],
  },
  "cs450": {
    code: "CS450", name: "Machine Learning",
    schedule: "Mon • 2:30 PM", room: "Lab 2, Tech Center",
    enrolled: 24, attendance: 88, atRisk: 3,
    sessions: { held: 10, total: 13 }, accent: "#4DB990",
    students: [
      { id: 1, name: "Grace Liu",    attendance: 90, status: "present" },
      { id: 2, name: "Henry Walsh",  attendance: 77, status: "present" },
      { id: 3, name: "Iris Patel",   attendance: 60, status: "absent"  },
    ],
  },
};

/* ── Student row ─────────────────────────────────────────────────────────── */
const StudentRow = ({ student }) => {
  const { name, attendance, status } = student;
  const attColor = attendance >= 90 ? "#16a34a" : attendance >= 75 ? "#108465" : "#dc2626";
  const attBg    = attendance >= 90 ? "#f0fdf4" : attendance >= 75 ? "#EEF7F3" : "#fef2f2";

  return (
    <div className="flex items-center gap-3 rounded-[12px] border border-[#e5e7eb] bg-white px-4 py-3 transition hover:shadow-[0_2px_8px_rgba(0,0,0,0.05)]">
      {/* Initials avatar */}
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#EEF7F3] text-[0.82rem] font-bold text-[#108465]">
        {name.split(" ").map(w => w[0]).join("").slice(0, 2)}
      </div>

      {/* Name */}
      <p className="min-w-0 flex-1 truncate text-[0.9rem] font-semibold text-[#111827]">{name}</p>

      {/* Attendance badge */}
      <span
        className="shrink-0 rounded-full px-2.5 py-0.5 text-[0.78rem] font-bold"
        style={{ background: attBg, color: attColor }}
      >
        {attendance}%
      </span>

      {/* Status icon */}
      {status === "present"
        ? <CheckCircle2 size={16} color="#16a34a" strokeWidth={2} className="shrink-0" />
        : <XCircle      size={16} color="#dc2626" strokeWidth={2} className="shrink-0" />
      }
    </div>
  );
};

/* ── Main ────────────────────────────────────────────────────────────────── */
const TeacherCourseDetails = () => {
  const { courseCode } = useParams();
  const navigate       = useNavigate();
  const [search, setSearch] = useState("");

  const course = COURSES_MAP[courseCode] ?? COURSES_MAP["cs301"];
  const { code, name, schedule, room, enrolled, attendance, atRisk, sessions, accent, students } = course;

  const attColor = attendance >= 90 ? "#16a34a" : attendance >= 75 ? "#108465" : "#dc2626";
  const attBg    = attendance >= 90 ? "#f0fdf4" : attendance >= 75 ? "#EEF7F3" : "#fef2f2";

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const presentCount = students.filter(s => s.status === "present").length;
  const absentCount  = students.filter(s => s.status === "absent").length;

  return (
    <div
      className="mx-auto lg:mx-27 min-h-screen bg-[#F5F7FA] px-4 sm:px-6 lg:px-10"
      style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>

      <div className="mx-auto w-full max-w-[1640px] py-6 lg:py-8">

        {/* ── Back + heading ── */}
        <div className="mb-6 flex flex-wrap items-center gap-4">
          <button
            onClick={() => navigate("/teacher/dashboard")}
            className="flex items-center gap-2 rounded-[10px] border border-[#e5e7eb] bg-white px-3 py-2 text-[0.88rem] font-semibold text-slate-500 shadow-[0_1px_4px_rgba(0,0,0,0.04)] transition hover:bg-[#f9fafb]"
          >
            <ArrowLeft size={15} strokeWidth={2.5} /> Back
          </button>
          <div>
            <div className="mb-0.5 flex items-center gap-2.5">
              <span
                className="rounded-md px-2.5 py-0.5 text-[0.73rem] font-bold tracking-[0.06em]"
                style={{ background: accent + "18", color: accent }}
              >
                {code}
              </span>
              <h1 className="text-[1.75rem] font-bold tracking-tight text-[#05100E]">{name}</h1>
            </div>
            <p className="text-[0.9rem] font-medium text-slate-400">{schedule} · {room}</p>
          </div>
        </div>

        {/* ── 3 stat cards (no appeals) ── */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: "Enrolled",       value: enrolled,        Icon: Users,         color: "#4DB990", bg: "#f0fdf4",  sub: "Students in course"     },
            { label: "Avg Attendance", value: `${attendance}%`, Icon: BarChart2,    color: attColor,  bg: attBg,      sub: "Overall this semester"  },
            { label: "At Risk",        value: atRisk,           Icon: AlertTriangle, color: "#dc2626", bg: "#fef2f2", sub: "Below 75% threshold"    },
          ].map(({ label, value, Icon: I, color, bg, sub }) => (
            <div
              key={label}
              className="flex flex-col gap-2 rounded-[16px] border border-[#e5e7eb] bg-white px-5 py-4 shadow-[0_1px_4px_rgba(0,0,0,0.04)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[0.82rem] font-bold uppercase tracking-[0.08em] text-slate-400">{label}</span>
                <div className="flex h-[30px] w-[30px] items-center justify-center rounded-[8px]" style={{ background: bg }}>
                  <I size={14} color={color} strokeWidth={2.2} />
                </div>
              </div>
              <p className="text-[2rem] font-bold leading-none tracking-tight text-[#111827]">{value}</p>
              <p className="text-[0.85rem] font-medium text-slate-400">{sub}</p>
              <div className="h-[3px] rounded-full bg-[#f3f4f6]">
                <div className="h-[3px] rounded-full" style={{ width: "60%", background: color }} />
              </div>
            </div>
          ))}
        </div>

        {/* ── Session progress + Student list ── */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[300px_1fr]">

          {/* Sessions panel */}
          <div className="flex flex-col rounded-[20px] border border-[#e5e7eb] bg-white p-5 shadow-[0_1px_4px_rgba(0,0,0,0.04)] sm:p-6">
            <h3 className="mb-4 text-[1.2rem] font-bold text-[#111827]">Session Progress</h3>

            {/* Progress display */}
            <div className="mb-4 rounded-[14px] border border-[#e5e7eb] bg-[#f9fafb] p-4">
              <div className="mb-2 flex items-end justify-between">
                <div>
                  <p className="text-[2rem] font-bold leading-none text-[#111827]">{sessions.held}</p>
                  <p className="text-[0.85rem] font-medium text-slate-400">of {sessions.total} sessions held</p>
                </div>
                <span className="text-[1.1rem] font-bold" style={{ color: accent }}>
                  {Math.round((sessions.held / sessions.total) * 100)}%
                </span>
              </div>
              <div className="h-[7px] rounded-full bg-[#e5e7eb]">
                <div
                  className="h-[7px] rounded-full transition-all duration-700"
                  style={{ width: `${(sessions.held / sessions.total) * 100}%`, background: accent }}
                />
              </div>
            </div>

            {/* Today's snapshot */}
            <div className="mb-4 flex flex-col gap-2">
              {[
                { label: "Present today", value: presentCount, color: "#16a34a", bg: "#f0fdf4", Icon: CheckCircle2 },
                { label: "Absent today",  value: absentCount,  color: "#dc2626", bg: "#fef2f2", Icon: XCircle      },
                { label: "Remaining sessions", value: sessions.total - sessions.held, color: "#374151", bg: "#f3f4f6", Icon: BarChart2 },
              ].map(({ label, value, color, bg, Icon: I }) => (
                <div key={label} className="flex items-center justify-between rounded-[10px] border border-[#e5e7eb] bg-[#f9fafb] px-3 py-2.5">
                  <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded-[6px]" style={{ background: bg }}>
                      <I size={12} color={color} strokeWidth={2.2} />
                    </div>
                    <span className="text-[0.88rem] font-medium text-slate-500">{label}</span>
                  </div>
                  <span className="text-[0.95rem] font-bold" style={{ color }}>{value}</span>
                </div>
              ))}
            </div>

            {/* CTA */}
            <button className="mt-auto flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#05100E] px-4 py-3 text-[0.9rem] font-bold text-white transition hover:bg-[#1f2937]">
              <ShieldCheck size={16} /> Take Attendance
            </button>
          </div>

          {/* Student list */}
          <div className="flex flex-col rounded-[20px] border border-[#e5e7eb] bg-white p-5 shadow-[0_1px_4px_rgba(0,0,0,0.04)] sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-[1.2rem] font-bold text-[#111827]">
                Students
                <span className="ml-2 text-[0.9rem] font-semibold text-slate-400">({enrolled})</span>
              </h3>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 rounded-[10px] border border-[#e5e7eb] bg-[#f9fafb] px-3 py-2">
                  <Search size={14} className="text-slate-400" />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search students..."
                    className="w-[160px] bg-transparent text-[0.85rem] text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </div>
                <button className="flex items-center gap-1.5 rounded-[10px] border border-[#e5e7eb] bg-white px-3 py-2 text-[0.82rem] font-semibold text-slate-500 transition hover:bg-[#f9fafb]">
                  <Download size={13} strokeWidth={2.2} /> Export
                </button>
              </div>
            </div>

            {/* Legend */}
            <div className="mb-3 flex flex-wrap items-center gap-4 text-[0.82rem] font-medium text-slate-500">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={13} color="#16a34a" /> Present today
              </span>
              <span className="flex items-center gap-1.5">
                <XCircle size={13} color="#dc2626" /> Absent today
              </span>
            </div>

            {/* Rows */}
            <div className="flex flex-col gap-2 overflow-y-auto" style={{ maxHeight: 380 }}>
              {filtered.length > 0
                ? filtered.map(s => <StudentRow key={s.id} student={s} />)
                : (
                  <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                    <Users size={32} strokeWidth={1.5} className="mb-2 opacity-40" />
                    <p className="text-[0.9rem] font-medium">No students match your search</p>
                  </div>
                )
              }
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default TeacherCourseDetails;