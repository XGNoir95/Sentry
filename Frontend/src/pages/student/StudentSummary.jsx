import React, { useState, useEffect, useRef } from "react";
import {
  Shield, Eye, Lock, Trash2, UserCheck,
  Share2, ArrowUpRight, Fingerprint,
} from "lucide-react";

/* ── CSS injected once ───────────────────────────────────────────────────── */
const STYLES = `
  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(14px); }
    to   { opacity: 1; transform: translateY(0);    }
  }
  @keyframes pulseRing {
    0%   { transform: scale(1);    opacity: 0.6; }
    70%  { transform: scale(1.55); opacity: 0;   }
    100% { transform: scale(1.55); opacity: 0;   }
  }
  @keyframes scanline {
    0%   { transform: translateY(-100%); }
    100% { transform: translateY(100vh); }
  }
  .summary-card {
    opacity: 0;
    animation: fadeUp 0.45s cubic-bezier(0.16,1,0.3,1) forwards;
  }
  .pulse-ring::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    border: 1.5px solid #4DB990;
    animation: pulseRing 2.2s ease-out infinite;
  }
`;

/* ── Data ────────────────────────────────────────────────────────────────── */
const TRUST = [
  { label: "No data sold",           sub: "Ever, to anyone"              },
  { label: "AES-256 encrypted",      sub: "At rest & in transit"         },
  { label: "90-day biometric purge", sub: "Auto-deleted after semester"  },
  { label: "Full data rights",       sub: "Export, correct, or delete"   },
];

const TOPICS = [
  {
    Icon: Eye,
    title: "What We Collect",
    color: "#4DB990",
    dimColor: "#4DB990",
    body: "Facial geometry templates, course enrollment records, session timestamps, and device metadata — only what's necessary for attendance verification.",
    tag: "Collection",
  },
  {
    Icon: Lock,
    title: "How It's Protected",
    color: "#108465",
    dimColor: "#108465",
    body: "Biometric templates are one-way hashed and AES-256 encrypted. TLS 1.3 enforced on every transmission. Annual pen-testing and SOC 2 Type II compliance.",
    tag: "Security",
  },
  {
    Icon: Share2,
    title: "Who Sees It",
    color: "#4DB990",
    dimColor: "#4DB990",
    body: "Your institution receives attendance summaries. Infrastructure providers operate under strict DPAs. No data is ever sold, rented, or shared with advertisers.",
    tag: "Sharing",
  },
  {
    Icon: Trash2,
    title: "Retention & Deletion",
    color: "#dc2626",
    dimColor: "#dc2626",
    body: "Biometric templates purged within 90 days of semester end. Attendance logs retained for 3 years per accreditation requirements, then permanently erased.",
    tag: "Retention",
  },
  {
    Icon: UserCheck,
    title: "Your Rights",
    color: "#108465",
    dimColor: "#108465",
    body: "Request a full data export within 30 days. Correct records via Appeals. Withdraw biometric consent anytime — alternative verification will be arranged.",
    tag: "Rights",
    wide: true,
  },
];

/* ── Topic card ──────────────────────────────────────────────────────────── */
const TopicCard = ({ Icon, title, color, body, tag, wide, index }) => {
  const [hovered, setHovered] = useState(false);
  const num = String(index + 1).padStart(2, "0");

  return (
    <div
      className={`summary-card group relative overflow-hidden rounded-[20px] border bg-white p-5 transition-all duration-300
        ${wide ? "sm:col-span-2" : ""}
        ${hovered ? "border-[#4DB990]/40 shadow-[0_8px_32px_rgba(77,185,144,0.12)] -translate-y-[3px]" : "border-[#e5e7eb] shadow-[0_1px_4px_rgba(0,0,0,0.04)]"}
      `}
      style={{ animationDelay: `${index * 80}ms` }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Giant ghost number — decorative */}
      <span
        className="pointer-events-none absolute -right-2 -top-3 select-none text-[5.5rem] font-black leading-none tracking-tighter transition-opacity duration-300"
        style={{ color: hovered ? color : "#f3f4f6", opacity: hovered ? 0.18 : 1 }}
      >
        {num}
      </span>

      {/* Glow blob on hover */}
      <div
        className="pointer-events-none absolute -bottom-10 -right-10 h-32 w-32 rounded-full transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle, ${color}22 0%, transparent 70%)`,
          opacity: hovered ? 1 : 0,
        }}
      />

      {/* Top row */}
      <div className="relative mb-5 flex items-start justify-between gap-2">
        {/* Icon with pulse ring */}
        <div className="pulse-ring relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] transition-all duration-300"
          style={{ background: hovered ? color : "#f3f4f6" }}>
          <Icon size={18} color={hovered ? "#fff" : color} strokeWidth={2} />
        </div>

        <span
          className="rounded-full px-2.5 py-[3px] text-[0.73rem] font-bold uppercase tracking-[0.07em] transition-colors duration-300"
          style={{
            background: hovered ? color + "18" : "#f3f4f6",
            color: hovered ? color : "#9ca3af",
          }}
        >
          {tag}
        </span>
      </div>

      {/* Title */}
      <h4 className="relative mb-2 text-[1.25rem] font-bold leading-snug text-[#111827]">
        {title}
      </h4>

      {/* Body */}
      <p className="relative text-[0.92rem] font-medium leading-[1.7] text-slate-400">
        {body}
      </p>

      {/* Bottom accent bar */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[3px] rounded-b-[20px] transition-all duration-300"
        style={{
          background: `linear-gradient(90deg, ${color}, ${color}55)`,
          opacity: hovered ? 1 : 0,
          transform: hovered ? "scaleX(1)" : "scaleX(0)",
          transformOrigin: "left",
        }}
      />
    </div>
  );
};

/* ── Main ────────────────────────────────────────────────────────────────── */
const StudentSummary = () => {
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  /* Trigger animations when section scrolls into view */
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.1 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className="rounded-3xl border border-[#e5e7eb] bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)] overflow-hidden"
    >
      <style>{STYLES}</style>

      <div className="flex flex-col lg:flex-row">

        {/* ── LEFT — dark panel ─────────────────────────────────────────── */}
        <div className="relative flex flex-col overflow-hidden bg-[#05100E] p-6 sm:p-8 lg:w-[310px] lg:shrink-0 xl:w-[340px]">

          {/* Dot-grid texture */}
          <div className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: "radial-gradient(circle, #4DB990 1px, transparent 1px)",
              backgroundSize: "22px 22px",
              opacity: 0.06,
            }}
          />

          {/* Moving scanline */}
          <div
            className="pointer-events-none absolute left-0 right-0 h-[120px]"
            style={{
              background: "linear-gradient(180deg, transparent, rgba(77,185,144,0.04), transparent)",
              animation: "scanline 4s linear infinite",
              top: 0,
            }}
          />

          {/* Top-right corner glow */}
          <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(77,185,144,0.18) 0%, transparent 65%)" }}
          />

          {/* Bottom-left corner glow */}
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(77,185,144,0.10) 0%, transparent 65%)" }}
          />

          <div className="relative z-10">
            {/* Icon + title */}
            <div className="mb-8">
              <div className="pulse-ring relative mb-5 flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#4DB990]/15 ring-1 ring-[#4DB990]/40">
                <Fingerprint size={22} color="#4DB990" strokeWidth={1.8} />
              </div>

              <h3 className="text-[2rem] font-bold leading-[1.35] tracking-tight text-white">
                Privacy
                <br />
                <span
                  className="bg-clip-text text-transparent"
                  style={{ backgroundImage: "linear-gradient(90deg, #4DB990, #71d6c1)" }}
                >
                  Summary
                </span>
              </h3>

              <p className="mt-3 text-[1rem] font-medium leading-relaxed text-white/45">
                How Sentry handles your personal and biometric data — in plain language.
              </p>
            </div>

            {/* Trust signals — styled as a mini-table */}
            <div className="mt-2 flex flex-col gap-[2px] overflow-hidden rounded-[14px] border border-white/[0.07] bg-white/[0.03]">
              {TRUST.map(({ label, sub }, i) => (
                <div
                  key={label}
                  className="flex items-start gap-3 px-4 py-3 transition-colors duration-150 hover:bg-white/[0.04]"
                  style={{ borderTop: i > 0 ? "1px solid rgba(255,255,255,0.05)" : "none" }}
                >
                  <div className="mt-[8px] h-[8px] w-[8px] shrink-0 rounded-full bg-[#4DB990]" />
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[1.08rem] font-semibold leading-snug text-white/80">{label}</span>
                    <span className="text-[0.95rem] font-medium text-white/35">{sub}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Footer */}
          <div className="relative z-10 mt-auto pt-6 flex items-center justify-between border-t border-white/[0.08]">
            <div>
              <p className="text-[0.8rem] font-bold uppercase tracking-[0.12em] text-white/25 mb-0.5">
                Effective
              </p>
              <p className="text-[0.9rem] font-semibold text-white/55">January 2024</p>
            </div>
            <a
              href="#"
              className="group/link flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-[0.82rem] font-bold text-white/50 transition-all duration-200 hover:border-[#4DB990]/40 hover:bg-[#4DB990]/10 hover:text-[#4DB990] mt-2"
            >
              Full policy
              <ArrowUpRight size={12} strokeWidth={2.5} className="transition-transform duration-200 group-hover/link:translate-x-[2px] group-hover/link:-translate-y-[2px]" />
            </a>
          </div>

          {/* Vertical label — decorative */}
          <div
            className="pointer-events-none absolute bottom-10 right-4 select-none text-[0.62rem] font-bold uppercase tracking-[0.3em] text-white/10"
            style={{ writingMode: "vertical-rl", letterSpacing: "0.3em" }}
          >
            SENTRY · GDPR COMPLIANT
          </div>
        </div>

        {/* ── RIGHT — bento grid ──────────────────────────────────────────── */}
        <div className="flex-1 bg-[#F5F7FA] p-5 sm:p-7">

          {/* Header row */}
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-[3px] w-6 rounded-full bg-[#4DB990]" />
              <span className="text-[0.9rem] font-bold uppercase tracking-[0.1em] text-slate-400">
                Data Practices
              </span>
            </div>
            <span className="rounded-full border border-[#e5e7eb] bg-white px-6 py-1 text-[0.9rem] font-bold text-slate-400">
              {TOPICS.length} topics
            </span>
          </div>

          {/* Cards grid */}
          {visible && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {TOPICS.map((topic, i) => (
                <TopicCard key={topic.title} {...topic} index={i} />
              ))}
            </div>
          )}

          {/* Footer notice */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[14px] border border-[#e5e7eb] bg-white px-4 py-3 shadow-[0_1px_4px_rgba(0,0,0,0.03)]">
            <p className="text-[0.9rem] font-medium text-slate-400 leading-relaxed">
              Updates notified{" "}
              <span className="font-semibold text-[#374151]">in-app before taking effect.</span>
            </p>
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-[8px] w-[8px]">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#4DB990] opacity-50" />
                <span className="relative inline-flex h-[8px] w-[8px] rounded-full bg-[#4DB990]" />
              </span>
              <span className="text-[0.85rem] font-bold text-[#108465] mr-1 ">Active & current</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default StudentSummary;