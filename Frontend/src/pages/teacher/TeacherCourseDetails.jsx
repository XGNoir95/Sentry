import React, { useState, useRef, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft, Users, AlertTriangle,
  ShieldCheck, CheckCircle2, Search,
  Megaphone, Clock, CalendarDays,
  Camera, Upload, X, ImagePlus, SwitchCamera,
  TrendingUp, UserCheck, UserX, BarChart3,
  RefreshCw,
} from "lucide-react";

/* ── Course data ─────────────────────────────────────────────────────────── */
const COURSES_MAP = {
  "cs301": {
    code: "CS301", name: "Data Structures & Algorithms",
    schedule: "Mon, Wed", time: "2:00 PM", room: "Room 204",
    enrolled: 42, attendance: 95, atRisk: 2, perfectAttendance: 18,
    sessions: { held: 24, total: 26 }, accent: "#4DB990",
    students: [
      { id: "S001", name: "Jenny Wilson",   attendance: 95,  presents: 23, absents: 1  },
      { id: "S002", name: "Marcus Lee",     attendance: 72,  presents: 17, absents: 7  },
      { id: "S003", name: "Priya Sharma",   attendance: 100, presents: 24, absents: 0  },
      { id: "S004", name: "Omar Hassan",    attendance: 88,  presents: 21, absents: 3  },
      { id: "S005", name: "Sofia Martinez", attendance: 68,  presents: 16, absents: 8  },
      { id: "S006", name: "James Park",     attendance: 91,  presents: 22, absents: 2  },
    ],
  },
  "mth205": {
    code: "MTH205", name: "Linear Algebra",
    schedule: "Tue, Thu", time: "10:00 AM", room: "Room 101",
    enrolled: 38, attendance: 78, atRisk: 8, perfectAttendance: 5,
    sessions: { held: 20, total: 26 }, accent: "#108465",
    students: [
      { id: "S001", name: "Alice Chen",  attendance: 82, presents: 16, absents: 4 },
      { id: "S002", name: "Bob Nguyen",  attendance: 65, presents: 13, absents: 7 },
      { id: "S003", name: "Clara Adams", attendance: 90, presents: 18, absents: 2 },
      { id: "S004", name: "David Kim",   attendance: 71, presents: 14, absents: 6 },
    ],
  },
  "eng102": {
    code: "ENG102", name: "Technical Writing",
    schedule: "Friday", time: "1:00 PM", room: "Room 310",
    enrolled: 28, attendance: 100, atRisk: 0, perfectAttendance: 28,
    sessions: { held: 12, total: 12 }, accent: "#05100E",
    students: [
      { id: "S001", name: "Ella Thompson", attendance: 100, presents: 12, absents: 0 },
      { id: "S002", name: "Finn Carter",   attendance: 100, presents: 12, absents: 0 },
    ],
  },
  "cs450": {
    code: "CS450", name: "Machine Learning",
    schedule: "Monday", time: "2:30 PM", room: "Lab B",
    enrolled: 24, attendance: 88, atRisk: 3, perfectAttendance: 9,
    sessions: { held: 10, total: 13 }, accent: "#4DB990",
    students: [
      { id: "S001", name: "Grace Liu",   attendance: 90, presents: 9,  absents: 1 },
      { id: "S002", name: "Henry Walsh", attendance: 77, presents: 7,  absents: 3 },
      { id: "S003", name: "Iris Patel",  attendance: 60, presents: 6,  absents: 4 },
    ],
  },
};

/* ── Mock face detection ────────────────────────────────────────────────── */
const generateDetectedStudents = (students) =>
  students.map((s) => ({
    ...s,
    detectedPresent: Math.random() > 0.25,
    confidence: Math.floor(Math.random() * 15 + 85),
  }));

/* ─────────────────────────────────────────────
   Attendance Modal — capture only, no preview inside
───────────────────────────────────────────── */
const AttendanceModal = ({ onClose, courseName, onSubmit }) => {
  const today = new Date().toISOString().split("T")[0];
  const [date, setDate]         = useState(today);
  const [mode, setMode]         = useState("idle");
  const [facingMode, setFacing] = useState("environment");
  const videoRef  = useRef(null);
  const streamRef = useRef(null);
  const fileRef   = useRef(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setMode("camera");
    } catch {
      alert("Camera access denied or unavailable.");
    }
  };

  const flipCamera = () => { stopCamera(); setFacing(f => f === "environment" ? "user" : "environment"); };
  useEffect(() => { if (mode === "camera") startCamera(); }, [facingMode]);

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
  };

  const finalize = (imgSrc) => {
    stopCamera();
    onSubmit(imgSrc, date);
    onClose();
  };

  const capture = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    finalize(canvas.toDataURL("image/jpeg", 0.92));
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => finalize(ev.target.result);
    reader.readAsDataURL(file);
  };

  useEffect(() => () => stopCamera(), []);

  const handleBackdrop = (e) => {
    if (e.target === e.currentTarget) { stopCamera(); onClose(); }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={handleBackdrop}
    >
      <div className="relative w-full max-w-[480px] rounded-[20px] border border-[#e5e7eb] bg-white shadow-[0_24px_64px_rgba(0,0,0,0.18)] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="flex items-start justify-between border-b border-[#f3f4f6] px-6 py-5">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#05100E]">
                <ShieldCheck size={14} color="white" strokeWidth={2} />
              </div>
              <span className="text-[0.82rem] font-bold uppercase tracking-[0.08em] text-slate-400">Take Attendance</span>
            </div>
            <p className="text-[0.88rem] font-medium text-slate-400 leading-snug">{courseName}</p>
          </div>
          <button onClick={() => { stopCamera(); onClose(); }}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e5e7eb] bg-[#f9fafb] transition hover:bg-[#f3f4f6]">
            <X size={15} className="text-slate-500" />
          </button>
        </div>

        <div className="px-6 py-5 flex flex-col gap-5">
          {/* Date */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-[0.75rem] font-bold uppercase tracking-[0.09em] text-slate-400">
              <CalendarDays size={11} /> Session Date
            </label>
            <input
              type="date" value={date} max={today}
              onChange={e => setDate(e.target.value)}
              className="w-full rounded-[10px] border border-[#e5e7eb] bg-[#f9fafb] px-4 py-2.5 text-[0.9rem] font-semibold text-[#111827] outline-none transition focus:border-[#4DB990] focus:ring-2 focus:ring-[#4DB990]/20"
            />
          </div>

          {/* Photo */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-[0.75rem] font-bold uppercase tracking-[0.09em] text-slate-400">
              <ImagePlus size={11} /> Class Photo
            </label>

            {mode === "idle" && (
              <div className="flex flex-col gap-2">
                <button onClick={startCamera}
                  className="flex w-full items-center justify-center gap-2.5 rounded-[12px] border-2 border-dashed border-[#d1d5db] bg-[#f9fafb] py-6 text-[0.9rem] font-bold text-slate-500 transition hover:border-[#4DB990] hover:bg-[#EEF7F3] hover:text-[#108465]">
                  <Camera size={18} strokeWidth={2} /> Open Camera
                </button>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-px bg-[#f3f4f6]" />
                  <span className="text-[0.75rem] font-semibold text-slate-400">or</span>
                  <div className="flex-1 h-px bg-[#f3f4f6]" />
                </div>
                <button onClick={() => fileRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2.5 rounded-[12px] border border-[#e5e7eb] bg-white py-3 text-[0.88rem] font-bold text-slate-500 transition hover:bg-[#f9fafb]">
                  <Upload size={15} strokeWidth={2} /> Upload from Device
                </button>
                <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFile} />
                <p className="text-center text-[0.75rem] font-medium text-slate-400">Supports JPG, PNG · Max 10MB</p>
              </div>
            )}

            {mode === "camera" && (
              <div className="relative overflow-hidden rounded-[12px] bg-black" style={{ aspectRatio: "16/9" }}>
                <video ref={videoRef} autoPlay playsInline muted
                  className="h-full w-full object-cover"
                  style={{ transform: facingMode === "user" ? "scaleX(-1)" : "none" }}
                />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-4 py-3 bg-gradient-to-t from-black/60 to-transparent">
                  <button onClick={() => { stopCamera(); setMode("idle"); }}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm">
                    <X size={15} />
                  </button>
                  <button onClick={capture}
                    className="flex h-14 w-14 items-center justify-center rounded-full border-4 border-white bg-white/20 backdrop-blur-sm transition active:scale-95">
                    <div className="h-10 w-10 rounded-full bg-white" />
                  </button>
                  <button onClick={flipCamera}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm">
                    <SwitchCamera size={15} />
                  </button>
                </div>
                <div className="absolute top-2 right-2 rounded-full bg-black/40 px-2 py-0.5 text-[0.68rem] font-bold text-white/80 backdrop-blur-sm">
                  {facingMode === "environment" ? "Rear" : "Front"}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-[#f3f4f6] px-6 py-4">
          <p className="text-center text-[0.75rem] font-medium text-slate-400">
            Photo will be analyzed to auto-detect attendance
          </p>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   Attendance Review — replaces entire body
───────────────────────────────────────────── */
const AttendanceReview = ({ image, date, students, onDiscard, onConfirm }) => {
  const [analyzing, setAnalyzing] = useState(true);
  const [list, setList]           = useState([]);
  const [submitting, setSubmit]   = useState(false);
  const [done, setDone]           = useState(false);

  useEffect(() => {
    const t = setTimeout(() => {
      setList(generateDetectedStudents(students));
      setAnalyzing(false);
    }, 2000);
    return () => clearTimeout(t);
  }, []);

  const toggle = (id) => {
    setList(prev => prev.map(s => s.id === id ? { ...s, detectedPresent: !s.detectedPresent } : s));
  };

  const presentCount = list.filter(s => s.detectedPresent).length;
  const absentCount  = list.length - presentCount;

  const handleConfirm = async () => {
    setSubmit(true);
    await new Promise(r => setTimeout(r, 1400));
    setSubmit(false);
    setDone(true);
    setTimeout(() => onConfirm(list), 900);
  };

  return (
    <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-6 lg:px-10 py-6 lg:py-8">

      {/* Top action bar */}
      <div className="mb-5 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-[#05100E]">
            <ShieldCheck size={15} color="white" strokeWidth={2} />
          </div>
          <div>
            <p className="text-[0.72rem] font-bold uppercase tracking-[0.09em] text-slate-400">Attendance Review</p>
            <p className="text-[0.88rem] font-semibold text-[#111827]">Session · {date}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onDiscard}
            className="flex items-center gap-2 rounded-[10px] border border-[#e5e7eb] bg-white px-4 py-2.5 text-[0.88rem] font-semibold text-slate-600 shadow-[0_1px_4px_rgba(0,0,0,0.04)] transition hover:bg-[#f9fafb]">
            <X size={14} /> Discard
          </button>
          {done ? (
            <div className="flex items-center gap-2 rounded-[10px] bg-[#f0fdf4] border border-[#bbf7d0] px-4 py-2.5">
              <CheckCircle2 size={15} color="#16a34a" />
              <span className="text-[0.88rem] font-bold text-[#16a34a]">Submitted!</span>
            </div>
          ) : (
            <button onClick={handleConfirm} disabled={analyzing || submitting}
              className={`flex items-center gap-2 rounded-[10px] px-5 py-2.5 text-[0.92rem] font-bold transition ${
                !analyzing && !submitting
                  ? "bg-[#05100E] text-white hover:bg-[#1f2937] shadow-[0_2px_8px_rgba(5,16,14,0.2)]"
                  : "bg-[#f3f4f6] text-slate-400 cursor-not-allowed"
              }`}>
              {submitting
                ? <><span className="animate-spin inline-block h-4 w-4 rounded-full border-2 border-white/30 border-t-white" /> Saving…</>
                : <><CheckCircle2 size={15} /> Confirm & Save</>
              }
            </button>
          )}
        </div>
      </div>

      {/* 50 / 50 split — equal height */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">

        {/* LEFT — photo */}
        <div className="rounded-[18px] border border-[#e5e7eb] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col" style={{ minHeight: "520px" }}>
          <div className="border-b border-[#f3f4f6] px-5 py-4 shrink-0">
            <p className="text-[0.78rem] font-bold uppercase tracking-[0.09em] text-slate-400">Class Photo</p>
          </div>
          <div className="flex-1 relative">
            <img src={image} alt="Class" className="w-full h-full object-cover" style={{ minHeight: "460px" }} />
            {analyzing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 backdrop-blur-[2px]">
                <div className="mb-3 h-10 w-10 animate-spin rounded-full border-[3px] border-white/20 border-t-white" />
                <span className="text-[0.95rem] font-bold text-white">Detecting faces…</span>
                <span className="mt-1 text-[0.78rem] text-white/60">Matching against enrolled students</span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT — detection results */}
        <div className="rounded-[18px] border border-[#e5e7eb] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)] flex flex-col overflow-hidden" style={{ minHeight: "520px" }}>
          <div className="border-b border-[#f3f4f6] px-5 py-4 shrink-0 flex items-center justify-between">
            <div>
              <p className="text-[0.78rem] font-bold uppercase tracking-[0.09em] text-slate-400">Detection Results</p>
              {!analyzing && (
                <p className="mt-0.5 text-[0.85rem] font-medium text-slate-500">
                  <span className="font-bold text-[#16a34a]">{presentCount} present</span>
                  {" · "}
                  <span className="font-bold text-[#dc2626]">{absentCount} absent</span>
                  {" · "}
                  <span className="text-slate-400">{list.length} total</span>
                </p>
              )}
            </div>
            {!analyzing && (
              <div className="flex gap-1.5">
                <span className="flex items-center gap-1 rounded-full bg-[#f0fdf4] border border-[#bbf7d0] px-2.5 py-1 text-[0.72rem] font-bold text-[#16a34a]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" /> Present
                </span>
                <span className="flex items-center gap-1 rounded-full bg-[#fef2f2] border border-[#fecaca] px-2.5 py-1 text-[0.72rem] font-bold text-[#dc2626]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#dc2626]" /> Absent
                </span>
              </div>
            )}
          </div>

          {/* Column labels */}
          {!analyzing && list.length > 0 && (
            <div className="flex items-center gap-3 border-b border-[#eaecef] bg-[#fafafa] px-5 py-2.5 shrink-0">
              <span className="w-[56px] shrink-0 text-[0.85rem] font-bold uppercase tracking-[0.07em] text-slate-400">ID</span>
              <span className="flex-1 text-[0.85rem] font-bold uppercase tracking-[0.07em] text-slate-400">Name</span>
              <span className="text-[0.85rem] font-bold uppercase tracking-[0.07em] text-slate-400 w-[96px] text-center shrink-0">Status</span>
              <span className="text-[0.85rem] font-bold uppercase tracking-[0.07em] text-slate-400 w-[40px] text-center shrink-0">Flip</span>
            </div>
          )}

          <div className="flex-1 overflow-y-auto">
            {analyzing ? (
              <div className="flex flex-col items-center justify-center h-full py-16 gap-3">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#e5e7eb] border-t-[#4DB990]" />
                <p className="text-[0.92rem] font-semibold text-slate-400">Analyzing photo…</p>
                <p className="text-[0.78rem] text-slate-300">This will just take a moment</p>
              </div>
            ) : (
              list.map((s) => (
                <div key={s.id}
                  className={`flex items-center gap-3 border-b border-[#eaecef] px-5 py-3.5 transition-colors ${
                    s.detectedPresent ? "hover:bg-[#f0fdf4]/50" : "hover:bg-[#fef2f2]/50"
                  }`}>
                  <span className="w-[56px] shrink-0 font-mono text-[0.82rem] font-bold text-slate-400">{s.id}</span>
                  <div className="flex flex-1 items-center gap-2.5 min-w-0">
                    <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[0.67rem] font-bold ${
                      s.detectedPresent ? "bg-[#EEF7F3] text-[#108465]" : "bg-[#fef2f2] text-[#dc2626]"
                    }`}>
                      {s.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
                    </div>
                    <span className="truncate text-[0.95rem] font-semibold text-[#111827]">{s.name}</span>
                  </div>
                  {/* Status badge */}
                  <div className={`shrink-0 flex items-center justify-center gap-1 rounded-full px-2 py-1 text-[0.75rem] font-bold border w-[96px] ${
                    s.detectedPresent
                      ? "bg-[#f0fdf4] border-[#bbf7d0] text-[#16a34a]"
                      : "bg-[#fef2f2] border-[#fecaca] text-[#dc2626]"
                  }`}>
                    {s.detectedPresent
                      ? <><CheckCircle2 size={11} /> Present</>
                      : <><X size={11} /> Absent</>
                    }
                  </div>
                  {/* Flip button */}
                  <button onClick={() => toggle(s.id)}
                    title="Flip attendance status"
                    className="shrink-0 w-[40px] h-7 flex items-center justify-center rounded-[8px] border border-[#e5e7eb] bg-[#f9fafb] text-slate-400 transition hover:border-[#4DB990] hover:bg-[#EEF7F3] hover:text-[#108465] active:scale-95">
                    <RefreshCw size={12} strokeWidth={2.2} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   Student Row
───────────────────────────────────────────── */
const StudentRow = ({ student }) => {
  const { id, name, attendance, presents, absents } = student;
  const color  = attendance >= 90 ? "#16a34a" : attendance >= 75 ? "#108465" : "#dc2626";
  const bg     = attendance >= 90 ? "#f0fdf4"  : attendance >= 75 ? "#EEF7F3"  : "#fef2f2";
  const border = attendance >= 90 ? "#bbf7d0"  : attendance >= 75 ? "#6ee7b7"  : "#fecaca";

  return (
    <div className="flex items-center gap-4 border-b border-[#eaecef] px-5 py-4 transition-colors duration-100 hover:bg-[#f9fafb]">
      <span className="w-[56px] shrink-0 font-mono text-[0.85rem] font-bold text-slate-400">{id}</span>
      <div className="flex flex-1 items-center gap-3 min-w-0">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEF7F3] text-[0.72rem] font-bold text-[#108465]">
          {name.split(" ").map(w => w[0]).join("").slice(0, 2)}
        </div>
        <span className="truncate text-[1rem] font-semibold text-[#111827]">{name}</span>
      </div>
      <div className="hidden sm:flex shrink-0 items-center gap-1.5 rounded-[8px] bg-[#f0fdf4] border border-[#bbf7d0] px-3 py-1.5 w-[76px] justify-center">
        <UserCheck size={13} color="#16a34a" strokeWidth={2.2} />
        <span className="text-[0.85rem] font-bold text-[#16a34a]">{presents}</span>
      </div>
      <div className="hidden sm:flex shrink-0 items-center gap-1.5 rounded-[8px] bg-[#fef2f2] border border-[#fecaca] px-3 py-1.5 w-[76px] justify-center">
        <UserX size={13} color="#dc2626" strokeWidth={2.2} />
        <span className="text-[0.85rem] font-bold text-[#dc2626]">{absents}</span>
      </div>
      <span className="shrink-0 rounded-full border px-3 py-1 text-[0.88rem] font-bold w-[62px] text-center"
        style={{ background: bg, borderColor: border, color }}>
        {attendance}%
      </span>
    </div>
  );
};

/* ─────────────────────────────────────────────
   Main Page
───────────────────────────────────────────── */
const TeacherCourseDetails = () => {
  const { courseCode } = useParams();
  const navigate       = useNavigate();
  const [search, setSearch]         = useState("");
  const [modal, setModal]           = useState(false);
  const [reviewData, setReviewData] = useState(null);

  const course = COURSES_MAP[courseCode] ?? COURSES_MAP["cs301"];
  const { code, name, schedule, time, room, enrolled, attendance, atRisk, perfectAttendance, sessions, accent, students } = course;

  const attColor    = attendance >= 90 ? "#16a34a" : attendance >= 75 ? "#108465" : "#dc2626";
  const attBg       = attendance >= 90 ? "#f0fdf4"  : attendance >= 75 ? "#EEF7F3"  : "#fef2f2";
  const attBorder   = attendance >= 90 ? "#bbf7d0"  : attendance >= 75 ? "#6ee7b7"  : "#fecaca";
  const progressPct = Math.round((sessions.held / sessions.total) * 100);

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.id.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F5F7FA]" style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>

      {modal && (
        <AttendanceModal
          onClose={() => setModal(false)}
          courseName={name}
          onSubmit={(img, date) => { setModal(false); setReviewData({ image: img, date }); }}
        />
      )}

      {/* ── WHITE HERO ────────────────────────────────────────────────── */}
      <div className="border-b border-[#e5e7eb] bg-white">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-6 lg:px-10 py-6 lg:py-8">

          {/* ① Back button — proper bordered */}
          <button
            onClick={() => navigate("/teacher/dashboard")}
            className="mb-5 flex items-center gap-2 rounded-[9px] border border-[#d1d5db] bg-white px-4 py-2 text-[0.9rem] font-semibold text-slate-600 shadow-[0_1px_3px_rgba(0,0,0,0.07)] transition hover:border-[#4DB990] hover:bg-[#EEF7F3] hover:text-[#108465]"
          >
            <ArrowLeft size={15} strokeWidth={2.5} /> Back to courses
          </button>

          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="mb-2 flex items-center gap-2.5">
                <span className="rounded-[7px] px-2.5 py-1 text-[0.8rem] font-bold tracking-[0.07em]"
                  style={{ background: accent + "18", color: accent }}>
                  {code}
                </span>
                <span className="mt-0.35 text-[0.8rem] font-bold uppercase tracking-[0.1em] text-slate-400">Spring 2024</span>
              </div>
              <h1 className="mb-3 text-[1.9rem] font-bold leading-tight tracking-tight text-[#05100E] lg:text-[2.1rem]">{name}</h1>
              <div className="flex flex-wrap items-center gap-5">
                <span className="flex items-center gap-1.5 text-[1.1rem] font-medium text-slate-500 gap-2">
                  <Clock size={18} color="#4DB990" /> {schedule}
                </span>
                <span className="flex items-center gap-1.5 text-[1.1rem] font-medium text-slate-500 gap-2">
                  <Users size={18} color="#4DB990" /> {enrolled} students enrolled
                </span>
              </div>
            </div>

            {/* ② Equal-width hero buttons */}
            <div className="flex items-center gap-2">
              <button className="flex items-center justify-center gap-2 rounded-[10px] border border-[#e5e7eb] bg-white px-5 py-2.5 text-[0.92rem] font-semibold text-slate-600 shadow-[0_1px_4px_rgba(0,0,0,0.04)] transition hover:bg-[#f9fafb] w-[168px]">
                <Megaphone size={15} /> Announce
              </button>
              <button onClick={() => setModal(true)}
                className="flex items-center justify-center gap-2 rounded-[10px] bg-[#05100E] px-5 py-2.5 text-[0.92rem] font-bold text-white shadow-[0_2px_8px_rgba(5,16,14,0.2)] transition hover:bg-[#1f2937] w-[188px]">
                <ShieldCheck size={15} /> Take Attendance
              </button>
            </div>
          </div>

          {/* Inline stat strip */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: "Sessions Held",  value: `${sessions.held}/${sessions.total}`, sub: `${progressPct}% complete`, color: accent,    bg: accent + "12" },
              { label: "Avg Attendance", value: `${attendance}%`,                     sub: "This semester",            color: attColor,  bg: attBg         },
              { label: "At Risk",        value: atRisk,                               sub: "Below 75%",                color: "#dc2626", bg: "#fef2f2"     },
              { label: "Enrolled",       value: enrolled,                             sub: "Total students",           color: "#4DB990", bg: "#f0fdf4"     },
            ].map(({ label, value, sub, color, bg }) => (
              <div key={label}
                className="flex flex-col gap-1 rounded-[14px] border border-[#e5e7eb] p-4"
                style={{ background: bg }}>
                <p className="text-[0.8rem] font-bold uppercase tracking-[0.09em] text-slate-400">{label}</p>
                <p className="mt-1 text-[1.5rem] font-bold leading-none" style={{ color }}>{value}</p>
                <p className="mt-0.5 text-[0.85rem] font-medium text-slate-400">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── BODY: attendance review OR normal dashboard ─────────────────── */}
      {reviewData ? (
        <AttendanceReview
          image={reviewData.image}
          date={reviewData.date}
          students={students}
          onDiscard={() => setReviewData(null)}
          onConfirm={() => setReviewData(null)}
        />
      ) : (
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-6 lg:px-10 py-6 lg:py-8">
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-[380px_1fr]">

            {/* ── LEFT sidebar ── */}
            <div className="flex flex-col gap-4">

              {/* Session progress */}
              <div className="rounded-[18px] border border-[#e5e7eb] bg-white p-5 shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
                <p className="mb-3 text-[0.85rem] font-bold uppercase tracking-[0.09em] text-slate-400">Session Progress</p>
                <div className="mb-2 flex items-end justify-between">
                  <div>
                    <span className="text-[2.2rem] font-bold leading-none text-[#111827]">{sessions.held}</span>
                    <span className="ml-1 text-[1rem] font-semibold text-slate-400">/ {sessions.total}</span>
                  </div>
                  <span className="rounded-full px-2.5 py-1 text-[0.86rem] mb-0.5 font-bold"
                    style={{ background: accent + "18", color: accent }}>
                    {progressPct}%
                  </span>
                </div>
                <div className="mb-1.5 h-[7px] rounded-full bg-[#f3f4f6]">
                  <div className="h-[7px] rounded-full transition-all duration-700"
                    style={{ width: `${progressPct}%`, background: accent }} />
                </div>
                <p className="text-[0.88rem] font-medium text-slate-400">{sessions.total - sessions.held} sessions remaining</p>
              </div>

              {/* ── MERGED: Stats + Schedule ── */}
              <div className="rounded-[18px] border border-[#e5e7eb] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)] overflow-hidden">

                <div className="px-5 pt-5 pb-4">
                  <p className="mb-3 text-[0.85rem] font-bold uppercase tracking-[0.09em] text-slate-400">Course Stats</p>

                  {/* Avg attendance — featured */}
                  <div className="mb-3 rounded-[12px] border px-4 py-3.5 flex items-center justify-between"
                    style={{ background: attBg, borderColor: attBorder }}>
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-[8px]"
                        style={{ background: attColor + "20" }}>
                        <BarChart3 size={16} style={{ color: attColor }} strokeWidth={2} />
                      </div>
                      <div>
                        <p className="text-[0.78rem] font-bold uppercase tracking-[0.07em] text-slate-400">Avg Attendance</p>
                        <p className="text-[1.5rem] font-bold leading-none" style={{ color: attColor }}>{attendance}%</p>
                      </div>
                    </div>
                    <div className="h-10 w-10 relative shrink-0">
                      <svg viewBox="0 0 36 36" className="h-10 w-10 -rotate-90">
                        <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e5e7eb" strokeWidth="3" />
                        <circle cx="18" cy="18" r="15.9" fill="none"
                          stroke={attColor} strokeWidth="3"
                          strokeDasharray={`${attendance} ${100 - attendance}`}
                          strokeLinecap="round" />
                      </svg>
                    </div>
                  </div>

                  {/* ③ Perfect Attendance — green palette, no blue */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-[10px] border border-green-300 bg-[#EEF7F3] px-3 py-3">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <div className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-[#4DB990]/25">
                          <TrendingUp size={13} color="#108465" strokeWidth={2.5} />
                        </div>
                        <span className="text-[0.76rem] font-bold uppercase tracking-[0.07em] text-slate-400">Perfect</span>
                      </div>
                      <p className="text-[1.35rem] font-bold leading-none text-[#108465]">{perfectAttendance}</p>
                      <p className="mt-0.5 text-[0.7rem] font-medium text-slate-400">100% attendance</p>
                    </div>
                    <div className="rounded-[10px] border border-[#fecaca] bg-[#fef2f2] px-3 py-3">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <div className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-[#fecaca]">
                          <AlertTriangle size={13} color="#dc2626" strokeWidth={2.5} />
                        </div>
                        <span className="text-[0.76rem] font-bold uppercase tracking-[0.07em] text-slate-400">At Risk</span>
                      </div>
                      <p className="text-[1.35rem] font-bold leading-none text-[#dc2626]">{atRisk}</p>
                      <p className="mt-0.5 text-[0.7rem] font-medium text-slate-400">Below 75%</p>
                    </div>
                  </div>
                </div>

                {/* Divider */}
                <div className="flex items-center gap-3 px-5 py-2">
                  <div className="flex-1 h-px bg-gray-300" />
                  <span className="text-[0.75rem] font-bold uppercase tracking-[0.1em] text-slate-500">Schedule</span>
                  <div className="flex-1 h-px bg-gray-300" />
                </div>

                {/* ④ Schedule — light mode, graphically beautiful */}
                <div className="px-5 pb-5">
                  <div className="rounded-[14px] border border-[#e5e7eb] overflow-hidden">
                    {/* Gradient header strip */}
                    <div className="bg-gradient-to-r from-[#EEF7F3] via-[#f0fdf8] to-[#EEF7F3] border-b border-[#e5e7eb] px-4 py-2.5 flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-[#4DB990]/20">
                        <CalendarDays size={12} color="#108465" strokeWidth={2} />
                      </div>
                      <span className="text-[0.75rem] font-bold uppercase tracking-[0.1em] text-[#108465]">Class Schedule</span>
                    </div>
                    {/* Schedule rows — alternating subtle tint */}
                    {[
                      { label: "Days",     value: schedule,           icon: <CalendarDays size={12} color="#4DB990" strokeWidth={2} />, tint: true  },
                      { label: "Students", value: `${enrolled} enrolled`, icon: <Users size={12} color="#4DB990" strokeWidth={2} />,   tint: false },
                    ].map(({ label, value, icon, tint }) => (
                      <div key={label}
                        className={`flex items-center justify-between px-4 py-3 border-b border-[#f3f3f3] last:border-b-0 ${tint ? "bg-[#fafafa]" : "bg-white"}`}>
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-[#f3f4f6]">
                            {icon}
                          </div>
                          <span className="mt-0.5 text-[0.85rem] font-semibold text-slate-400">{label}</span>
                        </div>
                        <span className="text-[0.88rem] font-bold text-[#111827]">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-col gap-2">
                <button className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#e5e7eb] bg-white px-4 py-3 text-[0.9rem] font-bold text-slate-600 shadow-[0_1px_4px_rgba(0,0,0,0.04)] transition hover:bg-[#f9fafb]">
                  <Megaphone size={15} /> New Announcement
                </button>
                <button onClick={() => setModal(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-[12px] bg-[#05100E] px-4 py-3 text-[0.9rem] font-bold text-white transition hover:bg-[#1f2937]">
                  <ShieldCheck size={15} /> Take Attendance
                </button>
              </div>
            </div>

            {/* ── RIGHT: student list ── */}
            <div className="rounded-[18px] border border-[#e5e7eb] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eaecef] px-5 py-4">
                <h3 className="ml-1 text-[1.25rem] font-bold text-[#111827]">
                  Students
                  <span className="ml-2 text-[0.88rem] font-semibold text-slate-400">({enrolled})</span>
                </h3>
                <div className="flex items-center gap-2 rounded-[10px] border border-[#e5e7eb] bg-[#f9fafb] px-8 py-2">
                  <Search size={13} className="shrink-0 text-slate-400" />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search by name or ID…"
                    className="mt-0.5w-[180px] bg-transparent text-[0.9rem] text-slate-700 outline-none placeholder:text-slate-400"
                  />
                  {search && (
                    <button onClick={() => setSearch("")} className="text-slate-400 hover:text-slate-600">
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>

              {/* ⑤ Column labels — larger font */}
              <div className="flex items-center gap-4 border-b border-[#eaecef] bg-[#fafafa] px-5 py-2.5">
                <span className="w-[56px] shrink-0 text-[0.85rem] font-bold uppercase tracking-[0.07em] text-slate-400">ID</span>
                <span className="flex-1 text-[0.85rem] font-bold uppercase tracking-[0.07em] text-slate-400">Name</span>
                <span className="hidden sm:block w-[76px] shrink-0 text-[0.85rem] font-bold uppercase tracking-[0.07em] text-slate-400 text-center">Present</span>
                <span className="hidden sm:block w-[76px] shrink-0 text-[0.85rem] font-bold uppercase tracking-[0.07em] text-slate-400 text-center">Absent</span>
                <span className="w-[62px] shrink-0 text-[0.85rem] font-bold uppercase tracking-[0.07em] text-slate-400 text-center">Rate</span>
              </div>

              {filtered.length > 0 ? (
                filtered.map((s, i) => <StudentRow key={s.id + i} student={s} />)
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                  <Users size={32} strokeWidth={1.2} className="mb-3 opacity-30" />
                  <p className="text-[0.9rem] font-medium">No students match your search</p>
                  <button onClick={() => setSearch("")}
                    className="mt-2 text-[0.82rem] font-bold text-[#108465] hover:underline">
                    Clear search
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherCourseDetails;