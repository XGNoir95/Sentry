import React, { useState, useEffect } from "react";
import {
  AlertTriangle, CheckCircle2, XCircle, Clock,
  Loader2, MessageSquare, ChevronDown, Filter,
} from "lucide-react";
import { teacherAPI } from "../../services/api";

const statusConfig = {
  pending:  { label: "Pending",  color: "#d97706", bg: "#fffbeb", border: "#fde68a", Icon: Clock         },
  approved: { label: "Approved", color: "#16a34a", bg: "#f0fdf4", border: "#bbf7d0", Icon: CheckCircle2  },
  rejected: { label: "Rejected", color: "#dc2626", bg: "#fef2f2", border: "#fecaca", Icon: XCircle       },
};

const AppealCard = ({ appeal, onResolve, resolving }) => {
  const [note, setNote]       = useState("");
  const [showNote, setShowNote] = useState(false);
  const cfg = statusConfig[appeal.status] || statusConfig.pending;
  const StatusIcon = cfg.Icon;

  const dateStr = appeal.date
    ? new Date(appeal.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : "N/A";

  const studentName = appeal.student?.name || "Unknown";
  const studentId   = appeal.student?.student_id || "—";
  const className   = appeal.class?.class_name || "Unknown";
  const classCode   = appeal.class?.class_code || "";
  const initials    = studentName.split(" ").map(w => w[0]).join("").slice(0, 2);

  return (
    <div className="rounded-[16px] border border-[#e5e7eb] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)] transition-shadow duration-200 hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#f3f4f6] px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#EEF7F3] text-[0.75rem] font-bold text-[#108465]">
            {initials}
          </div>
          <div>
            <p className="text-[0.95rem] font-bold text-[#111827]">{studentName}</p>
            <p className="text-[0.78rem] font-medium text-slate-400">{studentId} · {classCode}</p>
          </div>
        </div>
        <div
          className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.75rem] font-bold"
          style={{ background: cfg.bg, borderColor: cfg.border, color: cfg.color }}
        >
          <StatusIcon size={12} />
          {cfg.label}
        </div>
      </div>

      {/* Body */}
      <div className="px-5 py-4">
        <div className="flex flex-wrap items-center gap-3 mb-3 text-[0.85rem] text-slate-500">
          <span className="flex items-center gap-1.5">
            <Clock size={12} className="text-slate-400" />
            {dateStr}
          </span>
          <span className="rounded-[6px] bg-[#f3f4f6] px-2 py-0.5 text-[0.78rem] font-semibold text-slate-500">
            {className}
          </span>
        </div>

        <div className="rounded-[10px] border border-[#f3f4f6] bg-[#f9fafb] px-4 py-3">
          <p className="text-[0.78rem] font-bold uppercase tracking-[0.08em] text-slate-400 mb-1">
            Student's Reason
          </p>
          <p className="text-[0.9rem] text-[#374151] leading-relaxed">{appeal.reason}</p>
        </div>

        {appeal.teacherNote && (
          <div className="mt-3 rounded-[10px] border border-[#e5e7eb] bg-white px-4 py-3">
            <p className="text-[0.78rem] font-bold uppercase tracking-[0.08em] text-slate-400 mb-1">
              Your Response
            </p>
            <p className="text-[0.88rem] text-[#374151] leading-relaxed">{appeal.teacherNote}</p>
          </div>
        )}

        {/* Actions (only for pending) */}
        {appeal.status === "pending" && (
          <div className="mt-4">
            {showNote ? (
              <div className="mb-3">
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add a note (optional)…"
                  rows={2}
                  className="w-full rounded-[10px] border border-[#e5e7eb] bg-[#f9fafb] px-4 py-2.5 text-[0.88rem] text-slate-700 outline-none transition focus:border-[#4DB990] focus:ring-2 focus:ring-[#4DB990]/20 resize-none"
                />
              </div>
            ) : (
              <button
                onClick={() => setShowNote(true)}
                className="mb-3 flex items-center gap-1.5 text-[0.82rem] font-semibold text-slate-400 hover:text-slate-600 transition"
              >
                <MessageSquare size={12} /> Add note
              </button>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => onResolve(appeal._id, "approved", note)}
                disabled={resolving}
                className="flex-1 flex items-center justify-center gap-2 rounded-[10px] bg-[#05100E] px-4 py-2.5 text-[0.88rem] font-bold text-white transition hover:bg-[#1f2937] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {resolving ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={14} />
                )}
                Approve
              </button>
              <button
                onClick={() => onResolve(appeal._id, "rejected", note)}
                disabled={resolving}
                className="flex-1 flex items-center justify-center gap-2 rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-4 py-2.5 text-[0.88rem] font-bold text-[#dc2626] transition hover:bg-[#fee2e2] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {resolving ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <XCircle size={14} />
                )}
                Reject
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const TeacherAppeals = ({ refreshKey = 0, onDataChange }) => {
  const [appeals, setAppeals]     = useState([]);
  const [loading, setLoading]     = useState(true);
  const [filter, setFilter]       = useState("all");
  const [resolving, setResolving] = useState(null);
  const [filterOpen, setFilterOpen] = useState(false);

  const fetchAppeals = async () => {
    try {
      const res = await teacherAPI.getAppeals();
      setAppeals(res.data.data.appeals || []);
    } catch (err) {
      console.error("Failed to fetch appeals:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppeals();
  }, [refreshKey]);

  const handleResolve = async (appealId, status, teacherNote) => {
    setResolving(appealId);
    try {
      await teacherAPI.resolveAppeal(appealId, status, teacherNote);
      // Refresh appeals + notify siblings (stats change when appeal is approved)
      await fetchAppeals();
      onDataChange?.();
    } catch (err) {
      console.error("Failed to resolve appeal:", err);
    } finally {
      setResolving(null);
    }
  };

  const filtered = filter === "all"
    ? appeals
    : appeals.filter((a) => a.status === filter);

  const pendingCount  = appeals.filter((a) => a.status === "pending").length;
  const approvedCount = appeals.filter((a) => a.status === "approved").length;
  const rejectedCount = appeals.filter((a) => a.status === "rejected").length;

  if (loading) {
    return (
      <div className="rounded-3xl border border-[#e5e7eb] bg-white p-7 shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
        <div className="flex items-center justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#e5e7eb] border-t-[#4DB990]" />
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-3xl border border-[#e5e7eb] bg-white p-4 shadow-[0_4px_24px_rgba(0,0,0,0.06)] sm:p-7">
      {/* Header */}
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-[1.75rem] font-bold tracking-tight text-[#05100E]">Appeals</h3>
          {pendingCount > 0 && (
            <span className="rounded-full bg-[#fffbeb] border border-[#fde68a] px-2.5 py-0.5 text-[0.82rem] font-bold text-[#d97706]">
              {pendingCount} pending
            </span>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setFilterOpen((o) => !o)}
            className="flex items-center gap-2 rounded-2xl border border-[#e5e7eb] bg-white px-4 py-2.5 text-sm font-medium text-slate-600 shadow-sm transition hover:bg-[#f9fafb]"
          >
            <Filter size={14} />
            {filter === "all" ? "All Appeals" : statusConfig[filter]?.label || "All Appeals"}
            <ChevronDown size={14} className={`transition-transform ${filterOpen ? "rotate-180" : ""}`} />
          </button>

          {filterOpen && (
            <div className="absolute right-0 top-[calc(100%+6px)] z-50 rounded-[10px] border border-[#e5e7eb] bg-white p-1.5 shadow-[0_4px_16px_rgba(0,0,0,0.08)] min-w-[160px]">
              {[
                { key: "all",      label: `All (${appeals.length})` },
                { key: "pending",  label: `Pending (${pendingCount})` },
                { key: "approved", label: `Approved (${approvedCount})` },
                { key: "rejected", label: `Rejected (${rejectedCount})` },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => { setFilter(key); setFilterOpen(false); }}
                  className={`w-full rounded-[8px] px-3 py-2 text-left text-[0.85rem] font-semibold transition ${
                    filter === key
                      ? "bg-[#05100E] text-white"
                      : "text-slate-600 hover:bg-[#f9fafb]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Summary strip */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { label: "Pending",  count: pendingCount,  ...statusConfig.pending  },
          { label: "Approved", count: approvedCount, ...statusConfig.approved },
          { label: "Rejected", count: rejectedCount, ...statusConfig.rejected },
        ].map(({ label, count, color, bg, border, Icon }) => (
          <div
            key={label}
            className="flex items-center gap-3 rounded-[12px] border px-4 py-3"
            style={{ background: bg, borderColor: border }}
          >
            <div
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px]"
              style={{ background: color + "18" }}
            >
              <Icon size={16} style={{ color }} strokeWidth={2.2} />
            </div>
            <div>
              <p className="text-[1.2rem] font-bold leading-none tracking-tight" style={{ color }}>
                {count}
              </p>
              <p className="mt-1 text-[0.88rem] font-medium text-slate-400">
                {label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Appeal cards */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {filtered.map((appeal) => (
            <AppealCard
              key={appeal._id}
              appeal={appeal}
              onResolve={handleResolve}
              resolving={resolving === appeal._id}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-16 text-slate-400">
          <AlertTriangle size={40} strokeWidth={1.2} className="mb-3 opacity-30" />
          <p className="text-[1rem] font-medium">
            {appeals.length === 0 ? "No appeals yet" : "No appeals match this filter"}
          </p>
          <p className="mt-1 text-[0.88rem]">
            {appeals.length === 0
              ? "Students can appeal absent marks from their course view."
              : "Try selecting a different filter above."}
          </p>
        </div>
      )}
    </div>
  );
};

export default TeacherAppeals;