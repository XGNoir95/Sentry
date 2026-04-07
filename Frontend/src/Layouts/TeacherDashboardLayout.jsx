import React, { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import TeacherNavbar from "../components/TeacherNavbar"; // adjust path
import { TeacherNavContext } from "../context/TeacherNavContext"; // adjust path

const SECTION_IDS = ["dashboard", "courses", "appeals"];

const TeacherDashboardLayout = () => {
  const [activeSection, setActive] = useState("dashboard");

  /* ── Scroll-spy ─────────────────────────────────────────────────────── */
  useEffect(() => {
    const timeout = setTimeout(() => {
      const elements = SECTION_IDS
        .map((id) => document.getElementById(id))
        .filter(Boolean);

      if (elements.length === 0) return;

      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
          if (visible.length > 0) {
            const id = visible[0].target.id;
            setActive(id);
            window.history.replaceState(null, "", `#${id}`);
          }
        },
        { rootMargin: "-10% 0px -60% 0px", threshold: 0 }
      );

      elements.forEach((el) => observer.observe(el));
      return () => observer.disconnect();
    }, 150);

    return () => clearTimeout(timeout);
  }, []);

  /* ── Click handler ──────────────────────────────────────────────────── */
  const scrollToSection = (id) => {
    setActive(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${id}`);
    }
  };

  /* ── On mount: always start at top ─────────────────────────────────── */
  useEffect(() => {
    window.history.replaceState(null, "", window.location.pathname);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <TeacherNavContext.Provider value={{ activeSection, scrollToSection }}>
      <TeacherNavbar />
      <Outlet />
    </TeacherNavContext.Provider>
  );
};

export default TeacherDashboardLayout;