import React, { useContext, useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu, X, LayoutDashboard, BookOpen,
  FileWarning, ChevronDown, User, LogOut,
} from "lucide-react";
import { TeacherNavContext } from "../context/TeacherNavContext";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { name: "Dashboard", id: "dashboard", icon: LayoutDashboard },
  { name: "Courses",   id: "courses",   icon: BookOpen        },
  { name: "Appeals",   id: "appeals",   icon: FileWarning     },
];

const TeacherNavbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { activeSection, scrollToSection } = useContext(TeacherNavContext);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const profileRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target))
        setProfileOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const displayName = user?.name || "Teacher";

  const handleNav = (id) => {
    if (location.pathname !== "/teacher/dashboard") {
      navigate("/teacher/dashboard");
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    } else {
      scrollToSection(id);
    }
    setMenuOpen(false);
  };

  const desktopLinkClass = (isActive) =>
    `rounded-full px-7 py-2 text-[1rem] font-medium transition ${
      isActive
        ? "bg-[#B5EACB]/20 text-[#B5EACB]"
        : "text-green-100/80 hover:bg-white/10 hover:text-white"
    }`;

  const mobileLinkClass = (isActive) =>
    `flex items-center gap-3 rounded-xl px-4 py-3.5 text-[1.1rem] font-medium transition ${
      isActive
        ? "bg-[#B5EACB]/15 text-[#B5EACB]"
        : "text-green-100/80 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#05100E]">
      <div className="mx-auto flex h-23 w-full max-w-[1640px] items-center justify-between px-4 sm:px-6 lg:px-10">

        {/* Logo */}
        <div className="flex min-w-0 items-center">
          <Link to="/teacher/dashboard" className="flex min-w-0 items-center gap-3">
            <div className="flex h-16 w-16 lg:h-17 lg:w-17 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white/10 ring-1 ring-white/10">
              <img src="/sent_logo.png" alt="Sentry logo" className="h-13 w-13 lg:h-14 lg:w-14 object-contain" />
            </div>
            <div className="min-w-0">
              <h2 className="mt-1 text-2xl font-extrabold leading-none text-white">SENTRY</h2>
              <p className="mt-1.5 text-sm text-green-100/70">Academic Attendance Verification</p>
            </div>
          </Link>
        </div>

        {/* Desktop nav */}
        <nav className="hidden flex-1 justify-center lg:flex">
          <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-1.5 backdrop-blur-sm">
            {navItems.map((item) => (
              <button
                key={item.name}
                type="button"
                onClick={() => handleNav(item.id)}
                className={desktopLinkClass(activeSection === item.id)}
              >
                {item.name}
              </button>
            ))}
          </div>
        </nav>

        {/* Profile */}
        <div className="hidden items-center lg:flex" ref={profileRef}>
          <div className="relative">
            <button type="button" onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-6 py-2 shadow-sm transition hover:border-[#4DB990]/40 hover:bg-white/10">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#B5EACB]/20 text-[#B5EACB]">
                <User size={20} />
              </div>
              <div className="text-left">
                <p className="text-[1rem] font-semibold text-white">{displayName}</p>
                <p className="text-sm text-green-100/70">Instructor</p>
              </div>
              <ChevronDown size={16} className={`ml-3 text-green-100/70 transition-transform ${profileOpen ? "rotate-180" : ""}`} />
            </button>
            {profileOpen && (
              <div className="absolute right-0 top-[calc(100%+8px)] w-48 rounded-xl border border-white/10 bg-[#0a1f1a] p-2 shadow-xl">
                <button onClick={handleLogout} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-red-400 transition hover:bg-white/5">
                  <LogOut size={15} /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile toggle */}
        <button type="button" onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-[#B5EACB] lg:hidden">
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-t border-white/10 bg-[#05100E] lg:hidden">
          <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6">
            <div className="flex flex-col gap-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.name} type="button"
                    onClick={() => handleNav(item.id)}
                    className={mobileLinkClass(activeSection === item.id)}>
                    <Icon size={23} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#B5EACB]/20 text-[#B5EACB]">
                  <User size={20} />
                </div>
                <div>
                  <p className="text-base font-semibold text-white">{displayName}</p>
                  <p className="mt-0.5 text-sm text-green-100/70">Instructor</p>
                </div>
              </div>
              <button onClick={handleLogout} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-red-400 transition hover:bg-white/5">
                <LogOut size={14} /> Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default TeacherNavbar;