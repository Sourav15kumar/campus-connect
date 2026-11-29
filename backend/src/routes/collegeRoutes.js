const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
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
  deleteStudent,
  addSingleStudent,
  getCollegeAlumni,
  updateAlumniStatus,
  deleteAlumni,
  uploadRoster,
  uploadAlumniRoster,
  graduateBatch,
  updateEmailSettings,
  sendTestEmail,
  getCollegeEvents,
  createCollegeEvent,
  updateCollegeEvent,
  deleteCollegeEvent,
  getCollegeOpportunities,
  createCollegeOpportunity,
  updateCollegeOpportunity,
  deleteCollegeOpportunity,
  getCollegeNotices,
  createCollegeNotice,
  deleteCollegeNotice,
} = require("../controllers/collegeController");
const {
  protect,
  authorize,
  requireCollegeTenant,
} = require("../middleware/authMiddleware");

// Public Routes
router.post("/register", registerCollege);
router.post("/upload-media", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No file provided" });
  }
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ success: true, url: fileUrl });
});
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

router.delete(
  "/:code/students/:id",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  deleteStudent
);

router.post(
  "/:code/students/single",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  addSingleStudent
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

router.delete(
  "/:code/alumni/:id",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  deleteAlumni
);

router.put(
  "/:code/email-settings",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  updateEmailSettings
);

router.post(
  "/:code/email-settings/test",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  sendTestEmail
);

router.post(
  "/:code/roster",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  upload.single("file"),
  uploadRoster
);

router.post(
  "/:code/alumni-roster",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  upload.single("file"),
  uploadAlumniRoster
);

router.post(
  "/:code/students/graduate-batch",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  graduateBatch
);

// Campus Events & Meets
router.get("/:code/events", getCollegeEvents);

router.post(
  "/:code/events",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  createCollegeEvent
);

router.put(
  "/:code/events/:eventId",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  updateCollegeEvent
);

router.delete(
  "/:code/events/:eventId",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  deleteCollegeEvent
);

// Internships, Jobs & Placement Drives
router.get("/:code/opportunities", getCollegeOpportunities);

router.post(
  "/:code/opportunities",
  protect,
  authorize("college_admin", "alumni", "super_admin"),
  requireCollegeTenant,
  createCollegeOpportunity
);

router.put(
  "/:code/opportunities/:id",
  protect,
  updateCollegeOpportunity
);

router.delete(
  "/:code/opportunities/:id",
  protect,
  deleteCollegeOpportunity
);

// Academic Notices, Datesheets & Timetables (14-day auto-expiry)
router.get("/:code/notices", getCollegeNotices);

router.post(
  "/:code/notices",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  createCollegeNotice
);

router.delete(
  "/:code/notices/:id",
  protect,
  authorize("college_admin", "super_admin"),
  requireCollegeTenant,
  deleteCollegeNotice
);

module.exports = router;
