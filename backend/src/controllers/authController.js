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
    let initialStatus = "pending"; // Default is pending: requires admin approval unless pre-approved in roster spreadsheet

    // Validate college if code provided
    if (collegeCode && collegeCode.trim()) {
      const cleanCode = collegeCode.toUpperCase().trim();
      collegeRef = await College.findOne({ code: cleanCode, status: "active" });

      if (!collegeRef) {
        return res.status(400).json({
          message: `College with code '${cleanCode}' does not exist or is not active. Please check the code.`,
        });
      }

      // Check approval requirements:
      // Only if student/alumni email was pre-uploaded in college spreadsheet roster -> Instant Auto-Approval!
      const isRosterEmail = collegeRef.studentRoster?.some(
        (item) => item.email?.toLowerCase() === cleanEmail
      );

      if (isRosterEmail) {
        initialStatus = "approved";
      } else {
        // Any student or alumni registering through the form directly must be approved by the college admin!
        initialStatus = "pending";
      }
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const currentYear = new Date().getFullYear();
    const isStudent = role === "student";
    const admYear = admissionYear ? Number(admissionYear) : currentYear;
    // CRITICAL: A student's passingYear must NEVER be in the past! It must be in the future!
    const passYear = isStudent
      ? (passingYear && Number(passingYear) > currentYear ? Number(passingYear) : admYear + 4)
      : (passingYear ? Number(passingYear) : currentYear - 1);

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
      admissionYear: isStudent ? admYear : (admissionYear ? Number(admissionYear) : undefined),
      passingYear: passYear,
      currentCompany: currentCompany || "",
      designation: designation || "",
      industry: industry || "",
      linkedinUrl: linkedinUrl || "",
      skills: Array.isArray(skills) ? skills : (skills ? skills.split(",").map((s) => s.trim()) : []),
    });

    const token = generateToken(user);

    const userObj = user.toObject();
    delete userObj.password;

    res.status(201).json({
      ...userObj,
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
    const { email, password, collegeCode, expectedRole } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const cleanEmail = email.toLowerCase().trim();
    let user = await User.findOne({ email: cleanEmail });
    if (!user) {
      // Support login via enrollment number as identifier
      user = await User.findOne({
        enrollmentNumber: { $regex: new RegExp(`^${cleanEmail}$`, "i") },
      });
    }

    if (!user) {
      return res.status(401).json({ message: "Invalid email/enrollment number or password" });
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

    // Role verification against tab selected by user
    if (expectedRole && user.role !== "super_admin" && expectedRole !== user.role) {
      const roleLabels = {
        student: "Student",
        alumni: "Alumni",
        college_admin: "College Administrator",
      };
      const correctTab = roleLabels[user.role] || user.role;
      return res.status(400).json({
        message: `This account is registered as a ${correctTab}. Please select the '${correctTab}' tab to sign in.`,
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

    // Automatic graduation / passout check:
    // Only graduate students who are ALREADY APPROVED and whose passingYear is strictly in the past (< currentYear).
    // NEVER auto-approve or graduate a pending student or a newly registered student!
    const currentYear = new Date().getFullYear();
    let graduatedNow = false;
    if (
      user.role === "student" &&
      user.status === "approved" && // MUST BE ALREADY APPROVED BY COLLEGE ADMIN!
      user.passingYear &&
      Number(user.passingYear) < currentYear // ONLY STRICTLY PAST YEARS!
    ) {
      user.role = "alumni";
      await user.save();
      graduatedNow = true;
    }

    // Fetch college details if linked
    let collegeData = null;
    if (user.collegeId) {
      collegeData = await College.findById(user.collegeId).select(
        "name code slug logo coverImage settings"
      );
    }

    const token = generateToken(user);

    const userObj = user.toObject();
    delete userObj.password;

    res.json({
      ...userObj,
      college: collegeData,
      token,
      graduatedTransition: graduatedNow,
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
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Auto-promote passed-out students to alumni
    const currentYear = new Date().getFullYear();
    let graduatedNow = false;
    if (
      user.role === "student" &&
      ((user.passingYear && user.passingYear <= currentYear) ||
       (user.admissionYear && user.admissionYear + 4 <= currentYear))
    ) {
      user.role = "alumni";
      user.status = "approved";
      await user.save();
      graduatedNow = true;
    }

    let collegeData = null;
    if (user.collegeId) {
      collegeData = await College.findById(user.collegeId).select(
        "name code slug logo coverImage settings departments batches"
      );
    }

    res.json({
      ...user.toObject(),
      collegeDetails: collegeData,
      graduatedTransition: graduatedNow,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error retrieving session" });
  }
};

// @route POST /api/auth/change-password
// @desc  Change password (especially after initial random password login)
// @access Protected
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Both current password and new password are required." });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters long." });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User account not found." });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password does not match. Please verify and try again." });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.mustChangePassword = false;
    user.tempPassword = "";
    await user.save();

    res.json({
      success: true,
      message: "Password changed successfully! You can now use your new password.",
    });
  } catch (error) {
    console.error("Change Password Error:", error);
    res.status(500).json({ message: "Server error updating password" });
  }
};