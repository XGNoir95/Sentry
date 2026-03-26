import React from "react";
import { Shield, LockKeyhole } from "lucide-react";

const AuthLeftPanel = () => {
  return (
    <div className="relative hidden md:flex bg-[#05100E] px-10 py-8 text-white lg:px-14">
      <div className="mx-auto flex h-full w-full max-w-[700px] flex-col">
        <div>
          <div className="mb-7 flex items-center gap-4">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden">
              <img
                src="/sent_logo.png"
                alt="Sentry logo"
                className="h-full w-full object-contain"
              />
            </div>

            <h2 className="text-4xl font-extrabold leading-none text-white">
              SENTRY
            </h2>
          </div>

          <div>
            <h1 className="mb-6 text-[2.6rem] font-bold leading-tight text-[#B5EACB]">
              Academic Attendance Verification
            </h1>

            <p className="xl:mx-4 max-w-3xl text-xl font-semibold leading-8 text-gray-300">
              Secure access to your institutional dashboard. Our biometric
              verification protocol ensures accurate attendance logging for
              faculty and students.
            </p>
          </div>

          <div className="xl:mx-3 mt-9 max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-lg backdrop-blur-sm">
            <video
              src="/face-recog.mp4"
              autoPlay
              muted
              loop
              playsInline
              className="h-[450px] w-full object-cover"
            />
          </div>

          <div className="mt-10 flex items-center justify-between border-t border-white/10 pt-5 text-[1rem] text-green-100">
            <div className="flex items-center gap-2">
              <Shield size={18} />
              <span>Enterprise Security</span>
            </div>

            <div className="flex items-center gap-2">
              <LockKeyhole size={18} />
              <span>AES-256 Encrypted</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLeftPanel;