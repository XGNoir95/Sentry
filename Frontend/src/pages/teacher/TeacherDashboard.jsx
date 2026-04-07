import React, { useState, useEffect, useRef } from "react";
import {
  BookOpen, Users, FileWarning, TrendingUp,
  Search, Plus, Hash, Clock, ShieldCheck, ChevronDown,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { teacherAPI } from "../../services/api";

/* ── Count-up hook ───────────────────────────────────────────────────────── */
const useCountUp = (target, duration = 1200, suffix = "") => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let raf, start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const t = Math.min((ts - start) / duration, 1);
      setVal(Math.round((1 - Math.pow(1 - t, 3)) * target));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return suffix ? `${val}${suffix}` : val;
};

/* ── Stat Card ────────────────────────────────────────────────────────────── */
const StatCard = ({ label, rawValue, suffix, sub, Icon, accent, iconBg, alert }) => {
  const animated = useCountUp(rawValue, 1200, suffix);
  return (
    <div className="flex flex-col justify-between rounded-[14px] border border-[#e5e7eb] bg-white px-[18px] py-[16px] shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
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
        <div className="flex items-end gap-2">
          <p className="text-[2rem] font-bold leading-none tracking-tight text-[#111827]">
            {animated}
          </p>
          {alert && (
            <span className="mb-[3px] rounded-full bg-[#fef2f2] px-2 py-0.5 text-[0.72rem] font-bold text-[#dc2626]">
              {alert}
            </span>
          )}
        </div>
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

/* ── Animated Line Chart ─────────────────────────────────────────────────── */
const AttendanceChart = ({ data }) => {
  const [progress, setProgress] = useState(0);
  const svgRef = useRef(null);
  const [w, setW] = useState(600);
  const H = 220;

  useEffect(() => {
    const measure = () => {
      if (svgRef.current?.parentElement)
        setW(svgRef.current.parentElement.offsetWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (svgRef.current?.parentElement) ro.observe(svgRef.current.parentElement);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    let raf, start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const t = Math.min((ts - start) / 1600, 1);
      setProgress(1 - Math.pow(1 - t, 3));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const PAD = { top: 24, right: 20, bottom: 36, left: 44 };
  const chartW = w - PAD.left - PAD.right;
  const chartH = H - PAD.top - PAD.bottom;
  const minV = 60, maxV = 100;

  const toX = (i) => PAD.left + (i / (data.length - 1)) * chartW;
  const toY = (v) => PAD.top + chartH - ((v - minV) / (maxV - minV)) * chartH;

  const points = data.map((d, i) => ({ x: toX(i), y: toY(d.value) }));

  const pathD = points.reduce((acc, p, i) => {
    if (i === 0) return `M ${p.x},${p.y}`;
    const prev = points[i - 1];
    const cpX = (prev.x + p.x) / 2;
    return acc + ` C ${cpX},${prev.y} ${cpX},${p.y} ${p.x},${p.y}`;
  }, "");

  const areaD =
    pathD +
    ` L ${points[points.length - 1].x},${PAD.top + chartH}` +
    ` L ${points[0].x},${PAD.top + chartH} Z`;

  const yTicks = [60, 70, 80, 90, 100];
  const clipW = chartW * progress;

  return (
    <svg
      ref={svgRef}
      width="100%"
      height={H}
      viewBox={`0 0 ${w} ${H}`}
      className="overflow-visible"
    >
      <defs>
        <linearGradient id="tAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4DB990" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#4DB990" stopOpacity="0.01" />
        </linearGradient>
        <clipPath id="tLineClip">
          <rect x={PAD.left} y={0} width={clipW} height={H} />
        </clipPath>
      </defs>

      {yTicks.map((tick) => {
        const y = toY(tick);
        return (
          <g key={tick}>
            <line
              x1={PAD.left} x2={w - PAD.right} y1={y} y2={y}
              stroke="#f3f4f6" strokeWidth={1} strokeDasharray="4 4"
            />
            <text
              x={PAD.left - 8} y={y + 4}
              textAnchor="end" fontSize={11} fill="#9ca3af"
              fontFamily="DM Sans, sans-serif"
            >
              {tick}%
            </text>
          </g>
        );
      })}

      {data.map((d, i) => (
        <text
          key={i} x={toX(i)} y={H - 6}
          textAnchor="middle" fontSize={11} fill="#9ca3af"
          fontFamily="DM Sans, sans-serif"
        >
          {d.day}
        </text>
      ))}

      <path d={areaD} fill="url(#tAreaGrad)" clipPath="url(#tLineClip)" />
      <path
        d={pathD} fill="none"
        stroke="#4DB990" strokeWidth={2.5}
        strokeLinecap="round" strokeLinejoin="round"
        clipPath="url(#tLineClip)"
      />

      {points.map((p, i) =>
        p.x <= PAD.left + clipW ? (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={5} fill="white" stroke="#4DB990" strokeWidth={2} />
            <text
              x={p.x} y={p.y - 10}
              textAnchor="middle" fontSize={10} fill="#374151"
              fontWeight="700" fontFamily="DM Sans, sans-serif"
            >
              {data[i].value}%
            </text>
          </g>
        ) : null
      )}
    </svg>
  );
};

/* ── Chart Panel ─────────────────────────────────────────────────────────── */
const TrendPanel = () => {
  const [filter, setFilter] = useState("All Courses");
  const filters = ["All Courses"];

  const chartData = [
    { day: "Mon", value: 89 },
    { day: "Tue", value: 88 },
    { day: "Wed", value: 94 },
    { day: "Thu", value: 85 },
    { day: "Fri", value: 90 },
  ];

  return (
    <div className="flex lg:w-1/2 flex-col">
      <div className="flex w-full flex-col rounded-[14px] border border-[#e5e7eb] bg-[#f9fafb] p-5 h-full">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[0.86rem] font-semibold uppercase tracking-[0.1em] text-slate-400">
              Weekly Attendance Trend
            </p>
            <p className="mt-0.5 text-[0.82rem] font-medium text-slate-400">
              Average across all sessions
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {filters.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1 text-[0.75rem] font-bold transition-all duration-150 ${filter === f
                    ? "bg-[#05100E] text-white"
                    : "border border-[#e5e7eb] bg-white text-slate-500 hover:bg-[#f3f4f6]"
                  }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 min-h-0">
          <AttendanceChart data={chartData} />
        </div>

        <div className="mt-3 flex items-center gap-5 text-[0.9rem] font-medium text-slate-500">
          <span className="flex items-center gap-2">
            <span className="inline-block h-[9px] w-[9px] rounded-[3px] bg-[#f0fdf4] border border-[#16a34a]" />
            High — 94%
          </span>
          <span className="flex items-center gap-2">
            <span className="inline-block h-[9px] w-[9px] rounded-[3px] bg-[#fef2f2] border border-[#fca5a5]" />
            Low — 85%
          </span>
        </div>
      </div>
    </div>
  );
};

/* ── Main Dashboard ──────────────────────────────────────────────────────── */
const TeacherDashboard = ({ refreshKey = 0, onDataChange, searchQuery, setSearchQuery }) => {
  const { user } = useAuth();
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [selectedDays, setSelectedDays] = useState([]);
  const scheduleRef = useRef(null);

  // API state
  const [classes, setClasses] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [courseName, setCourseName] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [createLoading, setCreateLoading] = useState(false);
  const [createMsg, setCreateMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    const handler = (e) => {
      if (scheduleRef.current && !scheduleRef.current.contains(e.target))
        setScheduleOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Fetch classes + stats
  const fetchData = async () => {
    try {
      const [classRes, statsRes] = await Promise.all([
        teacherAPI.getClasses(),
        teacherAPI.getStats(),
      ]);
      setClasses(classRes.data.data.classes || []);
      setStats(statsRes.data.data);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [refreshKey]);

  const toggleDay = (day) => {
    const order = ["Sun", "Mon", "Tue", "Wed", "Thu"];
    setSelectedDays((prev) => {
      const next = prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day];
      return order.filter((d) => next.includes(d));
    });
  };

  const handleCreateCourse = async () => {
    if (!courseName.trim() || !courseCode.trim()) {
      setCreateMsg({ type: "error", text: "Course name and code are required." });
      return;
    }
    setCreateLoading(true);
    setCreateMsg({ type: "", text: "" });
    try {
      const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4 };
      await teacherAPI.createClass({
        class_name: courseName.trim(),
        class_code: courseCode.trim(),
        schedule: selectedDays.length ? selectedDays.join(", ") : "",
        scheduleDays: selectedDays.map((d) => dayMap[d]).filter((d) => d !== undefined),
      });
      setCreateMsg({ type: "success", text: "Course created successfully!" });
      setCourseName("");
      setCourseCode("");
      setSelectedDays([]);
      // Refresh this component + notify siblings
      await fetchData();
      onDataChange?.();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to create course.";
      setCreateMsg({ type: "error", text: msg });
    } finally {
      setCreateLoading(false);
    }
  };

  // Use real stats from the API
  const totalStudents = stats?.totalStudents || classes.reduce((s, c) => s + (c.students?.length || 0), 0);
  const avgAttendance = stats?.avgAttendance || 0;
  const atRiskCount = stats?.totalAtRisk || 0;

  const displayName = user?.name || "Teacher";

  const statCards = [
    {
      label: "Active Courses",
      rawValue: classes.length,
      suffix: "",
      sub: "This semester",
      Icon: BookOpen,
      accent: "#16a34a",
      iconBg: "#EEF7F3",
    },
    {
      label: "Total Students",
      rawValue: totalStudents,
      suffix: "",
      sub: "Enrolled across courses",
      Icon: Users,
      accent: "#4DB990",
      iconBg: "#f0fdf4",
    },
    {
      label: "Students at Risk",
      rawValue: atRiskCount,
      suffix: "",
      sub: "Below 75% attendance",
      Icon: FileWarning,
      accent: "#dc2626",
      iconBg: "#fef2f2",
      alert: atRiskCount > 0 ? "Action Needed" : undefined,
    },
    {
      label: "Avg. Attendance",
      rawValue: avgAttendance,
      suffix: "%",
      sub: "Across all courses",
      Icon: TrendingUp,
      accent: "#05100E",
      iconBg: "#f3f4f6",
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#e5e7eb] border-t-[#4DB990]" />
      </div>
    );
  }

  const today = new Date();
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const dateStr = `${dayNames[today.getDay()]}, ${monthNames[today.getMonth()]} ${today.getDate()} · ${today.getFullYear()}`;

  return (
    <>
      {/* ── Header ── */}
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-[0.82rem] font-bold uppercase tracking-[0.08em] text-slate-400 mb-1">
            {dateStr}
          </p>
          <h1 className="mt-2 text-[1.75rem] font-bold tracking-tight text-[#05100E]">
            Teacher Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-2.5 rounded-[14px] border border-[#e5e7eb] bg-white px-4 py-3 mb-2 shadow-[0_1px_4px_rgba(0,0,0,0.04)] w-full md:w-[340px]">
          <Search size={16} className="shrink-0 text-[#9ca3af]" />
          <input
            type="text"
            placeholder="Search students, courses..."
            value={searchQuery || ""}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-[0.9rem] text-slate-700 outline-none placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* ── Welcome card: stat grid (left) + trend chart (right) ── */}
      <div className="mb-6 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_340px] 2xl:grid-cols-[minmax(0,1fr)_420px]">

        {/* Main card */}
        <div className="rounded-3xl border border-[#e5e7eb] bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:p-6">
          <h2 className="text-[1.75rem] font-bold tracking-tight text-[#111827]">
            Welcome back, {displayName}!
          </h2>
          <p className="mt-1 text-[1.15rem] text-slate-400">
            Here's your attendance overview for this semester.
          </p>

          <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-stretch">
            <div className="grid grid-cols-2 gap-3 lg:w-1/2">
              {statCards.map((card) => (
                <StatCard key={card.label} {...card} />
              ))}
            </div>

            <div className="hidden w-px bg-[#f3f4f6] lg:block" />

            <TrendPanel />
          </div>
        </div>

        {/* Create Course card */}
        <div className="flex flex-col rounded-3xl border border-[#e5e7eb] bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <div className="mb-4 flex items-center gap-2">
            <Plus size={22} className="text-[#108465]" />
            <span className="text-[1.2rem] font-bold text-[#111827]">Create Course</span>
          </div>

          <div className="flex flex-1 flex-col justify-between rounded-[14px] border border-[#e5e7eb] bg-[#f9fafb] p-4">
            <div>
              <div className="mb-5 lg:mb-3 flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#05100E] text-white">
                <ShieldCheck size={18} />
              </div>

              <h3 className="lg:text-[1.06rem] text-[1.14rem] font-bold text-[#111827]">
                Set up a new class
              </h3>
              <p className="mt-2 lg:text-[0.9rem] text-[1rem] leading-[1.65] text-slate-400">
                Create a course, generate an enrollment code, and let students join instantly.
              </p>
              <p className="lg:text-[0.9rem] text-[1rem] leading-[1.65] text-slate-400">
                Students will use a code like{" "}
                <span className="rounded-[6px] bg-[#EEF7F3] px-1.5 py-0.5 font-mono text-[0.83rem] text-[#108465]">
                  CS301-24
                </span>{" "}
                to join.
              </p>

              <div className="mt-5 flex flex-col gap-3">
                <div>
                  <label className="mb-1 block text-[0.72rem] font-bold uppercase tracking-[0.1em] text-slate-400">
                    Course Name
                  </label>
                  <input
                    type="text"
                    value={courseName}
                    onChange={(e) => setCourseName(e.target.value)}
                    placeholder="e.g. Data Structures & Algorithms"
                    className="w-full rounded-[10px] border border-[#e5e7eb] bg-white px-4 py-2.5 text-[0.9rem] font-medium text-slate-700 outline-none transition focus:border-[#4DB990] focus:ring-2 focus:ring-[#4DB990]/20"
                  />
                </div>

                <div className="grid grid-cols-[0.9fr_1.7fr] gap-2">
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-[0.72rem] font-bold uppercase tracking-[0.1em] text-slate-400">
                      <Hash size={10} /> Code
                    </label>
                    <input
                      type="text"
                      value={courseCode}
                      onChange={(e) => setCourseCode(e.target.value)}
                      placeholder="CS301-24"
                      className="w-full rounded-[10px] border border-[#e5e7eb] bg-white px-3 py-2.5 font-mono text-[0.88rem] text-slate-700 outline-none transition focus:border-[#4DB990] focus:ring-2 focus:ring-[#4DB990]/20"
                    />
                  </div>

                  <div>
                    <label className="mb-1 flex items-center gap-1 text-[0.72rem] font-bold uppercase tracking-[0.1em] text-slate-400">
                      <Clock size={10} /> Schedule
                    </label>

                    <div className="relative" ref={scheduleRef}>
                      <button
                        type="button"
                        onClick={() => setScheduleOpen((o) => !o)}
                        className={`w-full rounded-[10px] border bg-white px-3 py-2.5 text-[0.88rem] text-left flex items-center justify-between outline-none transition
                          ${scheduleOpen
                            ? "border-[#4DB990] ring-2 ring-[#4DB990]/20"
                            : "border-[#e5e7eb]"
                          }`}
                      >
                        <span className={selectedDays.length ? "text-slate-700" : "text-slate-400"}>
                          {selectedDays.length ? selectedDays.join(", ") : "Select days..."}
                        </span>
                        <ChevronDown
                          size={13}
                          className={`text-slate-400 transition-transform duration-200 ${scheduleOpen ? "rotate-180" : ""}`}
                        />
                      </button>

                      {scheduleOpen && (
                        <div className="absolute top-[calc(100%+6px)] left-0 right-0 z-50 rounded-[10px] border border-[#e5e7eb] bg-white p-2 shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
                          <div className="grid grid-cols-5 gap-1">
                            {["Sun", "Mon", "Tue", "Wed", "Thu"].map((day) => (
                              <button
                                key={day}
                                type="button"
                                onClick={() => toggleDay(day)}
                                className={`rounded-[8px] border py-2 text-[0.65rem] font-bold transition-all duration-150
                                  ${selectedDays.includes(day)
                                    ? "bg-[#05100E] border-[#05100E] text-white"
                                    : "border-[#e5e7eb] bg-[#f9fafb] text-slate-500 hover:border-[#4DB990] hover:text-[#4DB990] hover:bg-[#f0fdf9]"
                                  }`}
                              >
                                {day}
                              </button>
                            ))}
                          </div>
                          <div className="mt-2 flex items-center justify-between px-0.5">
                            <span className="text-[0.7rem] text-slate-400">
                              {selectedDays.length
                                ? `${selectedDays.length} day${selectedDays.length > 1 ? "s" : ""} selected`
                                : "No days selected"}
                            </span>
                            <button
                              type="button"
                              onClick={() => setScheduleOpen(false)}
                              className="text-[0.7rem] font-bold text-[#4DB990] hover:text-[#108465] transition-colors"
                            >
                              Done ✓
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="biometric"
                    defaultChecked
                    className="h-4 w-4 border-[#d1d5db] text-[#4DB990] focus:ring-[#4DB990]"
                  />
                  <label htmlFor="biometric" className="text-[0.85rem] text-slate-400">
                    Enable{" "}
                    <span className="font-semibold text-[#4DB990]">Biometric Attendance</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Create messages */}
          {createMsg.text && (
            <div className={`mt-3 rounded-lg px-3 py-2 text-sm font-medium ${createMsg.type === "success"
                ? "bg-green-50 text-green-700 border border-green-200"
                : "bg-red-50 text-red-600 border border-red-200"
              }`}>
              {createMsg.text}
            </div>
          )}

          <button
            onClick={handleCreateCourse}
            disabled={createLoading}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#05100E] px-4 py-3 text-[1rem] font-bold text-white transition hover:bg-[#1f2937] lg:text-[0.9rem] disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {createLoading ? (
              <><Loader2 size={18} className="animate-spin" /> Creating…</>
            ) : (
              <><Plus size={18} /> Create Course</>
            )}
          </button>
        </div>

      </div>
    </>
  );
};

export default TeacherDashboard;