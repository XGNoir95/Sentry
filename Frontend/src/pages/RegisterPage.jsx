import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  IdCard,
  Building2,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  GraduationCap,
  Users,
  Loader2,
} from "lucide-react";
import AuthLeftPanel from "../components/AuthLeftPanel";
import MobileAuthBrand from "../components/MobileAuthBrand";
import { useAuth } from "../context/AuthContext";

const RegisterPage = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [role, setRole] = useState("student");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [studentId, setStudentId] = useState("");
  const [department, setDepartment] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [biometricConsent, setBiometricConsent] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all required fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);
    try {
      const user = await signup({
        name,
        email,
        password,
        role,
        student_id: studentId || undefined,
        department: department || undefined,
      });

      if (user.role === "teacher") {
        navigate("/teacher/dashboard", { replace: true });
      } else {
        navigate("/student/dashboard", { replace: true });
      }
    } catch (err) {
      const msg =
        err.response?.data?.message || "Registration failed. Please try again.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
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
              {/* Error message */}
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                  {error}
                </div>
              )}

              {/* Role selector */}
              <div>
                <label className="mb-2 block text-[1rem] font-semibold text-slate-700">
                  I am a
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRole("student")}
                    className={`min-w-0 rounded-xl border px-3 py-4 transition sm:px-4 ${
                      role === "student"
                        ? "border-[#4DB990] bg-[#B5EACB]/25 text-[#013F35] shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:border-[#4DB990]/40 hover:bg-[#4DB990]/[0.04]"
                    }`}
                  >
                    <div className="grid grid-cols-[20px_minmax(0,1fr)_18px] items-center gap-2 sm:gap-3">
                      <GraduationCap size={18} className="shrink-0" />
                      <span className="truncate text-left font-medium">Student</span>
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          role === "student"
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
                    onClick={() => setRole("teacher")}
                    className={`min-w-0 rounded-xl border px-3 py-4 transition sm:px-4 ${
                      role === "teacher"
                        ? "border-[#4DB990] bg-[#B5EACB]/25 text-[#013F35] shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:border-[#4DB990]/40 hover:bg-[#4DB990]/[0.04]"
                    }`}
                  >
                    <div className="grid grid-cols-[20px_minmax(0,1fr)_18px] items-center gap-2 sm:gap-3">
                      <Users size={18} className="shrink-0" />
                      <span className="truncate text-left font-medium">Faculty</span>
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                          role === "teacher"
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
                  Full Name
                </label>
                <div className="relative">
                  <User
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#4DB990] focus:ring-4 focus:ring-[#B5EACB]/40"
                  />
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
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="username@university.edu"
                    className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#4DB990] focus:ring-4 focus:ring-[#B5EACB]/40"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-[1rem] font-semibold text-slate-700">
                  {role === "teacher" ? "Faculty ID" : "Student ID"}
                </label>
                <div className="relative">
                  <IdCard
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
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
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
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
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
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
                  disabled={isLoading}
                  className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#013F35] px-4 py-3 text-center text-[0.95rem] font-semibold text-white shadow-md transition hover:bg-[#012f28] disabled:opacity-60 disabled:cursor-not-allowed sm:text-[1rem]"
                >
                  {isLoading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span className="whitespace-nowrap">Creating…</span>
                    </>
                  ) : (
                    <>
                      <span className="whitespace-nowrap">Create Account</span>
                      <ArrowRight size={16} className="shrink-0" />
                    </>
                  )}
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