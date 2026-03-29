import React, { useState, useEffect } from "react";
import {
  Search,
  Activity,
  ScanFace,
  PencilLine,
  Plus,
  KeyRound,
  BookOpen,
  TrendingUp,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { useLocation } from "react-router-dom";
import StudentCourses from "./StudentCourses";
import StudentAppeals from "./StudentAppeals";
import StudentSummary from "./StudentSummary";

/* ─────────────────────────────────────────────
   Animated SVG Donut
───────────────────────────────────────────── */
const DonutChart = ({ targetPct = 92 }) => {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let rafId;
    let start = null;
    const DURATION = 1800;

    const step = (ts) => {
      if (!start) start = ts;
      const t = Math.min((ts - start) / DURATION, 1);
      const ease = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setPct(ease * targetPct);
      if (t < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [targetPct]);

  const SIZE = 200;
  const SW = 16;
  const R = (SIZE - SW) / 2 - 2;
  const CX = SIZE / 2;
  const CY = SIZE / 2;
  const CIRC = 2 * Math.PI * R;
  const presentOffset = CIRC * (1 - pct / 100);

  const tipAngleRad = ((pct / 100) * 360 - 90) * (Math.PI / 180);
  const tipX = CX + R * Math.cos(tipAngleRad);
  const tipY = CY + R * Math.sin(tipAngleRad);
  const startX = CX;
  const startY = CY - R;
  const displayPct = Math.round(pct);

  return (
    <div className="relative" style={{ width: SIZE, height: SIZE }}>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#f3f4f6" strokeWidth={SW} />
        <circle
          cx={CX} cy={CY} r={R} fill="none"
          stroke="#ced3db" strokeWidth={SW}
          strokeDasharray={CIRC} strokeDashoffset={0}
          transform={`rotate(-90 ${CX} ${CY})`}
          strokeLinecap="butt"
        />
        <circle
          cx={CX} cy={CY} r={R} fill="none"
          stroke="#05100E" strokeWidth={SW}
          strokeDasharray={CIRC} strokeDashoffset={presentOffset}
          transform={`rotate(-90 ${CX} ${CY})`}
          strokeLinecap="butt"
        />
        <circle cx={startX} cy={startY} r={SW / 2} fill="white" />
        {pct > 2 && <circle cx={tipX} cy={tipY} r={SW / 2 - 1} fill="white" />}
        {pct > 2 && <circle cx={tipX} cy={tipY} r={SW / 2 - 4} fill="#111827" />}
      </svg>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[1.9rem] font-bold leading-none tracking-tight text-[#111827]">
          {displayPct}%
        </span>
        <span className="mt-2 text-[0.9rem] font-medium text-slate-400">
          Attendance
        </span>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   Animated count-up hook
───────────────────────────────────────────── */
const useCountUp = (target, duration = 1200, suffix = "") => {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let rafId;
    let start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const t = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(ease * target));
      if (t < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return suffix ? `${val}${suffix}` : val;
};

/* ─────────────────────────────────────────────
   Stat Card — matches CourseCard's minimal style
───────────────────────────────────────────── */
const StatCard = ({ label, rawValue, suffix, sub, Icon, accent, bg, border, iconBg }) => {
  const animated = useCountUp(rawValue, 1200, suffix);

  return (
    <div
      className="flex flex-col justify-between rounded-[14px] border bg-white px-[18px] py-[16px] shadow-[0_1px_4px_rgba(0,0,0,0.04)]"
      style={{ borderColor: border, background: bg }}
    >
      <div className="p-1 mb-3 flex items-center justify-between">
        <span className="text-[0.85rem] font-semibold uppercase tracking-[0.08em] text-slate-400">
          {label}
        </span>
        <div
          className="flex h-[30px] w-[30px] items-center justify-center rounded-[8px]"
          style={{ background: iconBg }}
        >
          <Icon size={15} color={accent} strokeWidth={2.2} />
        </div>
      </div>

      <div>
        <p
          className="text-[2rem] font-bold leading-none tracking-tight"
          style={{ color: "#111827" }}
        >
          {animated}
        </p>
        <p className="mt-[8px] text-[0.9rem] font-medium text-slate-400">{sub}</p>
      </div>

      <div className="mt-3 h-[4px] rounded-full bg-[#f3f4f6]">
        <div
          className="h-[4px] rounded-full transition-all duration-700"
          style={{
            width: suffix === "%" ? `${rawValue}%` : "60%",
            background: accent,
          }}
        />
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   Main Dashboard
───────────────────────────────────────────── */
const StudentDashboard = () => {
  const [view, setView] = useState("grid");
  const location = useLocation();

  const presentSessions = 46;
  const absentSessions = 4;

  const courses = [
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
        "2024-03-01": "present",
        "2024-03-04": "present",
        "2024-03-06": "absent",
        "2024-03-08": "present",
        "2024-03-11": "present",
        "2024-03-13": "present",
        "2024-03-15": "present",
        "2024-03-18": "present",
        "2024-03-20": "present",
        "2024-03-22": "present",
        "2024-03-25": "present",
        "2024-03-27": "present",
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
        "2024-03-05": "present",
        "2024-03-07": "absent",
        "2024-03-12": "present",
        "2024-03-14": "absent",
        "2024-03-19": "present",
        "2024-03-21": "present",
        "2024-03-26": "present",
        "2024-03-28": "present",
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
        "2024-03-01": "present",
        "2024-03-08": "present",
        "2024-03-15": "present",
        "2024-03-22": "present",
        "2024-03-29": "present",
      },
    },
  ];

  const statCards = [
    {
      label: "Enrolled",
      rawValue: 5,
      suffix: "",
      sub: "Active courses",
      Icon: BookOpen,
      accent: "#16a34a",
      bg: "#ffffff",
      border: "#e5e7eb",
      iconBg: "#EEF7F3",
    },
    {
      label: "Overall Attd.",
      rawValue: 92,
      suffix: "%",
      sub: "This semester",
      Icon: TrendingUp,
      accent: "#05100E",
      bg: "#ffffff",
      border: "#e5e7eb",
      iconBg: "#f3f4f6",
    },
    {
      label: "Present",
      rawValue: 46,
      suffix: "",
      sub: "Sessions attended",
      Icon: CheckCircle2,
      accent: "#16a34a",
      bg: "#ffffff",
      border: "#e5e7eb",
      iconBg: "#f0fdf4",
    },
    {
      label: "Absences",
      rawValue: 4,
      suffix: "",
      sub: "Sessions missed",
      Icon: XCircle,
      accent: "#dc2626",
      bg: "#ffffff",
      border: "#e5e7eb",
      iconBg: "#fef2f2",
    },
  ];

  useEffect(() => {
    const hash = location.hash?.replace("#", "");
    if (!hash) return;
    const timer = setTimeout(() => {
      const el = document.getElementById(hash);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
    return () => clearTimeout(timer);
  }, [location.hash]);

  return (
    <div
      className="min-h-screen bg-[#F5F7FA] px-4 sm:px-6 lg:px-10"
      style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        html { scroll-behavior: smooth; }
      `}</style>

      <div className="mx-auto w-full max-w-[1640px] py-6 lg:py-8">

        {/* ── Header ── */}
        <div id="dashboard" className="scroll-mt-32">
          <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h1 className="mt-2 text-[1.75rem] font-bold tracking-tight text-[#05100E]">
              Student Dashboard
            </h1>
            <div className="flex items-center gap-2.5 rounded-[14px] border border-[#e5e7eb] bg-white px-4 py-3 mb-2 shadow-[0_1px_4px_rgba(0,0,0,0.04)] w-full md:w-[340px]">
              <Search size={16} className="shrink-0 text-[#9ca3af]" />
              <input
                type="text"
                placeholder="Search courses, instructors..."
                className="w-full bg-transparent text-[0.9rem] text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* ── Welcome + Stats + Donut ── */}
          <div className="mb-6 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">

            {/* Left card */}
            <div className="rounded-3xl border border-[#e5e7eb] bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:p-6">
              <h2 className="text-[1.75rem] font-bold tracking-tight text-[#111827]">
                Welcome back, Jenny!
              </h2>
              <p className="mt-1 text-[1.15rem] text-slate-400">
                Here's your attendance overview for the Spring 2024 semester.
              </p>

              <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-stretch">
                {/* Stat grid */}
                <div className="grid grid-cols-2 gap-3 lg:w-1/2">
                  {statCards.map((card) => (
                    <StatCard key={card.label} {...card} />
                  ))}
                </div>

                <div className="hidden w-px bg-[#f3f4f6] lg:block" />

                {/* Donut */}
                <div className="flex lg:w-1/2">
                  <div className="flex w-full flex-col items-center justify-center gap-4 rounded-[14px] border border-[#e5e7eb] bg-[#f9fafb] p-5">
                    <p className="self-start text-[0.86rem] font-semibold uppercase tracking-[0.1em] text-slate-400">
                      Attendance Breakdown
                    </p>
                    <DonutChart targetPct={69} />
                    <div className="pt-2 flex items-center gap-5 text-[0.94rem] font-medium text-slate-500">
                      <span className="flex items-center gap-2">
                        <span className="inline-block h-[9px] w-[9px] rounded-[3px] bg-[#f0fdf4] border border-[#16a34a]" />
                        Present — {presentSessions}
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="inline-block h-[9px] w-[9px] rounded-[3px] bg-[#fef2f2] border border-[#fca5a5]" />
                        Absent — {absentSessions}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Join Course card */}
            <div className="flex flex-col rounded-3xl border border-[#e5e7eb] bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
              <div className="mb-4 flex items-center gap-2">
                <Plus size={18} className="text-[#108465]" />
                <span className="text-[1.05rem] font-bold text-[#111827]">Join Course</span>
              </div>

              <div className="flex flex-1 flex-col justify-between rounded-[14px] border border-[#e5e7eb] bg-[#f9fafb] p-4">
                <div>
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#111827] text-white">
                    <KeyRound size={16} />
                  </div>
                  <h3 className="text-[1.05rem] font-bold text-[#111827]">
                    Enter class code
                  </h3>
                  <p className="mt-2 text-[0.88rem] leading-[1.65] text-slate-400">
                    Ask your instructor for the course code, then join the class instantly.
                  </p>
                  <p className="text-[0.88rem] leading-[1.65] text-slate-400">
                    A course code looks like{" "}
                    <span className="rounded-[6px] bg-[#EEF7F3] px-1.5 py-0.5 font-mono text-[0.83rem] text-[#108465]">
                      CS301-24
                    </span>
                    .
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="agreeToTerms"
                      className="h-4 w-4 border-[#d1d5db] text-[#4DB990] focus:ring-[#4DB990]"
                    />
                    <label htmlFor="agreeToTerms" className="text-[0.85rem] text-slate-400">
                      I agree to share my{" "}
                      <span className="font-semibold text-[#4DB990]">Biometric Data.</span>
                    </label>
                  </div>
                </div>

                <div className="mt-5">
                  <label className="mb-1.5 block text-[0.72rem] font-bold uppercase tracking-[0.1em] text-slate-400">
                    Course Code
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. CS301-24"
                    className="w-full rounded-[10px] border border-[#e5e7eb] bg-white px-4 py-3 text-[0.9rem] font-medium text-slate-700 outline-none transition focus:border-[#4DB990] focus:ring-2 focus:ring-[#4DB990]/20"
                  />
                </div>
              </div>

              <button className="mt-3 flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#111827] px-4 py-3 text-[0.9rem] font-bold text-white transition hover:bg-[#1f2937]">
                <Plus size={15} /> Join Class
              </button>
            </div>
          </div>
        </div>

        {/* ── Courses ── */}
        <div id="courses" className="scroll-mt-32">
          <StudentCourses courses={courses} view={view} setView={setView} />
        </div>

        {/* ── Appeals ── */}
        <div id="appeals" className="scroll-mt-32 pt-6">
          <StudentAppeals />
        </div>

        {/* ── Summary ── */}
        <div id="summary" className="scroll-mt-32 pt-6">
          <StudentSummary />
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;