import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  User,
  Grid2X2,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  Activity,
  ScanFace,
  PencilLine,
  ChevronLeft,
  ChevronRight,
  X,
  BookOpen,
  FlaskConical,
  ShieldCheck,
} from "lucide-react";

const DAYS_FULL = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const ACCENT = "#4DB990";

const dow = (y, m, d) => {
  const i = new Date(y, m, d).getDay();
  return i === 0 ? 6 : i - 1;
};

const buildGrid = (year, month, scheduleDays, attendanceMap) => {
  const firstDow = dow(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstDow; i++) cells.push(null);

  for (let d = 1; d <= daysInMonth; d++) {
    const dayIdx = dow(year, month, d);
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(
      d
    ).padStart(2, "0")}`;

    cells.push({
      day: d,
      isClassDay: scheduleDays.includes(dayIdx),
      status: attendanceMap[key] ?? null,
      key,
    });
  }

  return cells;
};

const Gauge = ({ pct = 0 }) => {
  const [anim, setAnim] = useState(0);

  useEffect(() => {
    let raf;
    let start = null;

    const step = (ts) => {
      if (!start) start = ts;
      const t = Math.min((ts - start) / 1000, 1);
      setAnim((1 - Math.pow(2, -10 * t)) * pct);
      if (t < 1) raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [pct]);

  const W = 140;
  const H = 78;
  const CX = W / 2;
  const CY = H;
  const R = 56;
  const SW = 9;
  const circ = Math.PI * R;
  const offset = circ - (anim / 100) * circ;
  const color = anim >= 75 ? "#111827" : anim >= 50 ? "#6b7280" : "#dc2626";

  return (
    <div className="relative h-[100px] w-[140px] shrink-0">
      <svg width={W} height={H + 8} viewBox={`0 0 ${W} ${H + 8}`}>
        <path
          d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth={SW}
          strokeLinecap="round"
        />
        <path
          d={`M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`}
          fill="none"
          stroke={color}
          strokeWidth={SW}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.05s linear, stroke 0.3s" }}
        />
      </svg>

      <div className="absolute bottom-0 left-0 right-0 text-center">
        <span className="text-2xl font-bold leading-none text-[#111827]">
          {anim.toFixed(0)}%
        </span>
        <p className="mt-0.5 text-xs font-medium text-slate-400">overall</p>
      </div>
    </div>
  );
};

const CourseDetail = ({ course, onClose }) => {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [cellPx, setCellPx] = useState(44);
  const gridRef = useRef(null);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const cells = buildGrid(
    viewYear,
    viewMonth,
    course.scheduleDays,
    course.attendanceMap
  );

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;
  const monthEntries = Object.entries(course.attendanceMap).filter(([k]) =>
    k.startsWith(monthPrefix)
  );
  const monthTotal = monthEntries.length;
  const monthPresent = monthEntries.filter(([, v]) => v === "present").length;
  const monthAbsent = monthEntries.filter(([, v]) => v === "absent").length;

  const totalSessions = Object.keys(course.attendanceMap).length;
  const presentCount = Object.values(course.attendanceMap).filter(
    (v) => v === "present"
  ).length;
  const absentCount = Object.values(course.attendanceMap).filter(
    (v) => v === "absent"
  ).length;
  const attendancePct = totalSessions ? (presentCount / totalSessions) * 100 : 0;

  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(today.getDate()).padStart(2, "0")}`;

  const measureCell = useCallback(() => {
    if (!gridRef.current) return;
    const w = gridRef.current.offsetWidth;
    const size = Math.floor((w - 6 * 6) / 7);
    setCellPx(Math.max(30, Math.min(size, 52)));
  }, []);

  useEffect(() => {
    measureCell();
    const ro = new ResizeObserver(measureCell);
    if (gridRef.current) ro.observe(gridRef.current);
    return () => ro.disconnect();
  }, [measureCell]);

  const cellStyle = (cell) => {
    if (!cell) return { background: "transparent", border: "none" };

    if (!cell.isClassDay) {
      return {
        background: "#f9fafb",
        color: "#d1d5db",
        border: "1px solid #f3f4f6",
        borderRadius: 8,
      };
    }

    const isToday = cell.key === todayStr;

    if (cell.status === "present") {
      return {
        background: "#111827",
        color: "#fff",
        borderRadius: 8,
        border: isToday ? `2px solid ${ACCENT}` : "1px solid #111827",
        boxShadow: "0 1px 6px rgba(0,0,0,0.18)",
      };
    }

    if (cell.status === "absent") {
      return {
        background: "#fef2f2",
        color: "#dc2626",
        border: "1.5px solid #fca5a5",
        borderRadius: 8,
      };
    }

    return {
      background: "#f9fafb",
      color: "#9ca3af",
      border: "1.5px dashed #d1d5db",
      borderRadius: 8,
    };
  };

  return (
    <div className="mt-4 overflow-hidden rounded-[20px] border border-[#e5e7eb] bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)] animate-[slideDown_0.26s_cubic-bezier(0.16,1,0.3,1)]">
      <style>{`
        @keyframes slideDown {
          from { opacity:0; transform:translateY(-8px) }
          to { opacity:1; transform:translateY(0) }
        }
      `}</style>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f3f4f6] px-5 py-6">
        <div className="flex items-center gap-2.5">
          <div className="h-[58px] w-1 shrink-0 rounded bg-[#4DB990] mr-0.75" />
          <div>
            <p className="text-[1.12rem] font-bold text-[#111827] mb-1.25">{course.name}</p>
            <p className="text-[0.88rem] font-medium text-slate-400">
              {course.code} · Attendance breakdown
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="rounded-full border border-[#e5e7eb] bg-[#f3f4f6] px-4 py-1 text-[0.9rem] font-bold text-[#374151]">
            {course.attendance}% overall
          </span>
          <button
            onClick={onClose}
            className="flex h-[33px] w-[33px] items-center justify-center rounded-full border border-[#e5e7eb] bg-[#f9fafb]"
          >
            <X size={18} className="text-slate-500" />
          </button>
        </div>
      </div>

      <div className="grid border-b border-[#f3f4f6] md:grid-cols-3">
        {[
          {
            label: "Total classes",
            value: monthTotal,
            sub: "this month",
            Icon: BookOpen,
            iconBg: "bg-[#f3f4f6]",
            iconColor: "text-[#374151]",
          },
          {
            label: "Present",
            value: monthPresent,
            sub: "classes attended",
            Icon: CheckCircle2,
            iconBg: "bg-[#f0fdf4]",
            iconColor: "text-[#16a34a]",
          },
          {
            label: "Absent",
            value: monthAbsent,
            sub: "classes missed",
            Icon: XCircle,
            iconBg: "bg-[#fef2f2]",
            iconColor: "text-[#dc2626]",
          },
        ].map(({ label, value, sub, Icon, iconBg, iconColor }, i) => (
          <div
            key={label}
            className={`px-[18px] py-4 ${
              i < 2 ? "md:border-r md:border-[#f3f4f6]" : ""
            }`}
          >
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[0.95rem] font-semibold text-slate-500">
                {label}
              </span>
              <div
                className={`flex h-7.5 w-7.5 items-center justify-center rounded-lg ${iconBg}`}
              >
                <Icon size={14} className={iconColor} />
              </div>
            </div>
            <p className="text-[1.8rem] font-bold leading-none text-[#111827]">
              {value}
            </p>
            <p className="mt-[5px] text-[0.88rem] font-medium text-slate-400">
              {sub}
            </p>
          </div>
        ))}
      </div>

      <div className="px-5 py-[18px]">
        <div className="mb-[24px] flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[1.2rem] font-bold text-[#111827] mb-1">
              {MONTHS[viewMonth]} {viewYear}
            </p>
            <p className="text-[0.9rem] font-medium text-slate-400">
              {monthPresent} present · {monthAbsent} absent
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-2.5 mt-0.5">
              {[
                { bg: "bg-[#f0fdf4]", bd: "border-[#16a34a]", label: "Present" },
                { bg: "bg-[#fef2f2]", bd: "border-[#fca5a5]", label: "Absent" },
                { bg: "bg-[#f9fafb]", bd: "border-[#e5e7eb]", label: "No class" },
              ].map(({ bg, bd, label }) => (
                <span
                  key={label}
                  className="flex items-center gap-2.5 text-[0.9rem] font-medium text-slate-500"
                >
                  <span
                    className={`inline-block h-[9px] w-[9px] shrink-0 rounded-[3px] border-[1.5px] ${bg} ${bd}`}
                  />
                  {label}
                </span>
              ))}
            </div>

            <div className="flex gap-[5px]">
              <button
                onClick={prevMonth}
                className="flex h-[30px] w-[30px] items-center justify-center rounded-lg border border-[#e5e7eb] bg-white hover:bg-gray-100"
              >
                <ChevronLeft size={14} className="text-slate-500" />
              </button>
              <button
                onClick={nextMonth}
                className="flex h-[30px] w-[30px] items-center justify-center rounded-lg border border-[#e5e7eb] bg-white hover:bg-gray-100"
              >
                <ChevronRight size={14} className="text-slate-500" />
              </button>
            </div>
          </div>
        </div>

        <div className="mb-[5px] grid grid-cols-7 gap-[5px]">
          {DAYS_FULL.map((d) => (
            <div
              key={d}
              className="text-center text-[0.85rem] font-bold tracking-[0.05em] text-[#d1d5db]"
            >
              {d}
            </div>
          ))}
        </div>

        <div
          ref={gridRef}
          className="grid grid-cols-7 gap-[5px]"
          style={{ gridAutoRows: `${cellPx}px` }}
        >
          {cells.map((cell, i) => (
            <div
              key={i}
              className="flex w-full flex-col items-center justify-center text-[0.88rem]"
              style={{
                height: `${cellPx}px`,
                fontWeight: cell?.isClassDay ? 700 : 400,
                ...cellStyle(cell),
              }}
            >
              {cell && (
                <>
                  <span className="leading-none">{cell.day}</span>
                  {cell.isClassDay && cell.status === "present" && (
                    <span className="mt-[3px] text-[0.52rem] font-bold opacity-85">
                      ✓
                    </span>
                  )}
                  {cell.isClassDay && cell.status === "absent" && (
                    <span className="mt-[3px] text-[0.52rem] font-bold text-[#dc2626]">
                      ✗
                    </span>
                  )}
                </>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-5 rounded-[14px] border border-[#e5e7eb] bg-[#f9fafb] px-5 py-4">
          <Gauge pct={attendancePct} />

          <div className="min-w-[180px] flex-1">
            <div className="mb-1.5 flex justify-between">
              <span className="text-[0.92rem] font-semibold text-[#374151] mb-1">
                Attendance rate
              </span>
              <span className="text-[0.9rem] font-bold text-[#111827] mb-1">
                {course.attendance}%
              </span>
            </div>

            <div className="mb-[14px] h-[7px] rounded-full bg-[#e5e7eb]">
              <div
                className="h-[7px] rounded-full transition-all duration-500"
                style={{
                  width: `${course.attendance}%`,
                  background:
                    course.attendance >= 75
                      ? "#05100E"
                      : course.attendance >= 50
                      ? "#6b7280"
                      : "#dc2626",
                }}
              />
            </div>

            <div className="flex min-w-[180px] flex-1 flex-wrap gap-[10px]">
              {[
                {
                  Icon: CheckCircle2,
                  color: "text-[#16a34a]",
                  bg: "bg-[#f0fdf4]",
                  bd: "border-[#bbf7d0]",
                  label: "Present",
                  count: presentCount,
                },
                {
                  Icon: XCircle,
                  color: "text-[#dc2626]",
                  bg: "bg-[#fef2f2]",
                  bd: "border-[#fecaca]",
                  label: "Absent",
                  count: absentCount,
                },
              ].map(({ Icon, color, bg, bd, label, count }) => (
                <div
                  key={label}
                  className={`flex flex-1 items-center justify-between rounded-[10px] border px-[13px] py-[9px] ${bg} ${bd}`}
                >
                  <div className="flex items-center gap-[7px]">
                    <Icon size={16} className={color} />
                    <span className="text-[0.9rem] font-semibold text-[#374151]">
                      {label}
                    </span>
                  </div>
                  <span className="text-base font-bold text-[#111827]">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const CourseCard = ({ course, isActive, onToggle }) => {
  return (
    <div className="flex w-full flex-col rounded-[14px] border border-[#e5e7eb] border-l-[3px] border-l-[#4DB990] bg-white px-[18px] pb-5.5 pt-[18px] shadow-[0_1px_4px_rgba(0,0,0,0.04)] transition-shadow duration-200 hover:shadow-[0_4px_20px_rgba(0,0,0,0.09)]">
      {/* Top row */}
      <div className="mb-3 flex items-start justify-between gap-3">
        <h4 className="py-2 text-[1.2rem] font-bold leading-[1.35] text-[#111827]">
          {course.name}
        </h4>

        <div className="py-2 shrink-0 rounded-md bg-[#EEF7F3] px-2.5 py-1 text-[0.73rem] font-bold tracking-[0.06em] text-[#108465]">
          {course.code}
        </div>
      </div>

      {/* Meta */}
      <div className="mb-4 flex flex-1 flex-col gap-[7px]">
        <div className="flex items-center gap-[7px] text-[0.9rem] text-slate-500">
          <User size={18} className="shrink-0 text-[#d1d5db] mr-0.5" />
          <span>{course.instructor}</span>
        </div>

        <div className="flex items-center gap-[7px] text-[0.9rem] text-slate-500">
          <ShieldCheck size={18} className="shrink-0 text-[#d1d5db] mr-0.5" />
          <span>Biometric attendance enabled</span>
        </div>
      </div>

      {/* Attendance */}
      <div className="mt-2 mb-[7px] flex items-center justify-between">
        <span className="text-[0.9rem] font-medium text-slate-500">
          Attendance
        </span>
        <span
          className="rounded-full px-[9px] py-[2px] mb-1 text-[0.82rem] font-bold"
          style={{
            background: course.attendance >= 75 ? "#f0fdf4" : "#fef2f2",
            color: course.attendance >= 75 ? "#16a34a" : "#dc2626",
            border:
              "1px solid " + (course.attendance >= 75 ? "#bbf7d0" : "#fecaca"),
          }}
        >
          {course.attendance}%
        </span>
      </div>

      <div className="h-[5px] rounded-full bg-[#f3f4f6]">
        <div
          className="h-[5px] rounded-full transition-all duration-500"
          style={{
            width: `${course.attendance}%`,
            background: "#05100E",
          }}
        />
      </div>

      {/* Buttons only trigger expand */}
      <div className="mt-6 flex gap-2">
        <button
          onClick={onToggle}
          className="flex-1 rounded-[9px] border border-[#e5e7eb] bg-white px-3 py-2 text-[0.82rem] font-semibold text-slate-500"
        >
          History
        </button>
        <button
          onClick={onToggle}
          className="flex-1 rounded-[9px] border border-[#111827] bg-[#05100E] px-3 py-2 text-[0.9rem] font-bold text-white"
        >
          {isActive ? "Hide Details" : "View Details"}
        </button>
      </div>
    </div>
  );
};

const StudentCourses = ({ courses, view, setView }) => {
  const [expanded, setExpanded] = useState(null);

  const toggle = (code) => {
    setExpanded((prev) => (prev === code ? null : code));
  };

  return (
    <div className="rounded-3xl border border-[#4DB990]/10 bg-white p-4 shadow-[0_10px_35px_rgba(5,16,14,0.06)] sm:p-7">
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3 ml-.95">
          <h3 className="text-[1.75rem] font-bold tracking-tight text-[#05100E]">
            My Courses
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button className="flex items-center gap-2 rounded-2xl border border-[#4DB990]/15 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-[#B5EACB]/10">
            Spring 2024
            <ChevronDown size={15} />
          </button>

          <button
            onClick={() => setView("grid")}
            className={`flex h-11 w-11 items-center justify-center rounded-2xl border shadow-sm transition ${
              view === "grid"
                ? "border-[#4DB990]/20 bg-[#EEF8F4] text-[#108465]"
                : "border-[#4DB990]/15 bg-white text-slate-500"
            }`}
          >
            <Grid2X2 size={16} />
          </button>
        </div>
      </div>

      <div className="grid gap-[14px] grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => (
          <CourseCard
            key={course.code}
            course={course}
            isActive={expanded === course.code}
            onToggle={() => toggle(course.code)}
          />
        ))}
      </div>

      {expanded &&
        (() => {
          const course = courses.find((c) => c.code === expanded);
          return course ? (
            <CourseDetail
              key={expanded}
              course={course}
              onClose={() => setExpanded(null)}
            />
          ) : null;
        })()}
    </div>
  );
};

export default StudentCourses;