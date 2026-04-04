import { Router } from "express";
import {
  getClasses,
  createClass,
  addStudents,
  getAttendanceByClass,
  getSessionDetail,
} from "../controllers/teacherController.js";
import { authMiddleware, teacherOnly } from "../middlewares/auth.js";

const router = Router();

// All teacher routes require authentication + teacher role
router.use(authMiddleware, teacherOnly);

router.get("/classes", getClasses);
router.post("/classes", createClass);
router.post("/classes/:classId/students", addStudents);
router.get("/attendance/:classId", getAttendanceByClass);
router.get("/session/:sessionId", getSessionDetail);

export default router;
