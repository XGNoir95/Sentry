import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Student from "../models/Student.js";
import Teacher from "../models/Teacher.js";
import catchAsync from "../utils/catchAsync.js";
import apiResponse from "../utils/apiResponse.js";

// ── Helper: generate JWT ───────────────────────────────────────────────────
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

// ── POST /api/auth/signup ──────────────────────────────────────────────────
export const signup = catchAsync(async (req, res) => {
  const { name, email, password, role, student_id, department } = req.body;

  // Check for existing user
  const existing = await User.findOne({ email });
  if (existing) {
    return apiResponse(res, 400, "Email already registered");
  }

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    role: role || "student",
    student_id,
    department,
  });

  // Create role-specific profile
  if (user.role === "student") {
    await Student.create({
      student_id: student_id || `STU-${user._id.toString().slice(-8)}`,
      user: user._id,
      name: user.name,
      department,
    });
  } else if (user.role === "teacher") {
    await Teacher.create({
      teacher_id: student_id || `TCH-${user._id.toString().slice(-8)}`,
      user: user._id,
      name: user.name,
      department,
    });
  }

  const token = signToken(user._id);

  apiResponse(res, 201, "Account created successfully", {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      student_id: user.student_id,
      department: user.department,
    },
  });
});

// ── POST /api/auth/login ───────────────────────────────────────────────────
export const login = catchAsync(async (req, res) => {
  const { email, password, portal } = req.body;

  if (!email || !password) {
    return apiResponse(res, 400, "Email and password are required");
  }

  // Find user and include password field
  const user = await User.findOne({ email }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    return apiResponse(res, 401, "Invalid email or password");
  }

  // If portal is specified, verify role matches
  if (portal) {
    const portalRoleMap = { student: "student", faculty: "teacher" };
    const expectedRole = portalRoleMap[portal];
    if (expectedRole && user.role !== expectedRole) {
      return apiResponse(
        res,
        403,
        `This account is not registered as ${portal}`
      );
    }
  }

  const token = signToken(user._id);

  apiResponse(res, 200, "Login successful", {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      student_id: user.student_id,
      department: user.department,
    },
  });
});

// ── POST /api/auth/logout ──────────────────────────────────────────────────
export const logout = catchAsync(async (req, res) => {
  // JWT is stateless — client discards token
  apiResponse(res, 200, "Logged out successfully");
});

// ── GET /api/auth/me ───────────────────────────────────────────────────────
export const getMe = catchAsync(async (req, res) => {
  const user = req.user;

  let profile = null;
  if (user.role === "student") {
    profile = await Student.findOne({ user: user._id });
  } else if (user.role === "teacher") {
    profile = await Teacher.findOne({ user: user._id });
  }

  apiResponse(res, 200, "User profile retrieved", {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      student_id: user.student_id,
      department: user.department,
    },
    profile,
  });
});
