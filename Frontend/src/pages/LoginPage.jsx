import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  Users,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import AuthLeftPanel from "../components/AuthLeftPanel";
import MobileAuthBrand from "../components/MobileAuthBrand";

const LoginPage = () => {
  const [portal, setPortal] = useState("student");
  const [showPassword, setShowPassword] = useState(false);
  const [biometricConsent, setBiometricConsent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Login submitted");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <MobileAuthBrand />

      <div className="grid min-h-[calc(100vh-73px)] grid-cols-1 md:min-h-screen md:grid-cols-2">
        <AuthLeftPanel />

        <div className="flex items-center justify-center bg-[#f8f9fc] px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
          <div className="mx-4 w-full max-w-md lg:max-w-[47rem]">
            <div className="mb-7">
              <div className="mb-3 h-1.5 w-20 rounded-full bg-green-800" />
              <h2 className="text-3xl font-bold text-[#05100E] sm:text-4xl">
                System Login
              </h2>
              <p className="mt-4 text-base text-slate-500 sm:text-lg">
                Authenticate with your institutional credentials.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-3xl border border-[#4DB990]/15 bg-white p-5 shadow-[0_20px_60px_rgba(1,63,53,0.08)] sm:p-8"
            >
              <div>
                <label className="mb-2 block text-[1rem] font-semibold text-slate-700">
                  Select Portal
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPortal("student")}
                    className={`min-w-0 rounded-xl border px-3 py-4 transition sm:px-4 ${
                      portal === "student"
                        ? "border-[#4DB990] bg-[#B5EACB]/25 text-[#013F35] shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:border-[#4DB990]/40 hover:bg-[#4DB990]/[0.04]"
                    }`}
                  >
                    <div className="grid grid-cols-[20px_minmax(0,1fr)_18px] items-center gap-2 sm:gap-3">
                      <GraduationCap size={18} className="shrink-0" />
                      <span className="truncate text-left font-medium">
                        Student
                      </span>
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          portal === "student"
                            ? "border-[#4DB990] bg-[#4DB990]"
                            : "border-slate-300"
                        }`}
                      >
                        <span className="h-2 w-2 rounded-full bg-white" />
                      </span>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPortal("faculty")}
                    className={`min-w-0 rounded-xl border px-3 py-4 transition sm:px-4 ${
                      portal === "faculty"
                        ? "border-[#4DB990] bg-[#B5EACB]/25 text-[#013F35] shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:border-[#4DB990]/40 hover:bg-[#4DB990]/[0.04]"
                    }`}
                  >
                    <div className="grid grid-cols-[20px_minmax(0,1fr)_18px] items-center gap-2 sm:gap-3">
                      <Users size={18} className="shrink-0" />
                      <span className="truncate text-left font-medium">
                        Faculty
                      </span>
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          portal === "faculty"
                            ? "border-[#4DB990] bg-[#4DB990]"
                            : "border-slate-300"
                        }`}
                      >
                        <span className="h-2 w-2 rounded-full bg-white" />
                      </span>
                    </div>
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[1rem] font-semibold text-slate-700">
                  Institutional Email
                </label>
                <div className="relative">
                  <Mail
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="email"
                    placeholder="username@university.edu"
                    className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#4DB990] focus:ring-4 focus:ring-[#B5EACB]/40"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[1rem] font-semibold text-slate-700">
                  Password
                </label>

                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-12 text-sm outline-none transition focus:border-[#4DB990] focus:ring-4 focus:ring-[#B5EACB]/40"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#108465]"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-2xl border border-[#4DB990]/20 bg-[#B5EACB]/10 p-4">
                  <label className="flex items-start gap-3 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={biometricConsent}
                      onChange={() => setBiometricConsent(!biometricConsent)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-[#108465] focus:ring-[#4DB990]"
                    />
                    <span>
                      <span className="block text-[0.91rem] font-semibold text-[#013F35]">
                        Biometric Data Consent
                      </span>
                      I authorize the use of my device&apos;s camera for
                      biometric verification purposes.
                    </span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#013F35] px-4 py-3 text-[1rem] font-semibold text-white shadow-md transition hover:bg-[#012f28]"
              >
                Secure Login
                <ArrowRight size={16} />
              </button>

              <div className="relative py-1 text-center">
                <span className="bg-white px-3 text-sm text-slate-400">
                  Alternative Access
                </span>
              </div>

              <Link
                to="/register"
                className="flex w-full items-center justify-center rounded-xl border border-[#4DB990]/30 bg-white px-4 py-3 text-[0.95rem] font-semibold text-[#013F35] transition hover:bg-[#B5EACB]/20"
              >
                Register with us now!
              </Link>

              <p className="pt-1 text-center text-sm text-slate-500">
                Require assistance?{" "}
                <button
                  type="button"
                  className="text-sm font-semibold text-[#108465] hover:text-[#013F35] hover:underline"
                >
                  Contact IT Service Desk
                </button>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;