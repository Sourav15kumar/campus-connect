const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload");
const {
  getProfile,
  getUserById,
  updateProfile,
  uploadProfileImage,
  uploadCoverImage,
  uploadResume,
} = require("../controllers/profileController");
const { protect } = require("../middleware/authMiddleware");

// GET current logged-in user profile
router.get("/me", protect, getProfile);

// GET specific member profile by ID
router.get("/member/:id", protect, getUserById);

// UPDATE profile details
router.put("/update", protect, updateProfile);

// UPLOAD profile picture
router.post(
  "/upload-profile",
  protect,
  (req, res, next) => {
    upload.fields([
      { name: "image", maxCount: 1 },
      { name: "file", maxCount: 1 },
      { name: "profile", maxCount: 1 },
      { name: "photo", maxCount: 1 },
    ])(req, res, (err) => {
      if (err) return res.status(400).json({ message: err.message });
      if (req.files) {
        req.file =
          req.files.image?.[0] ||
          req.files.file?.[0] ||
          req.files.profile?.[0] ||
          req.files.photo?.[0];
      }
      next();
    });
  },
  uploadProfileImage
);

// UPLOAD cover image
router.post(
  "/upload-cover",
  protect,
  (req, res, next) => {
    upload.fields([
      { name: "cover", maxCount: 1 },
      { name: "image", maxCount: 1 },
      { name: "file", maxCount: 1 },
      { name: "banner", maxCount: 1 },
    ])(req, res, (err) => {
      if (err) return res.status(400).json({ message: err.message });
      if (req.files) {
        req.file =
          req.files.cover?.[0] ||
          req.files.image?.[0] ||
          req.files.file?.[0] ||
          req.files.banner?.[0];
      }
      next();
    });
  },
  uploadCoverImage
);

// UPLOAD resume
router.post(
  "/upload-resume",
  protect,
  upload.single("resume"),
  uploadResume
);

module.exports = router;
