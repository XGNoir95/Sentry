import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// ── Request interceptor: attach JWT & prevent caching ────────────────────
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("sentry_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Prevent browser caching by appending a timestamp to GET requests
    if (config.method === 'get') {
      config.params = { ...config.params, _t: new Date().getTime() };
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ── Response interceptor: handle 401 ───────────────────────────────────────
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("sentry_token");
      localStorage.removeItem("sentry_user");
      // Only redirect if not already on login page
      if (
        window.location.pathname !== "/" &&
        window.location.pathname !== "/register"
      ) {
        window.location.href = "/";
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth API ───────────────────────────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post("/auth/login", data),
  signup: (data) => api.post("/auth/signup", data),
  logout: () => api.post("/auth/logout"),
  getMe: () => api.get("/auth/me"),
};

// ── Student API ────────────────────────────────────────────────────────────
export const studentAPI = {
  getDashboard: () => api.get("/student/dashboard"),
  getCourses: () => api.get("/student/courses"),
  getAttendance: () => api.get("/student/attendance"),
  getAttendanceByClass: (classId) =>
    api.get(`/student/attendance/${classId}`),
  joinClass: (classCode) =>
    api.post("/student/join-class", { classCode }),
  leaveClass: (classId) =>
    api.post("/student/leave-class", { classId }),
  submitAppeal: (attendanceRecordId, reason) =>
    api.post("/student/appeal", { attendanceRecordId, reason }),
  getAppeals: () => api.get("/student/appeals"),
};

// ── Teacher API ────────────────────────────────────────────────────────────
export const teacherAPI = {
  getClasses: () => api.get("/teacher/classes"),
  createClass: (data) => api.post("/teacher/classes", data),
  deleteClass: (classId) => api.delete(`/teacher/classes/${classId}`),
  addStudents: (classId, studentIds) =>
    api.post(`/teacher/classes/${classId}/students`, {
      student_ids: studentIds,
    }),
  getAttendanceByClass: (classId) =>
    api.get(`/teacher/attendance/${classId}`),
  getSessionDetail: (sessionId) =>
    api.get(`/teacher/session/${sessionId}`),
  getStats: () => api.get("/teacher/stats"),
  getAppeals: () => api.get("/teacher/appeals"),
  resolveAppeal: (appealId, status, teacherNote) =>
    api.patch(`/teacher/appeals/${appealId}`, { status, teacherNote }),
  removeStudent: (classId, studentId) => 
    api.delete(`/teacher/classes/${classId}/students/${studentId}`),
  postAnnouncement: (classId, text) => 
    api.post(`/teacher/classes/${classId}/announcements`, { text }),
  deleteAnnouncement: (classId, announcementId) =>
    api.delete(`/teacher/classes/${classId}/announcements/${announcementId}`),
};

// ── Attendance API ─────────────────────────────────────────────────────────
export const attendanceAPI = {
  upload: (formData) =>
    api.post("/attendance/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};

export default api;
