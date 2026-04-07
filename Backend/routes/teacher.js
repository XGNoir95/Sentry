import { Router } from "express";
import {
  getClasses,
  createClass,
  deleteClass,
  addStudents,
  getAttendanceByClass,
  getSessionDetail,
  getStats,
  getAppeals,
  resolveAppeal,
  removeStudent,
  postAnnouncement,
  deleteAnnouncement,
} from "../controllers/teacherController.js";
import { authMiddleware, teacherOnly } from "../middlewares/auth.js";

const router = Router();

// All teacher routes require authentication + teacher role
router.use(authMiddleware, teacherOnly);

router.get("/classes", getClasses);
router.post("/classes", createClass);
router.delete("/classes/:classId", deleteClass);
router.post("/classes/:classId/students", addStudents);
router.delete("/classes/:classId/students/:studentId", removeStudent);
router.post("/classes/:classId/announcements", postAnnouncement);
router.delete("/classes/:classId/announcements/:announcementId", deleteAnnouncement);
router.get("/attendance/:classId", getAttendanceByClass);
router.get("/session/:sessionId", getSessionDetail);
router.get("/stats", getStats);
router.get("/appeals", getAppeals);
router.patch("/appeals/:appealId", resolveAppeal);

export default router;
