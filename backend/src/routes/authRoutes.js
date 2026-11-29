const express = require("express");
const router = express.Router();
const {
  registerUser,
  loginUser,
  getMe,
  changePassword,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/change-password", protect, changePassword);
router.get("/me", protect, getMe);
router.get("/profile", protect, getMe);

module.exports = router;