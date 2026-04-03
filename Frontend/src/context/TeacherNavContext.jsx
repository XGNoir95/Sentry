import { createContext } from "react";

export const TeacherNavContext = createContext({
  activeSection: "dashboard",
  scrollToSection: () => {},});