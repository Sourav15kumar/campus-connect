const User = require("../models/User");
const College = require("../models/College");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Generate JWT with role & tenant context
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
      collegeId: user.collegeId,
      collegeCode: user.collegeCode,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE || "7d",
    }
  );
};

// @route POST /api/auth/register
exports.registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = "student",
      collegeCode,
      enrollmentNumber,
      department,
      course,
      admissionYear,
      passingYear,
      currentCompany,
      designation,
      industry,
      linkedinUrl,
      skills,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required" });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check user exists
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists with this email" });
    }

    let collegeRef = null;
    let initialStatus = "approved";

    // Validate college if code provided
    if (collegeCode && collegeCode.trim()) {
      const cleanCode = collegeCode.toUpperCase().trim();
      collegeRef = await College.findOne({ code: cleanCode, status: "active" });

      if (!collegeRef) {
        return res.status(400).json({
          message: `College with code '${cleanCode}' does not exist or is not active. Please check the code.`,
        });
      }

      // Check approval requirements
      if (role === "alumni" && collegeRef.settings?.requireAdminApprovalForAlumni) {
        initialStatus = "pending";
      } else if (role === "student" && collegeRef.settings?.requireAdminApprovalForStudents) {
        initialStatus = "pending";
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
      name: name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      role: ["student", "alumni"].includes(role) ? role : "student",
      collegeId: collegeRef ? collegeRef._id : null,
      collegeCode: collegeRef ? collegeRef.code : "",
      college: collegeRef ? collegeRef.name : (req.body.college || ""),
      status: initialStatus,
      enrollmentNumber: enrollmentNumber ? enrollmentNumber.trim() : "",
      department: department || "",
      course: course || "",
      branch: department || req.body.branch || "",
      admissionYear: admissionYear ? Number(admissionYear) : undefined,
      passingYear: passingYear ? Number(passingYear) : undefined,
      currentCompany: currentCompany || "",
      designation: designation || "",
      industry: industry || "",
      linkedinUrl: linkedinUrl || "",
      skills: Array.isArray(skills) ? skills : (skills ? skills.split(",").map((s) => s.trim()) : []),
    });

    const token = generateToken(user);

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      collegeId: user.collegeId,
      collegeCode: user.collegeCode,
      collegeName: collegeRef ? collegeRef.name : user.college,
      token,
    });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({ message: error.message || "Server Error" });
  }
};

// @route POST /api/auth/login
exports.loginUser = async (req, res) => {
  try {
    const { email, password, collegeCode } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail });

    if (!user) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    if (user.status === "suspended") {
      return res.status(403).json({
        message: "Your account has been suspended by your college administration.",
      });
    }

    // If portal login specified a collegeCode, verify alignment unless super_admin
    if (collegeCode && collegeCode.trim() && user.role !== "super_admin") {
      const cleanTarget = collegeCode.toUpperCase().trim();
      if (user.collegeCode && user.collegeCode !== cleanTarget) {
        return res.status(403).json({
          message: `Your account belongs to college '${user.collegeCode}', not '${cleanTarget}'. Please log in through your college's portal.`,
        });
      }
    }

    // Fetch college details if linked
    let collegeData = null;
    if (user.collegeId) {
      collegeData = await College.findById(user.collegeId).select(
        "name code slug logo coverImage settings"
      );
    }

    const token = generateToken(user);

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      collegeId: user.collegeId,
      collegeCode: user.collegeCode,
      college: collegeData,
      profileImage: user.profileImage,
      coverImage: user.coverImage,
      token,
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};

// @route GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    let collegeData = null;
    if (user.collegeId) {
      collegeData = await College.findById(user.collegeId).select(
        "name code slug logo coverImage settings departments batches"
      );
    }

    res.json({
      ...user.toObject(),
      collegeDetails: collegeData,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error retrieving session" });
  }
};