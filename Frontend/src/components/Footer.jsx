import React from "react";
import { Mail, Activity, ScanFace, ShieldCheck } from "lucide-react";

const Footer = () => {
  const desktopPillClass =
    "hidden lg:flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2";

  const mobileFeatureClass =
    "flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2";

  return (
    <footer className="border-t border-white/10 bg-[#05100E]">
      {/* Main footer area */}
      <div className="mx-auto w-full max-w-[1640px] px-4 py-4 sm:px-6 lg:px-10 lg:py-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Left - Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white/10 ring-1 ring-white/10 sm:h-12 sm:w-12">
              <img
                src="/sent_logo.png"
                alt="Sentry logo"
                className="h-8 w-8 object-contain sm:h-9 sm:w-9"
              />
            </div>

            <div>
              <h3 className="text-[0.95rem] font-bold tracking-wide text-white sm:text-[1rem]">
                SENTRY
              </h3>
              <p className="text-xs text-green-100/65 sm:text-sm">
                Academic Attendance Verification
              </p>
            </div>
          </div>

          {/* Mobile / tablet compact features */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:hidden">
            <div className={mobileFeatureClass}>
              <Activity size={15} className="shrink-0 text-[#4DB990]" />
              <span className="text-[0.82rem] font-medium text-green-100/80 sm:text-[0.88rem]">
                Live Attendance
              </span>
            </div>

            <div className={mobileFeatureClass}>
              <ScanFace size={15} className="shrink-0 text-[#B5EACB]" />
              <span className="text-[0.82rem] font-medium text-green-100/80 sm:text-[0.88rem]">
                Biometric Active
              </span>
            </div>

            <div className={mobileFeatureClass}>
              <ShieldCheck size={15} className="shrink-0 text-[#108465]" />
              <span className="text-[0.82rem] font-medium text-green-100/80 sm:text-[0.88rem]">
                Secure Access
              </span>
            </div>

            <div className={mobileFeatureClass}>
              <Mail size={15} className="shrink-0 text-[#B5EACB]" />
              <span className="truncate text-[0.82rem] font-medium text-green-100/80 sm:text-[0.88rem]">
                support@eduvision.edu
              </span>
            </div>
          </div>

          {/* Desktop pills */}
          <div className="hidden flex-wrap items-center gap-3 lg:flex">
            <div className={desktopPillClass}>
              <Activity size={16} className="text-[#4DB990]" />
              <span className="text-[0.9rem] font-medium text-green-100/80">
                Live Attendance System
              </span>
            </div>

            <div className={desktopPillClass}>
              <ScanFace size={16} className="text-[#B5EACB]" />
              <span className="text-[0.9rem] font-medium text-green-100/80">
                Biometric Verification Active
              </span>
            </div>

            <div className={desktopPillClass}>
              <ShieldCheck size={16} className="text-[#108465]" />
              <span className="text-[0.9rem] font-medium text-green-100/80">
                Secure Academic Access
              </span>
            </div>
          </div>

          {/* Desktop contact */}
          <div className="hidden lg:flex lg:items-center lg:gap-3">
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-green-100/80">
              <Mail size={16} className="text-[#B5EACB]" />
              support@eduvision.edu
            </div>
          </div>
        </div>
      </div>

      {/* Bottom strip */}
<div className="border-t border-white/5">
  <div className="mx-auto flex w-full max-w-[1640px] flex-col items-center justify-center gap-2 px-4 py-4 text-[0.82rem] text-gray-100/60 sm:px-6 md:flex-row md:items-center md:justify-between md:px-6 md:text-[0.88rem] lg:px-10 lg:py-5 lg:text-[0.9rem]">
    <p className="text-center md:text-left">
      © 2025 EduVision. All rights reserved.
    </p>

    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 md:justify-end">
      <span className="transition hover:text-green-100/80">Privacy</span>
      <span className="transition hover:text-green-100/80">Terms</span>
      <span className="transition hover:text-green-100/80">Support</span>
    </div>
  </div>
</div>
    </footer>
  );
};

export default Footer;