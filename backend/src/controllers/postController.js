const Post = require("../models/Post");
const User = require("../models/User");
const College = require("../models/College");

// @route   GET /api/posts
// @desc    Get all community posts for user's college
// @access  Protected
exports.getPosts = async (req, res) => {
  try {
    const collegeCode = (req.query.collegeCode || req.user.collegeCode || "").toUpperCase();
    let query = {};

    if (collegeCode) {
      query.collegeCode = collegeCode;
    } else if (req.user.collegeId) {
      query.collegeId = req.user.collegeId;
    }

    if (req.query.category && req.query.category !== "all") {
      query.category = req.query.category;
    }

    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(posts);
  } catch (error) {
    console.error("GET POSTS ERROR:", error);
    res.status(500).json({ message: "Server error fetching community posts" });
  }
};

// @route   POST /api/posts
// @desc    Create a new community post (with optional image)
// @access  Protected
exports.createPost = async (req, res) => {
  try {
    const { content, image, category } = req.body;

    if ((!content || !content.trim()) && !image) {
      return res.status(400).json({ message: "Please provide either post text or an image." });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    let authorName = user.name;
    let authorRole = user.role;
    let authorDepartment = user.department || user.branch || "";
    let authorImage = user.profileImage || "";

    if (user.role === "college_admin") {
      let college = null;
      if (user.collegeId) {
        college = await College.findById(user.collegeId);
      }
      if (!college && (user.collegeCode || req.body.collegeCode)) {
        college = await College.findOne({ code: (user.collegeCode || req.body.collegeCode).toUpperCase() });
      }
      authorName = college ? college.name : (req.body.authorName || "College Administration");
      authorRole = "college_admin";
      authorDepartment = "Official Circular";
      authorImage = college?.logo || "/colleges/dtc-logo.png";
    }

    const post = await Post.create({
      content: (content || "").trim(),
      image: image || "",
      authorId: user._id,
      authorName,
      authorRole,
      authorDepartment,
      authorPassingYear: user.passingYear,
      authorCompany: user.currentCompany || "",
      authorImage,
      collegeId: user.collegeId,
      collegeCode: user.collegeCode || req.body.collegeCode,
      category: category || "Announcement",
      likes: [],
      comments: [],
    });

    res.status(201).json(post);
  } catch (error) {
    console.error("CREATE POST ERROR:", error);
    res.status(500).json({ message: "Server error creating post" });
  }
};

// @route   PUT /api/posts/:id/like
// @desc    Toggle like on a post
// @access  Protected
exports.likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const userIdStr = req.user._id.toString();
    const alreadyLikedIndex = post.likes.findIndex((id) => id.toString() === userIdStr);

    if (alreadyLikedIndex > -1) {
      post.likes.splice(alreadyLikedIndex, 1);
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    res.json({
      success: true,
      likes: post.likes,
      likesCount: post.likes.length,
      liked: alreadyLikedIndex === -1,
    });
  } catch (error) {
    console.error("LIKE POST ERROR:", error);
    res.status(500).json({ message: "Server error toggling like" });
  }
};

// @route   POST /api/posts/:id/comment
// @desc    Add comment to a post
// @access  Protected
exports.commentPost = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: "Comment cannot be empty" });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const newComment = {
      authorId: req.user._id,
      authorName: req.user.name,
      authorRole: req.user.role,
      text: text.trim(),
      createdAt: new Date(),
    };

    post.comments.push(newComment);
    await post.save();

    res.status(201).json({ success: true, comments: post.comments });
  } catch (error) {
    res.status(500).json({ message: "Server error adding comment" });
  }
};

// @route   DELETE /api/posts/:id
// @desc    Delete post (author or admin)
// @access  Protected
exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const isAuthor = post.authorId.toString() === req.user._id.toString();
    const isSameName = req.user.name && post.authorName === req.user.name;
    const isAdmin = req.user.role === "college_admin" || req.user.role === "super_admin";

    if (!isAuthor && !isSameName && !isAdmin) {
      return res.status(403).json({ message: "Not authorized to delete this post" });
    }

    await Post.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Post deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error deleting post" });
  }
};
