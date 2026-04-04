import { Router } from "express";
import { uploadAttendance } from "../controllers/attendanceController.js";
import { authMiddleware, teacherOnly } from "../middlewares/auth.js";
import upload from "../middlewares/upload.js";

const router = Router();

// POST /api/attendance/upload — teacher uploads classroom image
router.post(
  "/upload",
  authMiddleware,
  teacherOnly,
  upload.single("image"),
  uploadAttendance
);

export default router;
