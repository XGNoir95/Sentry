import { Router } from "express";
import { body } from "express-validator";
import { signup, login, logout, getMe } from "../controllers/authController.js";
import { authMiddleware } from "../middlewares/auth.js";
import validate from "../middlewares/validate.js";

const router = Router();

// ── POST /api/auth/signup ──────────────────────────────────────────────────
router.post(
  "/signup",
  validate([
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password must be at least 6 characters"),
    body("role")
      .optional()
      .isIn(["student", "teacher"])
      .withMessage("Role must be student or teacher"),
  ]),
  signup
);

// ── POST /api/auth/login ───────────────────────────────────────────────────
router.post(
  "/login",
  validate([
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
  ]),
  login
);

// ── POST /api/auth/logout ──────────────────────────────────────────────────
router.post("/logout", logout);

// ── GET /api/auth/me ───────────────────────────────────────────────────────
router.get("/me", authMiddleware, getMe);

export default router;
