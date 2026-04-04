import { Router } from "express";
import {
  getDashboard,
  getCourses,
  getAttendance,
  getAttendanceByClass,
  joinClass,
} from "../controllers/studentController.js";
import { authMiddleware, studentOnly } from "../middlewares/auth.js";

const router = Router();

// All student routes require authentication + student role
router.use(authMiddleware, studentOnly);

router.get("/dashboard", getDashboard);
router.get("/courses", getCourses);
router.get("/attendance", getAttendance);
router.get("/attendance/:classId", getAttendanceByClass);
router.post("/join-class", joinClass);

export default router;
