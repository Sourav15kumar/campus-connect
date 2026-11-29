const express = require("express");
const router = express.Router();
const {
  getThread,
  sendMessage,
  getConversations,
} = require("../controllers/messageController");
const { protect } = require("../middleware/authMiddleware");

router.get("/thread/:otherUserId", protect, getThread);
router.post("/send", protect, sendMessage);
router.get("/conversations", protect, getConversations);

module.exports = router;
