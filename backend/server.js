const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const express = require("express");
const cors = require("cors");
const connectDB = require("./src/config/db");

const authRoutes = require("./src/routes/authRoutes");
const profileRoutes = require("./src/routes/profileRoutes");
const collegeRoutes = require("./src/routes/collegeRoutes");
const postRoutes = require("./src/routes/postRoutes");
const connectionRoutes = require("./src/routes/connectionRoutes");
const messageRoutes = require("./src/routes/messageRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Static file serving for uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Connect Database
connectDB();

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/colleges", collegeRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/connections", connectionRoutes);
app.use("/api/messages", messageRoutes);

app.get("/", (req, res) => {
  res.json({
    name: "Campus Connect Multi-College API",
    status: "healthy",
    version: "2.0.0",
    message: "Backend Running 🚀",
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
