const express = require("express");
const router = express.Router();
const {
  getNetwork,
  sendRequest,
  respondRequest,
  getMyConnections,
} = require("../controllers/connectionController");
const { protect } = require("../middleware/authMiddleware");

router.get("/network", protect, getNetwork);
router.post("/request", protect, sendRequest);
router.put("/:id/respond", protect, respondRequest);
router.get("/my", protect, getMyConnections);

module.exports = router;
