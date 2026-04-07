import React, { useState, useRef, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft, Users, AlertTriangle,
  ShieldCheck, CheckCircle2, Search,
  Megaphone, Clock, CalendarDays,
  Camera, Upload, X, ImagePlus, SwitchCamera,
  TrendingUp, UserCheck, UserX, BarChart3,
  RefreshCw, Loader2, Copy, Share2, UserMinus,
} from "lucide-react";
import { teacherAPI, attendanceAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { socket, connectSocket, disconnectSocket } from "../../services/socket";

/* ── Helper: convert dataURL to File ───────────────────────────────── */
const dataURLtoFile = (dataUrl, filename) => {
  const [header, data] = dataUrl.split(",");
  const mime = header.match(/:(.*?);/)[1];
  const bstr = atob(data);
  const arr = new Uint8Array(bstr.length);
  for (let i = 0; i < bstr.length; i++) arr[i] = bstr.charCodeAt(i);
  return new File([arr], filename, { type: mime });
};

/* ─────────────────────────────────────────────
   Attendance Modal — capture / upload, return File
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

  /* Submit with both File (for API upload) and preview URL */
  const finalize = (file, previewUrl) => {
    stopCamera();
    onSubmit(file, previewUrl, date);
    onClose();
  };

  const capture = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    const file = dataURLtoFile(dataUrl, `attendance-${Date.now()}.jpg`);
    finalize(file, dataUrl);
  };

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    finalize(file, previewUrl);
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
   Attendance Review — calls real API, shows results
───────────────────────────────────────────── */
const AttendanceReview = ({ imageFile, imagePreview, date, students, classId, onDiscard, onConfirm }) => {
  const [analyzing, setAnalyzing] = useState(true);
  const [list, setList]           = useState([]);
  const [submitting, setSubmit]   = useState(false);
  const [done, setDone]           = useState(false);
  const [error, setError]         = useState(null);

  useEffect(() => {
    let cancelled = false;

    const runRecognition = async () => {
      try {
        setError(null);
        setAnalyzing(true);

        // Build multipart form data
        const formData = new FormData();
        formData.append("classId", classId);
        formData.append("image", imageFile);

        // Call the real backend API
        const res = await attendanceAPI.upload(formData);
        if (cancelled) return;

        const data = res.data.data;

        // Build a set of recognized student_ids from the backend response
        const recognizedMap = {};
        if (data.recognized_students) {
          for (const r of data.recognized_students) {
            const idNum = parseInt(r.student_id, 10);
            recognizedMap[idNum] = r.confidence || 0;
          }
        }

        // Map over enrolled students to build the list
        const resultList = students.map((s) => {
          const sid = s.student_id || s.id;
          const suffixMatch = sid.match(/(\d{3})$/);
          const suffixNum = suffixMatch ? parseInt(suffixMatch[1], 10) : -1;
          const isPresent = suffixNum in recognizedMap;
          return {
            ...s,
            detectedPresent: isPresent,
            confidence: isPresent
              ? Math.round(recognizedMap[suffixNum] * 100)
              : 0,
          };
        });

        setList(resultList);
        setAnalyzing(false);
      } catch (err) {
        if (cancelled) return;
        console.error("Attendance upload failed:", err);
        const message =
          err.response?.data?.message || err.message || "Failed to process attendance";
        setError(message);
        setAnalyzing(false);
      }
    };

    runRecognition();
    return () => { cancelled = true; };
  }, []);

  const toggle = (id) => {
    setList(prev => prev.map(s => (s.id === id || s.student_id === id) ? { ...s, detectedPresent: !s.detectedPresent } : s));
  };

  const presentCount = list.filter(s => s.detectedPresent).length;
  const absentCount  = list.length - presentCount;

  const handleConfirm = async () => {
    setSubmit(true);
    // The attendance is already saved by the backend API call above.
    // This confirm step is just UI acknowledgement.
    await new Promise(r => setTimeout(r, 800));
    setSubmit(false);
    setDone(true);
    setTimeout(() => onConfirm(list), 700);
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
            <button onClick={handleConfirm} disabled={analyzing || submitting || !!error}
              className={`flex items-center gap-2 rounded-[10px] px-5 py-2.5 text-[0.92rem] font-bold transition ${
                !analyzing && !submitting && !error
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

      {/* 50 / 50 split */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
        {/* LEFT — photo */}
        <div className="rounded-[18px] border border-[#e5e7eb] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col" style={{ minHeight: "520px" }}>
          <div className="border-b border-[#f3f4f6] px-5 py-4 shrink-0">
            <p className="text-[0.78rem] font-bold uppercase tracking-[0.09em] text-slate-400">Class Photo</p>
          </div>
          <div className="flex-1 relative">
            <img src={imagePreview} alt="Class" className="w-full h-full object-cover" style={{ minHeight: "460px" }} />
            {analyzing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/45 backdrop-blur-[2px]">
                <div className="mb-3 h-10 w-10 animate-spin rounded-full border-[3px] border-white/20 border-t-white" />
                <span className="text-[0.95rem] font-bold text-white">Analyzing with AI…</span>
                <span className="mt-1 text-[0.78rem] text-white/60">Sending to face recognition API</span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT — detection results */}
        <div className="rounded-[18px] border border-[#e5e7eb] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)] flex flex-col overflow-hidden" style={{ minHeight: "520px" }}>
          <div className="border-b border-[#f3f4f6] px-5 py-4 shrink-0 flex items-center justify-between">
            <div>
              <p className="text-[0.78rem] font-bold uppercase tracking-[0.09em] text-slate-400">Detection Results</p>
              {!analyzing && !error && (
                <p className="mt-0.5 text-[0.85rem] font-medium text-slate-500">
                  <span className="font-bold text-[#16a34a]">{presentCount} present</span>
                  {" · "}
                  <span className="font-bold text-[#dc2626]">{absentCount} absent</span>
                  {" · "}
                  <span className="text-slate-400">{list.length} total</span>
                </p>
              )}
            </div>
            {!analyzing && !error && (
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
          {!analyzing && !error && list.length > 0 && (
            <div className="flex items-center gap-3 border-b border-[#eaecef] bg-[#fafafa] px-5 py-2.5 shrink-0">
              <span className="w-[110px] shrink-0 text-[0.75rem] font-bold uppercase tracking-[0.07em] text-slate-400">Student ID</span>
              <span className="flex-1 text-[0.75rem] font-bold uppercase tracking-[0.07em] text-slate-400">Name</span>
              <span className="text-[0.75rem] font-bold uppercase tracking-[0.07em] text-slate-400 w-[88px] text-center shrink-0">Status</span>
              <span className="text-[0.75rem] font-bold uppercase tracking-[0.07em] text-slate-400 w-[40px] text-center shrink-0">Flip</span>
            </div>
          )}

          <div className="flex-1 overflow-y-auto">
            {analyzing ? (
              <div className="flex flex-col items-center justify-center h-full py-16 gap-3">
                <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#e5e7eb] border-t-[#4DB990]" />
                <p className="text-[0.92rem] font-semibold text-slate-400">Analyzing photo…</p>
                <p className="text-[0.78rem] text-slate-300">Sending to face recognition API — this may take a moment</p>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center justify-center h-full py-16 gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fef2f2]">
                  <AlertTriangle size={22} color="#dc2626" />
                </div>
                <p className="text-[0.92rem] font-semibold text-[#dc2626]">Recognition Failed</p>
                <p className="text-[0.82rem] text-slate-400 text-center max-w-sm">{error}</p>
                <button onClick={onDiscard}
                  className="mt-2 flex items-center gap-2 rounded-[10px] border border-[#e5e7eb] px-4 py-2 text-[0.85rem] font-semibold text-slate-500 hover:bg-[#f9fafb]">
                  <RefreshCw size={13} /> Try Again
                </button>
              </div>
            ) : (
              list.map((s) => (
                <div key={s.id || s.student_id}
                  className={`flex items-center gap-3 border-b border-[#eaecef] px-5 py-3.5 transition-colors ${
                    s.detectedPresent ? "hover:bg-[#f0fdf4]/50" : "hover:bg-[#fef2f2]/50"
                  }`}>
                  <span className="w-[110px] shrink-0 truncate font-mono text-[0.78rem] font-bold text-slate-400" title={s.id || s.student_id}>{s.id || s.student_id}</span>
                  <div className="flex flex-1 items-center gap-2.5 min-w-0">
                    <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[0.67rem] font-bold ${
                      s.detectedPresent ? "bg-[#EEF7F3] text-[#108465]" : "bg-[#fef2f2] text-[#dc2626]"
                    }`}>
                      {s.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
                    </div>
                    <span className="truncate text-[0.92rem] font-semibold text-[#111827]">{s.name}</span>
                  </div>
                  <div className={`shrink-0 flex items-center justify-center gap-1 rounded-full px-2 py-1 text-[0.72rem] font-bold border w-[88px] ${
                    s.detectedPresent
                      ? "bg-[#f0fdf4] border-[#bbf7d0] text-[#16a34a]"
                      : "bg-[#fef2f2] border-[#fecaca] text-[#dc2626]"
                  }`}>
                    {s.detectedPresent
                      ? <><CheckCircle2 size={11} /> Present</>
                      : <><X size={11} /> Absent</>
                    }
                  </div>
                  <button onClick={() => toggle(s.id || s.student_id)}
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
   Announcement Modal
───────────────────────────────────────────── */
const AnnouncementModal = ({ onClose, courseName, onSubmit }) => {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!text.trim()) return;
    setLoading(true);
    await onSubmit(text);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-[480px] rounded-[20px] bg-white p-6 shadow-2xl animate-[slideUp_0.2s_ease-out]">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800">New Announcement</h3>
            <p className="text-sm text-slate-500">{courseName}</p>
          </div>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-slate-100"><X size={18} /></button>
        </div>
        <textarea
          autoFocus
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Type your announcement here... This will instantly notify all students in this class."
          className="w-full h-32 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm focus:border-[#4DB990] focus:ring-1 focus:ring-[#4DB990] resize-none outline-none"
        />
        <div className="mt-4 flex justify-end">
          <button onClick={handleSubmit} disabled={loading || !text.trim()} className="flex items-center gap-2 rounded-lg bg-[#05100E] px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-50">
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Megaphone size={16} />}
            Post Announcement
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─────────────────────────────────────────────
   Student Row
───────────────────────────────────────────── */
const StudentRow = ({ student, onRemove, removing }) => {
  const { student_id, name, attendance = 100, presents = 0, absents = 0, _id: realId } = student;
  const id = student_id || student.id || "—";
  const color  = attendance >= 90 ? "#16a34a" : attendance >= 75 ? "#108465" : "#dc2626";
  const bg     = attendance >= 90 ? "#f0fdf4"  : attendance >= 75 ? "#EEF7F3"  : "#fef2f2";
  const border = attendance >= 90 ? "#bbf7d0"  : attendance >= 75 ? "#6ee7b7"  : "#fecaca";

  return (
    <div className="flex items-center gap-4 border-b border-[#eaecef] px-5 py-4 transition-colors duration-100 hover:bg-[#f9fafb]">
      <span className="w-[110px] shrink-0 truncate font-mono text-[0.78rem] font-bold text-slate-400" title={id}>{id}</span>
      <div className="flex flex-1 items-center gap-3 min-w-0">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EEF7F3] text-[0.72rem] font-bold text-[#108465]">
          {name ? name.split(" ").map(w => w[0]).join("").slice(0, 2) : "??"}
        </div>
        <span className="truncate text-[0.95rem] font-semibold text-[#111827]">{name || "Unknown"}</span>
      </div>
      <div className="hidden sm:flex shrink-0 items-center gap-1.5 rounded-[8px] bg-[#f0fdf4] border border-[#bbf7d0] px-3 py-1.5 w-[76px] justify-center">
        <UserCheck size={13} color="#16a34a" strokeWidth={2.2} />
        <span className="text-[0.85rem] font-bold text-[#16a34a]">{presents}</span>
      </div>
      <div className="hidden sm:flex shrink-0 items-center gap-1.5 rounded-[8px] bg-[#fef2f2] border border-[#fecaca] px-3 py-1.5 w-[76px] justify-center">
        <UserX size={13} color="#dc2626" strokeWidth={2.2} />
        <span className="text-[0.85rem] font-bold text-[#dc2626]">{absents}</span>
      </div>
      <span className="shrink-0 rounded-full border px-3 py-1 text-[0.85rem] font-bold w-[62px] text-center"
        style={{ background: bg, borderColor: border, color }}>
        {attendance}%
      </span>
      <button 
        onClick={() => {
          if (window.confirm(`Are you sure you want to remove ${name} from this class? Their attendance data for this class will be permanently erased.`)) {
            onRemove(realId);
          }
        }}
        disabled={removing === realId}
        title="Remove student"
        className="shrink-0 flex items-center justify-center h-[30px] w-[30px] rounded-[8px] border border-red-200 bg-red-50 text-red-500 transition hover:bg-red-100 hover:border-red-300 disabled:opacity-50"
      >
        {removing === realId ? <Loader2 size={13} className="animate-spin" /> : <UserMinus size={14} />}
      </button>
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
  const [announceModal, setAnnounceModal] = useState(false);
  const [removingId, setRemovingId] = useState(null);
  const [reviewData, setReviewData] = useState(null);
  const [course, setCourse]         = useState(null);
  const [classStats, setClassStats] = useState(null);
  const [loading, setLoading]       = useState(true);
  const [codeCopied, setCodeCopied] = useState(false);
  const { user } = useAuth();

  // Fetch course data + stats
  const fetchCourseData = useCallback(async () => {
    try {
      const [classRes, statsRes] = await Promise.all([
        teacherAPI.getClasses(),
        teacherAPI.getStats(),
      ]);
      const classes = classRes.data.data.classes || [];
      const found = classes.find(c =>
        c.class_code.toLowerCase() === courseCode.toLowerCase()
      );
      if (found) {
        setCourse(found);
        // Find matching class stats
        const allClassStats = statsRes.data.data.classStats || [];
        const thisStat = allClassStats.find(
          (s) => s._id === found._id || s.class_code === found.class_code
        );
        setClassStats(thisStat || null);
      }
    } catch (err) {
      console.error("Failed to fetch course:", err);
    } finally {
      setLoading(false);
    }
  }, [courseCode]);

  useEffect(() => {
    fetchCourseData();

    connectSocket(user);

    const handleRefresh = () => {
      console.log("Real-time event: refreshing course details");
      fetchCourseData();
    };

    socket.on("refresh-data", handleRefresh);

    return () => {
      socket.off("refresh-data", handleRefresh);
      disconnectSocket();
    };
  }, [fetchCourseData, user]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F7FA]">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#e5e7eb] border-t-[#4DB990]" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5F7FA] gap-4">
        <p className="text-lg font-semibold text-slate-500">Course not found</p>
        <button onClick={() => navigate("/teacher/dashboard")}
          className="flex items-center gap-2 rounded-lg bg-[#05100E] px-5 py-2.5 text-sm font-bold text-white">
          <ArrowLeft size={15} /> Back to Dashboard
        </button>
      </div>
    );
  }

  const {
    _id,
    class_code: code,
    class_name: name,
    schedule = "",
    students = [],
    department,
    semester,
  } = course;

  const enrolled = students.length;
  const attendance = classStats?.attendance ?? 100;
  const atRisk = classStats?.atRisk ?? 0;
  const sessionsHeld = classStats?.sessionsHeld ?? 0;
  const sessions = { held: sessionsHeld, total: sessionsHeld };
  const accent = "#4DB990";

  // Build per-student stats from classStats
  const studentStatsMap = {};
  if (classStats?.studentStats) {
    for (const ss of classStats.studentStats) {
      studentStatsMap[ss.student_id] = ss;
    }
  }

  // Count perfect attendance
  const perfectAttendance = classStats?.studentStats
    ? classStats.studentStats.filter((s) => s.rate === 100 && s.total > 0).length
    : enrolled;

  // Transform students for display — use real stats
  const displayStudents = students.map((s) => {
    const sid = s.student_id || s._id;
    const stat = studentStatsMap[sid];
    return {
      _id: s._id,
      id: sid,
      student_id: s.student_id,
      name: s.name || "Unknown Student",
      attendance: stat?.rate ?? 100,
      presents: stat?.present ?? 0,
      absents: stat?.absent ?? 0,
    };
  });

  const copyCode = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    });
  };

  const handleRemoveStudent = async (studentId) => {
    try {
      setRemovingId(studentId);
      await teacherAPI.removeStudent(_id, studentId);
      // Wait for socket to refresh the data automatically
    } catch (error) {
      console.error(error);
      alert("Failed to remove student.");
      setRemovingId(null);
    }
  };

  const handlePostAnnouncement = async (text) => {
    try {
      await teacherAPI.postAnnouncement(_id, text);
      setAnnounceModal(false);
    } catch (error) {
      console.error(error);
      alert("Failed to post announcement.");
    }
  };

  const handleDeleteAnnouncement = async (announcementId) => {
    if (!window.confirm("Are you sure you want to delete this announcement?")) return;
    try {
      await teacherAPI.deleteAnnouncement(_id, announcementId);
      // Let sockets refresh
    } catch (error) {
      console.error(error);
      alert("Failed to delete announcement.");
    }
  };

  const attColor    = attendance >= 90 ? "#16a34a" : attendance >= 75 ? "#108465" : "#dc2626";
  const attBg       = attendance >= 90 ? "#f0fdf4"  : attendance >= 75 ? "#EEF7F3"  : "#fef2f2";
  const attBorder   = attendance >= 90 ? "#bbf7d0"  : attendance >= 75 ? "#6ee7b7"  : "#fecaca";
  const progressPct = sessions.total > 0 ? Math.round((sessions.held / sessions.total) * 100) : 0;

  const filtered = displayStudents.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    (s.student_id || s.id || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F5F7FA]" style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>

      {modal && (
        <AttendanceModal
          onClose={() => setModal(false)}
          courseName={name}
          onSubmit={(file, previewUrl, date) => {
            setModal(false);
            setReviewData({ imageFile: file, imagePreview: previewUrl, date });
          }}
        />
      )}

      {announceModal && (
        <AnnouncementModal
          onClose={() => setAnnounceModal(false)}
          courseName={name}
          onSubmit={handlePostAnnouncement}
        />
      )}

      {/* ── WHITE HERO ────────────────────────────────────────────────── */}
      <div className="border-b border-[#e5e7eb] bg-white">
        <div className="mx-auto w-full max-w-[1640px] px-4 sm:px-6 lg:px-10 py-6 lg:py-8">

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
                <span className="mt-0.35 text-[0.8rem] font-bold uppercase tracking-[0.1em] text-slate-400">
                  {semester || "Current Semester"}
                </span>
              </div>
              <h1 className="mb-3 text-[1.9rem] font-bold leading-tight tracking-tight text-[#05100E] lg:text-[2.1rem]">{name}</h1>
              <div className="flex flex-wrap items-center gap-5">
                <span className="flex items-center gap-1.5 text-[1.1rem] font-medium text-slate-500 gap-2">
                  <Clock size={18} color="#4DB990" /> {schedule || "No schedule"}
                </span>
                <span className="flex items-center gap-1.5 text-[1.1rem] font-medium text-slate-500 gap-2">
                  <Users size={18} color="#4DB990" /> {enrolled} students enrolled
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => setAnnounceModal(true)}
                className="flex items-center justify-center gap-2 rounded-[10px] border border-[#e5e7eb] bg-white px-5 py-2.5 text-[0.92rem] font-semibold text-slate-600 shadow-[0_1px_4px_rgba(0,0,0,0.04)] transition hover:bg-[#f9fafb] w-[168px]">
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

      {/* ── BODY ─────────────────── */}
      {reviewData ? (
        <AttendanceReview
          imageFile={reviewData.imageFile}
          imagePreview={reviewData.imagePreview}
          date={reviewData.date}
          students={displayStudents}
          classId={_id}
          onDiscard={() => setReviewData(null)}
          onConfirm={() => {
            setReviewData(null);
            // Auto-refresh stats after attendance is confirmed
            fetchCourseData();
          }}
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

              {/* Stats + Schedule */}
              <div className="rounded-[18px] border border-[#e5e7eb] bg-white shadow-[0_1px_4px_rgba(0,0,0,0.04)] overflow-hidden">
                <div className="px-5 pt-5 pb-4">
                  <p className="mb-3 text-[0.85rem] font-bold uppercase tracking-[0.09em] text-slate-400">Course Stats</p>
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

                <div className="flex items-center gap-3 px-5 py-2">
                  <div className="flex-1 h-px bg-gray-300" />
                  <span className="text-[0.75rem] font-bold uppercase tracking-[0.1em] text-slate-500">Schedule</span>
                  <div className="flex-1 h-px bg-gray-300" />
                </div>

                <div className="px-5 pb-5">
                  <div className="rounded-[14px] border border-[#e5e7eb] overflow-hidden">
                    <div className="bg-gradient-to-r from-[#EEF7F3] via-[#f0fdf8] to-[#EEF7F3] border-b border-[#e5e7eb] px-4 py-2.5 flex items-center gap-2">
                      <div className="flex h-6 w-6 items-center justify-center rounded-[5px] bg-[#4DB990]/20">
                        <CalendarDays size={12} color="#108465" strokeWidth={2} />
                      </div>
                      <span className="text-[0.75rem] font-bold uppercase tracking-[0.1em] text-[#108465]">Class Schedule</span>
                    </div>
                    {[
                      { label: "Days",     value: schedule || "Not set",           icon: <CalendarDays size={12} color="#4DB990" strokeWidth={2} />, tint: true  },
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

              <div className="flex flex-col gap-2">
                {/* Share Course Code */}
                <div className="rounded-[12px] border border-dashed border-[#4DB990] bg-[#f0fdf9] p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Share2 size={14} color="#108465" />
                    <span className="text-[0.78rem] font-bold uppercase tracking-[0.08em] text-[#108465]">Share Code</span>
                  </div>
                  <p className="text-[0.82rem] text-slate-500 mb-3">Students can join this class using the code below:</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 rounded-[10px] border border-[#4DB990]/30 bg-white px-4 py-2.5 font-mono text-[1.1rem] font-bold text-[#108465] text-center tracking-[0.15em]">
                      {code}
                    </div>
                    <button
                      onClick={copyCode}
                      className={`flex h-[42px] w-[42px] items-center justify-center rounded-[10px] border transition ${
                        codeCopied
                          ? "border-[#16a34a] bg-[#f0fdf4] text-[#16a34a]"
                          : "border-[#e5e7eb] bg-white text-slate-500 hover:border-[#4DB990] hover:bg-[#EEF7F3] hover:text-[#108465]"
                      }`}
                      title="Copy to clipboard"
                    >
                      {codeCopied ? <CheckCircle2 size={16} /> : <Copy size={16} />}
                    </button>
                  </div>
                  {codeCopied && (
                    <p className="mt-2 text-[0.78rem] font-semibold text-[#16a34a] text-center">Copied to clipboard!</p>
                  )}
                </div>

                {/* Announcements History */}
                {course.announcements && course.announcements.length > 0 && (
                  <div className="rounded-[12px] border border-[#e5e7eb] bg-white p-4 shadow-[0_1px_4px_rgba(0,0,0,0.04)] mt-1">
                    <div className="flex items-center gap-2 mb-3">
                      <Megaphone size={14} className="text-slate-400" />
                      <span className="text-[0.78rem] font-bold uppercase tracking-[0.08em] text-slate-500">Announcements</span>
                    </div>
                    <div className="flex flex-col gap-3">
                      {course.announcements.map((ann) => (
                        <div key={ann._id} className="relative rounded-[8px] bg-[#f9fafb] border border-[#e5e7eb] p-3 pr-8">
                          <p className="text-[0.7rem] font-bold text-slate-400 mb-1">
                            {new Date(ann.date).toLocaleDateString()}
                          </p>
                          <p className="text-[0.85rem] text-slate-700 leading-snug whitespace-pre-wrap">
                            {ann.text}
                          </p>
                          <button 
                            onClick={() => handleDeleteAnnouncement(ann._id)}
                            className="absolute top-2.5 right-2 text-slate-300 hover:text-red-500 transition"
                            title="Delete announcement"
                          >
                            <X size={14} strokeWidth={2.5} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <button 
                  onClick={() => setAnnounceModal(true)}
                  className="flex w-full items-center justify-center gap-2 rounded-[12px] border border-[#e5e7eb] bg-white px-4 py-3 text-[0.9rem] font-bold text-slate-600 shadow-[0_1px_4px_rgba(0,0,0,0.04)] transition hover:bg-[#f9fafb]">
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
                    className="w-[180px] bg-transparent text-[0.9rem] text-slate-700 outline-none placeholder:text-slate-400"
                  />
                  {search && (
                    <button onClick={() => setSearch("")} className="text-slate-400 hover:text-slate-600">
                      <X size={12} />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 border-b border-[#eaecef] bg-[#fafafa] px-5 py-2.5">
                <span className="w-[110px] shrink-0 text-[0.75rem] font-bold uppercase tracking-[0.07em] text-slate-400">Student ID</span>
                <span className="flex-1 text-[0.75rem] font-bold uppercase tracking-[0.07em] text-slate-400">Name</span>
                <span className="hidden sm:block w-[76px] shrink-0 text-[0.75rem] font-bold uppercase tracking-[0.07em] text-slate-400 text-center">Present</span>
                <span className="hidden sm:block w-[76px] shrink-0 text-[0.75rem] font-bold uppercase tracking-[0.07em] text-slate-400 text-center">Absent</span>
                <span className="w-[62px] shrink-0 text-[0.75rem] font-bold uppercase tracking-[0.07em] text-slate-400 text-center">Rate</span>
              </div>

              {filtered.length > 0 ? (
                filtered.map((s, i) => (
                  <StudentRow 
                    key={(s.student_id || s.id) + i} 
                    student={s} 
                    onRemove={handleRemoveStudent} 
                    removing={removingId} 
                  />
                ))
              ) : (
                <div className="flex flex-col items-center justify-center py-16 text-slate-400">
                  <Users size={32} strokeWidth={1.2} className="mb-3 opacity-30" />
                  <p className="text-[0.9rem] font-medium">
                    {enrolled === 0 ? "No students enrolled yet" : "No students match your search"}
                  </p>
                  {search && (
                    <button onClick={() => setSearch("")}
                      className="mt-2 text-[0.82rem] font-bold text-[#108465] hover:underline">
                      Clear search
                    </button>
                  )}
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