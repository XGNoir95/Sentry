import React, { useState, useEffect } from "react";
import {
  Search,
  Plus,
  KeyRound,
  BookOpen,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { studentAPI } from "../../services/api";

/* ── Animated SVG Donut ──────────────────────────────────────────────────── */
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

  const SIZE = 200, SW = 16;
  const R = (SIZE - SW) / 2 - 2;
  const CX = SIZE / 2, CY = SIZE / 2;
  const CIRC = 2 * Math.PI * R;
  const presentOffset = CIRC * (1 - pct / 100);
  const tipAngleRad = ((pct / 100) * 360 - 90) * (Math.PI / 180);
  const tipX = CX + R * Math.cos(tipAngleRad);
  const tipY = CY + R * Math.sin(tipAngleRad);
  const displayPct = Math.round(pct);

  return (
    <div className="relative" style={{ width: SIZE, height: SIZE }}>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#f3f4f6" strokeWidth={SW} />
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#ced3db" strokeWidth={SW}
          strokeDasharray={CIRC} strokeDashoffset={0}
          transform={`rotate(-90 ${CX} ${CY})`} strokeLinecap="butt" />
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="#05100E" strokeWidth={SW}
          strokeDasharray={CIRC} strokeDashoffset={presentOffset}
          transform={`rotate(-90 ${CX} ${CY})`} strokeLinecap="butt" />
        <circle cx={CX} cy={CY - R} r={SW / 2} fill="white" />
        {pct > 2 && <circle cx={tipX} cy={tipY} r={SW / 2 - 1} fill="white" />}
        {pct > 2 && <circle cx={tipX} cy={tipY} r={SW / 2 - 4} fill="#111827" />}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[1.9rem] font-bold leading-none tracking-tight text-[#111827]">
          {displayPct}%
        </span>
        <span className="mt-2 text-[0.9rem] font-medium text-slate-400">Attendance</span>
      </div>
    </div>
  );
};

/* ── Count-up hook ───────────────────────────────────────────────────────── */
const useCountUp = (target, duration = 1200, suffix = "") => {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let rafId, start = null;
    const step = (ts) => {
      if (!start) start = ts;
      const t = Math.min((ts - start) / duration, 1);
      setVal(Math.round((1 - Math.pow(1 - t, 3)) * target));
      if (t < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);
  return suffix ? `${val}${suffix}` : val;
};

/* ── Stat Card ───────────────────────────────────────────────────────────── */
const StatCard = ({ label, rawValue, suffix, sub, Icon, accent, bg, border, iconBg }) => {
  const animated = useCountUp(rawValue, 1200, suffix);
  return (
    <div className="flex flex-col justify-between rounded-[14px] border bg-white px-[18px] py-[16px] shadow-[0_1px_4px_rgba(0,0,0,0.04)]"
      style={{ borderColor: border, background: bg }}>
      <div className="p-1 mb-3 flex items-center justify-between">
        <span className="text-[0.85rem] font-semibold uppercase tracking-[0.08em] text-slate-400">{label}</span>
        <div className="flex h-[30px] w-[30px] items-center justify-center rounded-[8px]" style={{ background: iconBg }}>
          <Icon size={15} color={accent} strokeWidth={2.2} />
        </div>
      </div>
      <div>
        <p className="text-[2rem] font-bold leading-none tracking-tight" style={{ color: "#111827" }}>{animated}</p>
        <p className="mt-[8px] text-[0.9rem] font-medium text-slate-400">{sub}</p>
      </div>
      <div className="mt-3 h-[4px] rounded-full bg-[#f3f4f6]">
        <div className="h-[4px] rounded-full transition-all duration-700"
          style={{ width: suffix === "%" ? `${rawValue}%` : "60%", background: accent }} />
      </div>
    </div>
  );
};

/* ── StudentDashboard ────────────────────────────────────────────────────── */
const StudentDashboard = ({ refreshKey = 0, onDataChange, searchQuery, setSearchQuery }) => {
  const { user } = useAuth();
  const [dashData, setDashData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [classCode, setClassCode] = useState("");
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinMsg, setJoinMsg] = useState({ type: "", text: "" });
  const [agreeTerms, setAgreeTerms] = useState(false);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await studentAPI.getDashboard();
        setDashData(res.data.data);
      } catch (err) {
        console.error("Failed to fetch dashboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [refreshKey]);

  const handleJoinClass = async () => {
    if (!classCode.trim()) {
      setJoinMsg({ type: "error", text: "Please enter a class code." });
      return;
    }
    setJoinLoading(true);
    setJoinMsg({ type: "", text: "" });
    try {
      const res = await studentAPI.joinClass(classCode.trim());
      setJoinMsg({ type: "success", text: res.data.message || "Successfully joined class!" });
      setClassCode("");
      // Refresh dashboard data + notify siblings (courses list)
      const dashRes = await studentAPI.getDashboard();
      setDashData(dashRes.data.data);
      onDataChange?.();
    } catch (err) {
      const msg = err.response?.data?.message || "Failed to join class.";
      setJoinMsg({ type: "error", text: msg });
    } finally {
      setJoinLoading(false);
    }
  };

  const stats = dashData?.stats || { enrolledCourses: 0, overallAttendance: 0, presentSessions: 0, absentSessions: 0 };
  const displayName = user?.name?.split(" ")[0] || "Student";

  const statCards = [
    { label: "Enrolled",      rawValue: stats.enrolledCourses,  suffix: "", sub: "Active courses",     Icon: BookOpen,    accent: "#16a34a", bg: "#ffffff", border: "#e5e7eb", iconBg: "#EEF7F3" },
    { label: "Overall Attd.", rawValue: stats.overallAttendance, suffix: "%", sub: "This semester",     Icon: TrendingUp,  accent: "#05100E", bg: "#ffffff", border: "#e5e7eb", iconBg: "#f3f4f6" },
    { label: "Present",       rawValue: stats.presentSessions,  suffix: "", sub: "Sessions attended",  Icon: CheckCircle2,accent: "#16a34a", bg: "#ffffff", border: "#e5e7eb", iconBg: "#f0fdf4" },
    { label: "Absences",      rawValue: stats.absentSessions,   suffix: "", sub: "Sessions missed",    Icon: XCircle,     accent: "#dc2626", bg: "#ffffff", border: "#e5e7eb", iconBg: "#fef2f2" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#e5e7eb] border-t-[#4DB990]" />
      </div>
    );
  }

  return (
    <>
      {/* ── Header ── */}
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="mt-2 text-[1.75rem] font-bold tracking-tight text-[#05100E]">
          Student Dashboard
        </h1>
        <div className="flex items-center gap-2.5 rounded-[14px] border border-[#e5e7eb] bg-white px-4 py-3 mb-2 shadow-[0_1px_4px_rgba(0,0,0,0.04)] w-full md:w-[340px]">
          <Search size={16} className="shrink-0 text-[#9ca3af]" />
          <input type="text" placeholder="Search courses, instructors..."
            value={searchQuery || ""}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-[0.9rem] text-slate-700 outline-none placeholder:text-slate-400" />
        </div>
      </div>

      {/* ── Welcome + Stats + Donut ── */}
      <div className="mb-6 grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">

        {/* Left card */}
        <div className="rounded-3xl border border-[#e5e7eb] bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:p-6">
          <h2 className="text-[1.75rem] font-bold tracking-tight text-[#111827]">Welcome back, {displayName}!</h2>
          <p className="mt-1 text-[1.15rem] text-slate-400">Here's your attendance overview for this semester.</p>

          <div className="mt-5 flex flex-col gap-5 lg:flex-row lg:items-stretch">
            <div className="grid grid-cols-2 gap-3 lg:w-1/2">
              {statCards.map((card) => <StatCard key={card.label} {...card} />)}
            </div>

            <div className="hidden w-px bg-[#f3f4f6] lg:block" />

            <div className="flex lg:w-1/2">
              <div className="flex w-full flex-col items-center justify-center gap-4 rounded-[14px] border border-[#e5e7eb] bg-[#f9fafb] p-5">
                <p className="self-start text-[0.86rem] font-semibold uppercase tracking-[0.1em] text-slate-400">
                  Attendance Breakdown
                </p>
                <DonutChart targetPct={stats.overallAttendance || 0} />
                <div className="pt-2 flex items-center gap-5 text-[0.94rem] font-medium text-slate-500">
                  <span className="flex items-center gap-2">
                    <span className="inline-block h-[9px] w-[9px] rounded-[3px] bg-[#f0fdf4] border border-[#16a34a]" />
                    Present — {stats.presentSessions}
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="inline-block h-[9px] w-[9px] rounded-[3px] bg-[#fef2f2] border border-[#fca5a5]" />
                    Absent — {stats.absentSessions}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Join Course card */}
        <div className="flex flex-col rounded-3xl border border-[#e5e7eb] bg-white p-5 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
          <div className="mb-4 flex items-center gap-2">
            <Plus size={22} className="text-[#108465]" />
            <span className="text-[1.2rem] font-bold text-[#111827]">Join Course</span>
          </div>
          <div className="flex flex-1 flex-col justify-between rounded-[14px] border border-[#e5e7eb] bg-[#f9fafb] p-4">
            <div>
              <div className="mb-5 lg:mb-3 flex h-11 w-11 items-center justify-center rounded-[10px] bg-[#05100E] text-white">
                <KeyRound size={18} />
              </div>
              <h3 className="lg:text-[1.06rem] text-[1.14rem] font-bold text-[#111827]">Enter class code</h3>
              <p className="mt-2 lg:text-[0.9rem] text-[1rem] leading-[1.65] text-slate-400">
                Ask your instructor for the course code, then join the class instantly.
              </p>
              <p className="lg:text-[0.9rem] text-[1rem] leading-[1.65] text-slate-400">
                A course code looks like{" "}
                <span className="rounded-[6px] bg-[#EEF7F3] px-1.5 py-0.5 font-mono text-[0.83rem] text-[#108465]">CS301-24</span>.
              </p>
              <div className="mt-5 lg:mt-5.5 flex items-center gap-2">
                <input type="checkbox" id="agreeToTerms"
                  checked={agreeTerms}
                  onChange={() => setAgreeTerms(!agreeTerms)}
                  className="h-4 w-4 border-[#d1d5db] text-[#4DB990] focus:ring-[#4DB990]" />
                <label htmlFor="agreeToTerms" className="lg:text-[0.85rem] text-[1rem] text-slate-400">
                  I agree to share my{" "}
                  <span className="font-semibold text-[#4DB990]">Biometric Data.</span>
                </label>
              </div>
            </div>
            <div className="mt-5">
              <label className="mb-1.5 block lg:text-[0.72rem] text-[0.8rem] font-bold uppercase tracking-[0.1em] text-slate-400">
                Course Code
              </label>
              <input type="text" placeholder="e.g. CS301-24"
                value={classCode}
                onChange={(e) => setClassCode(e.target.value)}
                className="w-full rounded-[10px] border border-[#e5e7eb] bg-white px-4 py-3 lg:text-[0.9rem] text-[0.95rem] font-medium text-slate-700 outline-none transition focus:border-[#4DB990] focus:ring-2 focus:ring-[#4DB990]/20" />
            </div>

            {/* Join messages */}
            {joinMsg.text && (
              <div className={`mt-3 rounded-lg px-3 py-2 text-sm font-medium ${
                joinMsg.type === "success"
                  ? "bg-green-50 text-green-700 border border-green-200"
                  : "bg-red-50 text-red-600 border border-red-200"
              }`}>
                {joinMsg.text}
              </div>
            )}
          </div>
          <button
            onClick={handleJoinClass}
            disabled={joinLoading}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#05100E] px-4 py-3 lg:text-[0.9rem] text-[1rem] font-bold text-white transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {joinLoading ? (
              <><Loader2 size={18} className="animate-spin" /> Joining…</>
            ) : (
              <><Plus size={18} /> Join Class</>
            )}
          </button>
        </div>

      </div>
    </>
  );
};

export default StudentDashboard;