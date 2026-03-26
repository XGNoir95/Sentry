import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  User,
  IdCard,
  Building2,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import AuthLeftPanel from "../components/AuthLeftPanel";
import MobileAuthBrand from "../components/MobileAuthBrand";

const RegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [biometricConsent, setBiometricConsent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Register submitted");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <MobileAuthBrand />

      <div className="grid min-h-[calc(100vh-73px)] grid-cols-1 md:min-h-screen md:grid-cols-2">
        <AuthLeftPanel />

        <div className="mx-4 flex items-center justify-center bg-[#f8f9fc] px-4 py-8 sm:px-6 sm:py-10 lg:px-10">
          <div className="w-full max-w-md lg:max-w-[47rem]">
            <div className="mb-7">
              <div className="mb-3 h-1.5 w-20 rounded-full bg-green-800" />
              <h2 className="text-3xl font-bold text-[#05100E] sm:text-4xl">
                Create Account
              </h2>
              <p className="mt-4 text-base text-slate-500 sm:text-lg">
                Register with your institutional details.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-3xl border border-[#4DB990]/15 bg-white p-5 shadow-[0_20px_60px_rgba(1,63,53,0.08)] sm:p-8"
            >
              <div>
                <label className="mb-2 block text-[1rem] font-semibold text-slate-700">
                  Full Name
                </label>
                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#4DB990] focus:ring-4 focus:ring-[#B5EACB]/40"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[1rem] font-semibold text-slate-700">
                  Student / Faculty ID
                </label>
                <div className="relative">
                  <IdCard
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Enter your institutional ID"
                    className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#4DB990] focus:ring-4 focus:ring-[#B5EACB]/40"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[1rem] font-semibold text-slate-700">
                  Department
                </label>
                <div className="relative">
                  <Building2
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Enter your department"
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
                    placeholder="Enter password"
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

              <div>
                <label className="mb-2 block text-[1rem] font-semibold text-slate-700">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm password"
                    className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-12 text-sm outline-none transition focus:border-[#4DB990] focus:ring-4 focus:ring-[#B5EACB]/40"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#108465]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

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
                    I authorize the use of my device&apos;s camera for biometric
                    verification purposes.
                  </span>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-2">
  <button
    type="submit"
    className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#013F35] px-4 py-3 text-center text-[0.95rem] font-semibold text-white shadow-md transition hover:bg-[#012f28] sm:text-[1rem]"
  >
    <span className="whitespace-nowrap">Create Account</span>
    <ArrowRight size={16} className="shrink-0" />
  </button>

  <Link
    to="/"
    className="flex min-h-[52px] w-full items-center justify-center rounded-xl border border-[#4DB990]/30 bg-white px-4 py-3 text-center text-[0.95rem] font-semibold text-[#013F35] transition hover:bg-[#B5EACB]/20"
  >
    <span className="whitespace-nowrap">Back to Login</span>
  </Link>
</div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;