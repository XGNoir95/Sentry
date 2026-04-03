import { createContext } from "react";

export const NavContext = createContext({
  activeSection: "dashboard",
  scrollToSection: () => {},
});