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
  Loader2,
  MessageSquare,
  AlertTriangle,
  Clock,
  CalendarDays,
  Megaphone,
} from "lucide-react";
import { studentAPI } from "../../services/api";

const DAYS_FULL = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const ACCENT = "#4DB990";

/* ── Grid-layout offset: Mon=0 convention for the 7-column calendar ── */
const gridDow = (y, m, d) => {
  const i = new Date(y, m, d).getDay(); // 0=Sun
  return i === 0 ? 6 : i - 1;          // Mon=0 … Sun=6
};

/* ── isClassDay uses native getDay (Sun=0) — matches backend scheduleDays ── */
const nativeDow = (y, m, d) => new Date(y, m, d).getDay();

const buildGrid = (year, month, scheduleDays, attendanceMap) => {
  const firstDow = gridDow(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstDow; i++) cells.push(null);

  for (let d = 1; d <= daysInMonth; d++) {
    const dayIdx = nativeDow(year, month, d); // Sun=0, Mon=1, ...
    const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

    // A day is a class day if:
    // 1. It's in the scheduleDays array, OR
    // 2. There's attendance data for this date (covers legacy / missing scheduleDays)
    const hasAttendance = attendanceMap[key] != null;
    const isScheduled = scheduleDays.length > 0 ? scheduleDays.includes(dayIdx) : false;

    cells.push({
      day: d,
      isClassDay: isScheduled || hasAttendance,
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

/* ── Appeal Modal ─────────────────────────────────────────────────────── */
const AppealModal = ({ dateKey, courseName, classId, onClose, onSuccess }) => {
  const [reason, setReason]     = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [success, setSuccess]   = useState(false);
  const [recordId, setRecordId] = useState(null);
  const [fetching, setFetching] = useState(true);

  // Convert Date to local "YYYY-MM-DD" (avoids UTC shift)
  const toLocalDateKey = (d) => {
    const dt = new Date(d);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
  };

  // Fetch the attendance record ID for this date+class
  useEffect(() => {
    const fetchRecord = async () => {
      try {
        const allRes = await studentAPI.getAttendance();
        const records = allRes.data.data.records || [];
        const match = records.find(r => {
          const recDate = toLocalDateKey(r.date);
          const recClassId = r.class?._id || r.class;
          return recDate === dateKey && recClassId === classId && r.status === "absent";
        });
        if (match) {
          setRecordId(match._id);
          setError(""); // Clear any previous error
        } else {
          setError("Could not find the attendance record for this date.");
        }
      } catch {
        setError("Failed to load record details.");
      } finally {
        setFetching(false);
      }
    };
    fetchRecord();
  }, [dateKey, classId]);

  const handleSubmit = async () => {
    if (!reason.trim()) {
      setError("Please provide a reason for your appeal.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await studentAPI.submitAppeal(recordId, reason.trim());
      setSuccess(true);
      setTimeout(() => { onSuccess?.(); onClose(); }, 1200);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit appeal.");
    } finally {
      setLoading(false);
    }
  };

  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  const dateDisplay = new Date(dateKey + "T00:00:00").toLocaleDateString("en-US", {
    weekday: "short", month: "short", day: "numeric", year: "numeric",
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={handleBackdrop}
      style={{ animation: "fadeIn 0.2s ease" }}
    >
      <style>{`
        @keyframes fadeIn { from { opacity:0 } to { opacity:1 } }
        @keyframes slideUp { from { opacity:0; transform:translateY(16px) } to { opacity:1; transform:translateY(0) } }
      `}</style>
      <div
        className="relative w-full max-w-[440px] rounded-[20px] border border-[#e5e7eb] bg-white shadow-[0_24px_64px_rgba(0,0,0,0.18)] flex flex-col overflow-hidden"
        style={{ animation: "slideUp 0.25s cubic-bezier(0.16,1,0.3,1)" }}
      >
        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#f3f4f6] px-6 py-5">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#fef2f2]">
                <AlertTriangle size={14} color="#dc2626" strokeWidth={2} />
              </div>
              <span className="text-[0.82rem] font-bold uppercase tracking-[0.08em] text-slate-400">Appeal Absence</span>
            </div>
            <p className="text-[0.88rem] font-medium text-slate-400 leading-snug">{courseName} · {dateDisplay}</p>
          </div>
          <button onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e5e7eb] bg-[#f9fafb] transition hover:bg-[#f3f4f6]">
            <X size={15} className="text-slate-500" />
          </button>
        </div>

        <div className="px-6 py-5 flex flex-col gap-4">
          {fetching ? (
            <div className="flex flex-col items-center justify-center py-8 gap-2">
              <Loader2 size={24} className="animate-spin text-slate-400" />
              <p className="text-[0.85rem] text-slate-400">Loading record details…</p>
            </div>
          ) : success ? (
            <div className="flex flex-col items-center py-6 gap-2">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f0fdf4]">
                <CheckCircle2 size={28} color="#16a34a" />
              </div>
              <p className="text-[1rem] font-bold text-[#16a34a]">Appeal Submitted!</p>
              <p className="text-[0.85rem] text-slate-400">Your teacher will review it shortly.</p>
            </div>
          ) : (
            <>
              {/* Info banner */}
              <div className="rounded-[10px] bg-[#fffbeb] border border-[#fde68a] px-4 py-2.5 flex items-start gap-2.5">
                <Clock size={14} color="#d97706" className="mt-0.5 shrink-0" />
                <p className="text-[0.82rem] text-[#92400e] leading-relaxed">
                  Your appeal will be reviewed by the instructor. You'll see the status update in your course view.
                </p>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-[0.75rem] font-bold uppercase tracking-[0.09em] text-slate-400">
                  <MessageSquare size={11} /> Reason for Appeal
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain why you believe this absence was marked incorrectly…"
                  rows={4}
                  maxLength={500}
                  className="w-full rounded-[10px] border border-[#e5e7eb] bg-[#f9fafb] px-4 py-2.5 text-[0.9rem] text-slate-700 outline-none transition focus:border-[#4DB990] focus:ring-2 focus:ring-[#4DB990]/20 resize-none"
                />
                <p className="mt-1 text-right text-[0.75rem] text-slate-400">{reason.length}/500</p>
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm font-medium text-red-600">
                  {error}
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={loading || !recordId}
                className="flex w-full items-center justify-center gap-2 rounded-[10px] bg-[#05100E] px-4 py-3 text-[0.92rem] font-bold text-white transition hover:bg-[#1f2937] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <><Loader2 size={16} className="animate-spin" /> Submitting…</>
                ) : (
                  <><MessageSquare size={15} /> Submit Appeal</>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* ── Announcements Modal ─────────────────────────────────────────────────────── */
const AnnouncementsModal = ({ course, onClose }) => {
  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={handleBackdrop}
      style={{ animation: "fadeIn 0.2s ease" }}
    >
      <div
        className="relative w-full max-w-[500px] rounded-[20px] bg-white shadow-2xl flex flex-col overflow-hidden"
        style={{ animation: "slideUp 0.25s cubic-bezier(0.16,1,0.3,1)", maxHeight: "85vh" }}
      >
        <div className="flex items-center justify-between border-b border-[#f3f4f6] px-6 py-5 shrink-0">
          <div>
            <div className="mb-1 flex items-center gap-2 text-[#b45309]">
              <div className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#fffbeb]">
                <Megaphone size={14} />
              </div>
              <span className="text-[0.82rem] font-bold uppercase tracking-[0.08em]">Announcements</span>
            </div>
            <p className="text-[0.88rem] font-bold text-[#111827]">{course.name}</p>
          </div>
          <button onClick={onClose} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 transition"><X size={16} /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-4">
          {course.announcements.length === 0 ? (
            <p className="text-center text-sm text-slate-400 my-8">No announcements yet.</p>
          ) : (
            course.announcements.map((ann, idx) => (
              <div key={idx} className="rounded-[12px] bg-[#f9fafb] border border-[#e5e7eb] p-4 text-left">
                <p className="text-[0.75rem] font-bold text-slate-400 mb-2">
                  {new Date(ann.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} at {new Date(ann.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                <p className="text-[0.9rem] text-slate-700 leading-relaxed whitespace-pre-wrap">{ann.text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/* ── Course Detail (expanded view with calendar) ── */
const CourseDetail = ({ course, onClose, onDataChange }) => {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [cellPx, setCellPx] = useState(44);
  const gridRef = useRef(null);
  const [appealModal, setAppealModal] = useState(null);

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

  const goToToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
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

  const isCurrentMonth = viewYear === today.getFullYear() && viewMonth === today.getMonth();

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
        cursor: "pointer",
        boxShadow: "0 1px 3px rgba(220,38,38,0.12)",
      };
    }

    return {
      background: isToday ? "#EEF7F3" : "#f9fafb",
      color: isToday ? "#108465" : "#9ca3af",
      border: isToday ? `2px solid ${ACCENT}` : "1.5px dashed #d1d5db",
      borderRadius: 8,
    };
  };

  return (
    <>
    <div className="mt-4 overflow-hidden rounded-[20px] border border-[#e5e7eb] bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)] animate-[slideDown_0.26s_cubic-bezier(0.16,1,0.3,1)]">
      <style>{`
        @keyframes slideDown {
          from { opacity:0; transform:translateY(-8px) }
          to { opacity:1; transform:translateY(0) }
        }
        .absent-cell:hover {
          background: #fee2e2 !important;
          border-color: #f87171 !important;
          transform: scale(1.08);
          box-shadow: 0 2px 8px rgba(220,38,38,0.2) !important;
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
            className="flex h-[33px] w-[33px] items-center justify-center rounded-full border border-[#e5e7eb] bg-[#f9fafb] transition hover:bg-[#f3f4f6]"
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
                { bg: "bg-[#111827]", bd: "border-[#111827]", label: "Present" },
                { bg: "bg-[#fef2f2]", bd: "border-[#fca5a5]", label: "Absent" },
                { bg: "bg-[#f9fafb]", bd: "border-[#e5e7eb]", label: "No class" },
              ].map(({ bg, bd, label }) => (
                <span
                  key={label}
                  className="flex items-center gap-2 text-[0.85rem] font-medium text-slate-500"
                >
                  <span
                    className={`inline-block h-[9px] w-[9px] shrink-0 rounded-[3px] border-[1.5px] ${bg} ${bd}`}
                  />
                  {label}
                </span>
              ))}
            </div>

            <div className="flex items-center gap-[5px]">
              <button
                onClick={prevMonth}
                className="flex h-[30px] w-[30px] items-center justify-center rounded-lg border border-[#e5e7eb] bg-white transition hover:bg-gray-100"
              >
                <ChevronLeft size={14} className="text-slate-500" />
              </button>
              {!isCurrentMonth && (
                <button
                  onClick={goToToday}
                  className="rounded-lg border border-[#e5e7eb] bg-white px-2.5 h-[30px] text-[0.75rem] font-bold text-slate-500 transition hover:bg-gray-100 hover:text-[#108465]"
                >
                  Today
                </button>
              )}
              <button
                onClick={nextMonth}
                className="flex h-[30px] w-[30px] items-center justify-center rounded-lg border border-[#e5e7eb] bg-white transition hover:bg-gray-100"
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
              className={`flex w-full flex-col items-center justify-center text-[0.88rem] transition-all duration-150 ${
                cell?.isClassDay && cell?.status === "absent" ? "absent-cell" : ""
              }`}
              style={{
                height: `${cellPx}px`,
                fontWeight: cell?.isClassDay ? 700 : 400,
                ...cellStyle(cell),
              }}
              onClick={() => {
                if (cell?.isClassDay && cell?.status === "absent") {
                  setAppealModal(cell.key);
                }
              }}
              title={cell?.isClassDay && cell?.status === "absent" ? "Click to appeal this absence" : undefined}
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

      {/* Appeal tip */}
      {absentCount > 0 && (
        <div className="mt-3 flex items-center gap-2 rounded-[10px] border border-[#fde68a] bg-[#fffbeb] px-4 py-2.5">
          <AlertTriangle size={14} color="#d97706" />
          <p className="text-[0.82rem] font-medium text-[#92400e]">
            Marked absent incorrectly? Click any <span className="font-bold text-[#dc2626]">red cell</span> to submit an appeal.
          </p>
        </div>
      )}

      {/* Appeal Modal */}
      {appealModal && (
        <AppealModal
          dateKey={appealModal}
          courseName={course.name}
          classId={course._id}
          onClose={() => setAppealModal(null)}
          onSuccess={() => { setAppealModal(null); onDataChange?.(); }}
        />
      )}
    </>
  );
};

const CourseCard = ({ course, isActive, onToggle, onUnenroll }) => {
  const [showAnnouncements, setShowAnnouncements] = useState(false);
  const attPct = course.attendance;
  const isGood = attPct >= 75;

  return (
    <div className="flex w-full flex-col rounded-[14px] border border-[#e5e7eb] border-l-[3px] border-l-[#4DB990] bg-white px-[18px] pb-5.5 pt-[18px] shadow-[0_1px_4px_rgba(0,0,0,0.04)] transition-all duration-200 hover:shadow-[0_4px_20px_rgba(0,0,0,0.09)]">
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

        {course.schedule && (
          <div className="flex items-center gap-[7px] text-[0.9rem] text-slate-500">
            <CalendarDays size={18} className="shrink-0 text-[#d1d5db] mr-0.5" />
            <span>{course.schedule}</span>
          </div>
        )}
      </div>

      {/* Attendance */}
      <div className="mt-2 mb-[7px] flex items-center justify-between">
        <span className="text-[0.9rem] font-medium text-slate-500">
          Attendance
        </span>
        <span
          className="rounded-full px-[9px] py-[2px] mb-1 text-[0.82rem] font-bold"
          style={{
            background: isGood ? "#f0fdf4" : "#fef2f2",
            color: isGood ? "#16a34a" : "#dc2626",
            border: "1px solid " + (isGood ? "#bbf7d0" : "#fecaca"),
          }}
        >
          {attPct}%
        </span>
      </div>

      <div className="h-[5px] rounded-full bg-[#f3f4f6]">
        <div
          className="h-[5px] rounded-full transition-all duration-500"
          style={{
            width: `${attPct}%`,
            background: isGood ? "#05100E" : "#dc2626",
          }}
        />
      </div>

      {/* Quick stats row */}
      {Object.keys(course.attendanceMap).length > 0 && (
        <div className="mt-3 flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-[6px] bg-[#f0fdf4] border border-[#bbf7d0] px-2 py-1">
            <CheckCircle2 size={11} color="#16a34a" />
            <span className="text-[0.72rem] font-bold text-[#16a34a]">
              {Object.values(course.attendanceMap).filter(v => v === "present").length}
            </span>
          </div>
          <div className="flex items-center gap-1 rounded-[6px] bg-[#fef2f2] border border-[#fecaca] px-2 py-1">
            <XCircle size={11} color="#dc2626" />
            <span className="text-[0.72rem] font-bold text-[#dc2626]">
              {Object.values(course.attendanceMap).filter(v => v === "absent").length}
            </span>
          </div>
          <span className="text-[0.72rem] font-medium text-slate-400">
            of {Object.keys(course.attendanceMap).length} sessions
          </span>
        </div>
      )}

      {/* Latest Announcement */}
      {course.announcements && course.announcements.length > 0 && (
        <div className="mt-4 rounded-[10px] bg-[#fffbeb] border border-[#fde68a] p-3 shadow-sm">
          <div className="flex items-center gap-1.5 mb-1.5 text-[#b45309]">
            <Megaphone size={14} />
            <span className="text-[0.75rem] font-bold uppercase tracking-[0.08em]">Latest Announcement</span>
          </div>
          <p className="text-[0.85rem] font-medium text-[#92400e] leading-snug">
            {course.announcements[0].text}
          </p>
          <p className="mt-1 flex items-center justify-between">
            <span className="text-[0.7rem] font-semibold text-[#d97706]/70">
              {new Date(course.announcements[0].date).toLocaleDateString()}
            </span>
            <button 
              onClick={() => setShowAnnouncements(true)} 
              className="text-[0.7rem] font-semibold text-[#92400e] hover:underline transition flex items-center gap-1"
            >
              {course.announcements.length > 1 ? `See all ${course.announcements.length}` : "View full"}
            </button>
          </p>
        </div>
      )}

      {showAnnouncements && (
        <AnnouncementsModal 
          course={course} 
          onClose={() => setShowAnnouncements(false)} 
        />
      )}

      {/* Buttons */}
      <div className="mt-4 flex gap-2">
        <button
          onClick={() => onUnenroll(course._id)}
          title="Unenroll from Course"
          className="flex items-center justify-center rounded-[9px] border border-red-200 bg-red-50/50 px-3 py-2 text-red-600 transition hover:bg-red-50 hover:border-red-300"
        >
          <X size={16} strokeWidth={2.5} />
        </button>
        <button
          onClick={onToggle}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-[9px] border border-[#e5e7eb] bg-white px-3 py-2 text-[0.82rem] font-semibold text-slate-500 transition hover:bg-[#f9fafb]"
        >
          <CalendarDays size={13} />
          History
        </button>
        <button
          onClick={onToggle}
          className={`flex-1 rounded-[9px] px-3 py-2 text-[0.9rem] font-bold transition ${
            isActive
              ? "border border-[#e5e7eb] bg-[#f9fafb] text-slate-600"
              : "border border-[#111827] bg-[#05100E] text-white hover:bg-[#1a2e28]"
          }`}
        >
          {isActive ? "Hide Details" : "View Details"}
        </button>
      </div>
    </div>
  );
};

const StudentCourses = ({ courses, view, setView, onDataChange, searchQuery = "" }) => {
  const [expanded, setExpanded] = useState(null);

  const toggle = (code) => {
    setExpanded((prev) => (prev === code ? null : code));
  };

  const handleUnenroll = async (classId) => {
    if (!window.confirm("Are you sure you want to unenroll from this course? Your attendance data will be removed.")) return;
    try {
      await studentAPI.leaveClass(classId);
      if (onDataChange) onDataChange();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to unenroll");
    }
  };

  // Summary stats
  const totalSessions = courses.reduce(
    (s, c) => s + Object.keys(c.attendanceMap || {}).length,
    0
  );
  const totalPresent = courses.reduce(
    (s, c) => s + Object.values(c.attendanceMap || {}).filter(v => v === "present").length,
    0
  );
  const totalAbsent = courses.reduce(
    (s, c) => s + Object.values(c.attendanceMap || {}).filter(v => v === "absent").length,
    0
  );
  const overallPct = totalSessions > 0 ? Math.round((totalPresent / totalSessions) * 100) : 0;

  const filteredCourses = courses.filter((c) => {
    if (!searchQuery) return true;
    const lowerQ = searchQuery.toLowerCase();
    return c.name?.toLowerCase().includes(lowerQ) 
        || c.code?.toLowerCase().includes(lowerQ)
        || c.instructor?.toLowerCase().includes(lowerQ);
  });

  return (
<div className="rounded-3xl border border-[#e5e7eb] bg-white p-4 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:p-7">
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3 ml-.95">
          <h3 className="text-[1.75rem] font-bold tracking-tight text-[#05100E]">
            My Courses
          </h3>
          <span className="rounded-full border border-[#e5e7eb] bg-[#f9fafb] px-2.5 py-0.5 text-[0.82rem] font-semibold text-slate-500">
            {filteredCourses.length} {searchQuery ? "found" : "enrolled"}
          </span>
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

      {/* Summary strip */}
      {totalSessions > 0 && (
        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Courses", value: courses.length, Icon: BookOpen, color: "#108465", bg: "#EEF7F3" },
            { label: "Overall", value: `${overallPct}%`, Icon: Activity, color: overallPct >= 75 ? "#16a34a" : "#dc2626", bg: overallPct >= 75 ? "#f0fdf4" : "#fef2f2" },
            { label: "Present", value: totalPresent, Icon: CheckCircle2, color: "#16a34a", bg: "#f0fdf4" },
            { label: "Absent", value: totalAbsent, Icon: XCircle, color: "#dc2626", bg: "#fef2f2" },
          ].map(({ label, value, Icon: I, color, bg }) => (
            <div
              key={label}
              className="flex items-center gap-3 rounded-[12px] border border-[#e5e7eb] px-4 py-3"
              style={{ background: bg }}
            >
              <div
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px]"
                style={{ background: color + "18" }}
              >
                <I size={16} style={{ color }} strokeWidth={2.2} />
              </div>
              <div>
                <p className="text-[1.15rem] font-bold leading-none tracking-tight text-[#111827]">
                  {value}
                </p>
                <p className="mt-1 text-[0.85rem] font-medium text-slate-400">
                  {label}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Course cards */}
      {filteredCourses.length > 0 ? (
        <div className="grid gap-[14px] grid-cols-1 sm:grid-cols-2 xl:grid-cols-3">
          {filteredCourses.map((course) => (
            <CourseCard
              key={course.code}
              course={course}
              isActive={expanded === course.code}
              onToggle={() => toggle(course.code)}
              onUnenroll={handleUnenroll}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
          <BookOpen size={40} strokeWidth={1.2} className="mb-3 opacity-30" />
          <p className="text-[1rem] font-medium">No courses yet</p>
          <p className="mt-1 text-[0.88rem]">Join a course using your instructor's class code.</p>
        </div>
      )}

      {expanded &&
        (() => {
          const course = courses.find((c) => c.code === expanded);
          return course ? (
            <CourseDetail
              key={expanded}
              course={course}
              onClose={() => setExpanded(null)}
              onDataChange={onDataChange}
            />
          ) : null;
        })()}
    </div>
  );
};

export default StudentCourses;