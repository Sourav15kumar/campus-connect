const express = require("express");
const router = express.Router();
const {
  getPosts,
  createPost,
  likePost,
  commentPost,
  deletePost,
} = require("../controllers/postController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getPosts);
router.post("/", protect, createPost);
router.put("/:id/like", protect, likePost);
router.post("/:id/comment", protect, commentPost);
router.delete("/:id", protect, deletePost);

module.exports = router;
