const express = require("express");
const router = express.Router();
const {
  registerCollege,
  verifyCollegeAccess,
  checkCollegeCode,
  searchColleges,
  getCollegeByCode,
  getCollegeStats,
  updateCollegeProfile,
  getCollegeStudents,
  updateStudentStatus,
  getCollegeAlumni,
  updateAlumniStatus,
} = require("../controllers/collegeController");
const {
  protect,
  authorize,
  requireCollegeTenant,
} = require("../middleware/authMiddleware");

// Public Routes
router.post("/register", registerCollege);
router.post("/verify-access", verifyCollegeAccess);
router.get("/check-code/:code", checkCollegeCode);
router.get("/search", searchColleges);
router.get("/:code/public", getCollegeByCode);

// College Admin Dashboard & Management Routes (Protected)
router.get(
  "/:code/stats",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  getCollegeStats
);

router.put(
  "/:code/profile",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  updateCollegeProfile
);

router.get(
  "/:code/students",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  getCollegeStudents
);

router.put(
  "/:code/students/:id/status",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  updateStudentStatus
);

router.get(
  "/:code/alumni",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  getCollegeAlumni
);

router.put(
  "/:code/alumni/:id/status",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  updateAlumniStatus
);

module.exports = router;
