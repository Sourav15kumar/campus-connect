const College = require("../models/College");
const User = require("../models/User");
const CampusEvent = require("../models/CampusEvent");
const Opportunity = require("../models/Opportunity");
const Announcement = require("../models/Announcement");
const AuditLog = require("../models/AuditLog");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const XLSX = require("xlsx");
const fs = require("fs");
const { sendStudentCredentialsEmail, sendAlumniCredentialsEmail, sendStatusUpdateEmail, sendTestEmailDirect, sendAlumniDriveNotificationEmail } = require("../utils/mailer");

// Generate JWT token with tenant and role context
const generateToken = (user, college) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
      collegeId: college ? college._id : user.collegeId,
      collegeCode: college ? college.code : user.collegeCode,
    },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || "7d" }
  );
};

// Helper: Slug generator
const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
};

// Helper: Process student email roster & auto-provision instant credentials
const processStudentRoster = async (college, rosterData) => {
  if (!rosterData) return { addedCount: 0, credentials: [] };

  let entries = [];
  if (Array.isArray(rosterData)) {
    entries = rosterData;
  } else if (typeof rosterData === "object" && rosterData !== null && rosterData.email) {
    entries = [rosterData];
  } else if (typeof rosterData === "string") {
    const rawLines = rosterData.split(/\r?\n/).filter((l) => l.trim().length > 0);

    // Check if the lines are individual fields of 1 student (e.g. 4 lines: Name \n Email \n Roll \n Dept)
    const hasEmailLines = rawLines.filter((l) => l.includes("@"));
    if (
      rawLines.length >= 2 &&
      rawLines.length <= 5 &&
      hasEmailLines.length === 1 &&
      !rawLines.some((l) => l.includes(",") || l.includes("\t") || l.includes("|"))
    ) {
      // Single student pasted line-by-line!
      const emailLine = rawLines.find((l) => l.includes("@")).trim();
      const nonEmail = rawLines.filter((l) => !l.includes("@")).map((l) => l.trim());
      const rollLine = nonEmail.find((l) => /^[A-Za-z0-9_-]{4,20}$/.test(l) && /\d/.test(l)) || "";
      const deptLine = nonEmail.find((l) => l !== rollLine && /engineering|science|tech|computer|cse|it|ece|bca|mca|mba|management/i.test(l)) || "";
      const nameLine = nonEmail.find((l) => l !== rollLine && l !== deptLine) || nonEmail[0] || "";

      entries = [{
        email: emailLine,
        name: nameLine || emailLine.split("@")[0],
        enrollmentNumber: rollLine,
        department: deptLine,
      }];
    } else {
      // Multiple lines, each line may be delimited by comma, tab (\t), or pipe (|)
      entries = rawLines.map((line) => {
        let parts = [];
        if (line.includes("\t")) {
          parts = line.split("\t").map((p) => p.trim());
        } else if (line.includes("|")) {
          parts = line.split("|").map((p) => p.trim());
        } else {
          parts = line.split(",").map((p) => p.trim());
        }

        const emailCell = parts.find((p) => p.includes("@")) || "";
        const nonEmail = parts.filter((p) => p !== emailCell);
        const rollCell = nonEmail.find((p) => /^[A-Za-z0-9_-]{4,20}$/.test(p) && /\d/.test(p)) || "";
        const deptCell = nonEmail.find((p) => p !== rollCell && /engineering|science|tech|computer|cse|it|ece|bca|mca|mba|management/i.test(p)) || "";
        const nameCell = nonEmail.find((p) => p !== rollCell && p !== deptCell) || nonEmail[0] || "";

        return {
          email: emailCell,
          name: nameCell,
          enrollmentNumber: rollCell,
          department: deptCell,
        };
      }).filter((e) => e.email && e.email.includes("@"));
    }
  }

  const generatedCredentials = [];

  for (const item of entries) {
    if (!item.email || !item.email.includes("@")) continue;
    const cleanEmail = item.email.toLowerCase().trim();

    const currentYear = new Date().getFullYear();
    const existingUser = await User.findOne({ email: cleanEmail });
    const randNum = Math.floor(1000 + Math.random() * 9000);
    const tempPassword = `Campus@${randNum}`;
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const studentName = item.name && item.name.trim() 
      ? item.name.trim() 
      : cleanEmail.split("@")[0];

    if (!existingUser) {
      await User.create({
        name: studentName,
        email: cleanEmail,
        password: hashedPassword,
        role: "student",
        collegeId: college._id,
        collegeCode: college.code,
        college: college.name,
        enrollmentNumber: item.enrollmentNumber ? item.enrollmentNumber.trim() : "",
        department: item.department ? item.department.trim() : "",
        branch: item.department ? item.department.trim() : "",
        admissionYear: currentYear,
        passingYear: currentYear + 4,
        status: "approved",
        mustChangePassword: true,
        tempPassword: tempPassword,
      });

      generatedCredentials.push({
        email: cleanEmail,
        name: studentName,
        enrollmentNumber: item.enrollmentNumber || "",
        department: item.department || "",
        tempPassword: tempPassword,
      });

      college.studentRoster.push({
        email: cleanEmail,
        name: studentName,
        enrollmentNumber: item.enrollmentNumber || "",
        department: item.department || "",
        tempPassword: tempPassword,
        addedAt: new Date(),
      });

      // Send credential email notification automatically
      await sendStudentCredentialsEmail({
        email: cleanEmail,
        name: studentName,
        tempPassword: tempPassword,
        collegeName: college.name,
        collegeCode: college.code,
        emailSettings: college.emailSettings,
      });
    } else {
      // Existing user provision / reset: ensure active verified student status with credentials
      existingUser.role = "student";
      existingUser.status = "approved";
      existingUser.collegeId = college._id;
      existingUser.collegeCode = college.code;
      existingUser.college = college.name;
      existingUser.password = hashedPassword;
      existingUser.mustChangePassword = true;
      existingUser.tempPassword = tempPassword;
      if (studentName) existingUser.name = studentName;
      if (item.enrollmentNumber) existingUser.enrollmentNumber = item.enrollmentNumber.trim();
      if (item.department) {
        existingUser.department = item.department.trim();
        existingUser.branch = item.department.trim();
      }
      existingUser.admissionYear = existingUser.admissionYear || currentYear;
      existingUser.passingYear = currentYear + 4;
      await existingUser.save();

      generatedCredentials.push({
        email: cleanEmail,
        name: existingUser.name,
        enrollmentNumber: existingUser.enrollmentNumber || "",
        department: existingUser.department || "",
        tempPassword: tempPassword,
      });

      const rosterIdx = college.studentRoster.findIndex(
        (r) => r.email && r.email.toLowerCase() === cleanEmail
      );
      if (rosterIdx >= 0) {
        college.studentRoster[rosterIdx].name = existingUser.name;
        college.studentRoster[rosterIdx].enrollmentNumber = existingUser.enrollmentNumber || "";
        college.studentRoster[rosterIdx].department = existingUser.department || "";
        college.studentRoster[rosterIdx].tempPassword = tempPassword;
      } else {
        college.studentRoster.push({
          email: cleanEmail,
          name: existingUser.name,
          enrollmentNumber: existingUser.enrollmentNumber || item.enrollmentNumber || "",
          department: existingUser.department || item.department || "",
          tempPassword: tempPassword,
          addedAt: new Date(),
        });
      }

      await sendStudentCredentialsEmail({
        email: cleanEmail,
        name: existingUser.name,
        tempPassword: tempPassword,
        collegeName: college.name,
        collegeCode: college.code,
        emailSettings: college.emailSettings,
      });
    }
  }

  await college.save();
  return { addedCount: generatedCredentials.length, credentials: generatedCredentials };
};

// @route   POST /api/colleges/register
// @desc    Register a new college and create its master administrator account
// @access  Public
exports.registerCollege = async (req, res) => {
  try {
    const {
      name,
      code,
      website,
      location,
      officialEmail,
      emailDomain,
      type,
      contactPhone,
      description,
      adminName,
      adminDesignation,
      adminEmail,
      adminPassword,
      logo,
      coverImage,
      accessPasscode,
    } = req.body;

    // Validate required fields
    if (!name || !officialEmail || !adminName || !adminEmail || !adminPassword) {
      return res.status(400).json({
        message: "Please provide all required fields including college name, official email, and admin details.",
      });
    }

    // Determine normalized code & slug
    const cleanCode = (code || name.replace(/[^a-zA-Z0-9]/g, "").slice(0, 8)).toUpperCase().trim();
    const cleanSlug = slugify(name);

    // Check for duplicate college name or code
    const existingCollege = await College.findOne({
      $or: [{ code: cleanCode }, { name: { $regex: new RegExp(`^${name.trim()}$`, "i") } }],
    });

    if (existingCollege) {
      if (existingCollege.code === cleanCode) {
        return res.status(400).json({
          message: `College Code '${cleanCode}' is already taken. Please choose a different unique code.`,
        });
      }
      return res.status(400).json({
        message: `A college with name '${name}' is already registered on Campus Connect.`,
      });
    }

    // Check if admin email is already used
    const existingUser = await User.findOne({ email: adminEmail.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({
        message: `An account with email '${adminEmail}' already exists. Please use a unique administrator email.`,
      });
    }

    // Hash admin password
    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    // Create College record
    const college = new College({
      name: name.trim(),
      code: cleanCode,
      slug: cleanSlug,
      website: website ? website.trim() : "",
      location: location ? location.trim() : "",
      officialEmail: officialEmail.toLowerCase().trim(),
      emailDomain: emailDomain ? emailDomain.toLowerCase().trim() : "",
      type: type || "University / Institute",
      contactPhone: contactPhone ? contactPhone.trim() : "",
      description: description || `Welcome to ${name.trim()} on Campus Connect.`,
      logo: logo || "",
      coverImage: coverImage || "",
      accessPasscode: accessPasscode ? accessPasscode.trim() : "CAMPUS123",
      status: "active", // Active immediately for instant onboarding
      administrator: {
        name: adminName.trim(),
        designation: adminDesignation || "Authorized College Administrator",
        email: adminEmail.toLowerCase().trim(),
      },
    });

    await college.save();

    // Create Authorized College Administrator User
    const adminUser = await User.create({
      name: adminName.trim(),
      email: adminEmail.toLowerCase().trim(),
      password: hashedPassword,
      role: "college_admin",
      collegeId: college._id,
      collegeCode: college.code,
      status: "approved",
      college: college.name,
      designation: adminDesignation || "Authorized College Administrator",
    });

    // Update administrator userId reference
    college.administrator.userId = adminUser._id;
    await college.save();

    // Record audit log
    await AuditLog.create({
      collegeId: college._id,
      action: "COLLEGE_REGISTERED",
      targetType: "college",
      targetId: college._id,
      performedBy: adminUser._id,
      performerRole: "college_admin",
      details: { collegeName: college.name, code: college.code },
    });

    // Process student roster if provided during registration
    let rosterResult = { addedCount: 0, credentials: [] };
    if (req.body.rosterData) {
      rosterResult = await processStudentRoster(college, req.body.rosterData);
    }

    const token = generateToken(adminUser, college);

    res.status(201).json({
      success: true,
      message: "College registered successfully! Your portal is ready.",
      token,
      rosterSummary: {
        provisionedCount: rosterResult.addedCount,
        credentials: rosterResult.credentials,
      },
      college: {
        _id: college._id,
        name: college.name,
        code: college.code,
        slug: college.slug,
        logo: college.logo,
        coverImage: college.coverImage,
        location: college.location,
        website: college.website,
        departments: college.departments,
        batches: college.batches,
        settings: college.settings,
      },
      user: {
        _id: adminUser._id,
        name: adminUser.name,
        email: adminUser.email,
        role: adminUser.role,
        collegeCode: adminUser.collegeCode,
        collegeId: adminUser.collegeId,
      },
    });
  } catch (error) {
    console.error("College Registration Error:", error);
    res.status(500).json({ message: error.message || "Failed to register college" });
  }
};

// @route   POST /api/colleges/verify-access
// @desc    Verify student/alumni college passcode to enter college portal
// @access  Public
exports.verifyCollegeAccess = async (req, res) => {
  try {
    const { collegeCode, accessPasscode } = req.body;
    if (!collegeCode || !collegeCode.trim()) {
      return res.status(400).json({ message: "College code or identifier is required" });
    }

    const cleanCode = collegeCode.toUpperCase().trim();
    const college = await College.findOne({
      $or: [{ code: cleanCode }, { slug: cleanCode.toLowerCase() }],
      status: "active",
    });

    if (!college) {
      return res.status(404).json({ message: `College with code '${cleanCode}' not found or not active.` });
    }

    // Check passcode if configured on college
    if (college.accessPasscode && college.accessPasscode.trim()) {
      const providedPasscode = (accessPasscode || "").trim();
      if (!providedPasscode || providedPasscode !== college.accessPasscode.trim()) {
        return res.status(401).json({
          message: "Incorrect College Access Passcode. Please check with your college admin.",
        });
      }
    }

    res.json({
      success: true,
      college: {
        name: college.name,
        code: college.code,
        slug: college.slug,
        logo: college.logo,
        coverImage: college.coverImage,
        location: college.location,
        type: college.type,
        website: college.website,
        departments: college.departments,
        batches: college.batches,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error verifying college access" });
  }
};

// @route   GET /api/colleges/check-code/:code
// @desc    Check whether a college code is available
// @access  Public
exports.checkCollegeCode = async (req, res) => {
  try {
    const rawCode = (req.params.code || "").toUpperCase().trim();
    if (!rawCode) {
      return res.status(400).json({ available: false, message: "Code cannot be empty" });
    }

    const college = await College.findOne({ code: rawCode });
    if (college) {
      return res.json({ available: false, message: "Code is already in use by another college" });
    }

    res.json({ available: true, message: "Code is available" });
  } catch (error) {
    res.status(500).json({ message: "Server error checking code" });
  }
};

// @route   GET /api/colleges/search
// @desc    List and search active colleges for Find Your College dropdown & landing page
// @access  Public
exports.searchColleges = async (req, res) => {
  try {
    const { query } = req.query;
    let filter = { status: "active" };

    if (query && query.trim()) {
      const regex = new RegExp(query.trim(), "i");
      filter.$or = [{ name: regex }, { code: regex }, { location: regex }];
    }

    const colleges = await College.find(filter)
      .select("name code slug logo coverImage location type website departments")
      .sort({ createdAt: -1 })
      .limit(20);

    res.json(colleges);
  } catch (error) {
    res.status(500).json({ message: "Server error searching colleges" });
  }
};

// @route   GET /api/colleges/:code/public
// @desc    Get college branding, portal info, and public statistics
// @access  Public
exports.getCollegeByCode = async (req, res) => {
  try {
    const code = (req.params.code || "").toUpperCase().trim();

    const college = await College.findOne({
      $or: [{ code }, { slug: code.toLowerCase() }],
    });

    if (!college) {
      return res.status(404).json({ message: `College with identifier '${code}' not found` });
    }

    // Compute actual public metrics
    const [studentCount, alumniCount, eventCount, opportunityCount] = await Promise.all([
      User.countDocuments({ collegeId: college._id, role: "student", status: "approved" }),
      User.countDocuments({ collegeId: college._id, role: "alumni", status: "approved" }),
      CampusEvent.countDocuments({ collegeId: college._id, status: "published" }),
      Opportunity.countDocuments({ collegeId: college._id, status: "active" }),
    ]);

    // Fetch upcoming published events for public preview
    const upcomingEvents = await CampusEvent.find({
      collegeId: college._id,
      status: "published",
      date: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) },
    })
      .sort({ date: 1 })
      .limit(3)
      .select("title description date time venue organizer category coverImage");

    res.json({
      _id: college._id,
      name: college.name,
      code: college.code,
      slug: college.slug,
      logo: college.logo,
      coverImage: college.coverImage,
      description: college.description,
      location: college.location,
      website: college.website,
      type: college.type,
      departments: college.departments,
      batches: college.batches,
      settings: college.settings,
      stats: {
        students: studentCount,
        alumni: alumniCount,
        events: eventCount,
        opportunities: opportunityCount,
      },
      upcomingEvents,
    });
  } catch (error) {
    console.error("Get College By Code Error:", error);
    res.status(500).json({ message: "Server error retrieving college portal" });
  }
};

// @route   GET /api/colleges/:code/stats
// @desc    College Admin Dashboard real statistics
// @access  Protected (College Admin or Super Admin)
exports.getCollegeStats = async (req, res) => {
  try {
    const code = (req.params.code || "").toUpperCase().trim();
    const college = await College.findOne({ code });

    if (!college) {
      return res.status(404).json({ message: "College not found" });
    }

    // Ensure authorized admin access
    if (req.user.role !== "super_admin" && req.user.collegeCode !== code) {
      return res.status(403).json({ message: "Not authorized to access statistics for this college" });
    }

    const now = new Date();

    const [
      verifiedStudents,
      verifiedAlumni,
      pendingStudents,
      pendingAlumni,
      totalEvents,
      upcomingEvents,
      totalOpportunities,
      activeOpportunities,
      recentUsers,
    ] = await Promise.all([
      User.countDocuments({ collegeId: college._id, role: "student", status: "approved" }),
      User.countDocuments({ collegeId: college._id, role: "alumni", status: "approved" }),
      User.countDocuments({ collegeId: college._id, role: "student", status: "pending" }),
      User.countDocuments({ collegeId: college._id, role: "alumni", status: "pending" }),
      CampusEvent.countDocuments({ collegeId: college._id }),
      CampusEvent.countDocuments({ collegeId: college._id, date: { $gte: now }, status: "published" }),
      Opportunity.countDocuments({ collegeId: college._id }),
      Opportunity.countDocuments({ collegeId: college._id, status: "active" }),
      User.find({ collegeId: college._id })
        .sort({ createdAt: -1 })

        .limit(6)
        .select("name email role status department admissionYear passingYear profileImage createdAt"),
    ]);

    res.json({
      success: true,
      college: {
        name: college.name,
        code: college.code,
        logo: college.logo,
        coverImage: college.coverImage,
        emailSettings: college.emailSettings,
      },
      metrics: {
        verifiedStudents,
        verifiedAlumni,
        pendingStudents,
        pendingAlumni,
        totalEvents,
        upcomingEvents,
        totalOpportunities,
        activeOpportunities,
      },
      recentRegistrations: recentUsers,
    });
  } catch (error) {
    console.error("College Stats Error:", error);
    res.status(500).json({ message: "Error fetching college statistics" });
  }
};

// @route   PUT /api/colleges/:code/profile
// @desc    Update college profile, branding, departments, batches, settings
// @access  Protected (College Admin only)
exports.updateCollegeProfile = async (req, res) => {
  try {
    const code = (req.params.code || "").toUpperCase().trim();
    const college = await College.findOne({ code });

    if (!college) {
      return res.status(404).json({ message: "College not found" });
    }

    if (req.user.role !== "super_admin" && req.user.collegeCode !== code) {
      return res.status(403).json({ message: "Forbidden: You cannot modify another college's profile" });
    }

    const {
      description,
      location,
      website,
      contactPhone,
      departments,
      batches,
      settings,
      logo,
      coverImage,
    } = req.body;

    if (description !== undefined) college.description = description;
    if (location !== undefined) college.location = location;
    if (website !== undefined) college.website = website;
    if (contactPhone !== undefined) college.contactPhone = contactPhone;
    if (Array.isArray(departments)) college.departments = departments;
    if (Array.isArray(batches)) college.batches = batches;
    if (logo) college.logo = logo;
    if (coverImage) college.coverImage = coverImage;
    if (settings && typeof settings === "object") {
      college.settings = { ...college.settings, ...settings };
    }

    await college.save();

    await AuditLog.create({
      collegeId: college._id,
      action: "COLLEGE_PROFILE_UPDATED",
      targetType: "college",
      targetId: college._id,
      performedBy: req.user._id,
      performerRole: req.user.role,
    });

    res.json({
      success: true,
      message: "College profile and branding updated successfully",
      college,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || "Failed to update college profile" });
  }
};

// @route   GET /api/colleges/:code/students
// @desc    Get students list for college admin (with filters)
// @access  Protected (College Admin)
exports.getCollegeStudents = async (req, res) => {
  try {
    const code = (req.params.code || "").toUpperCase().trim();
    const college = await College.findOne({ code });
    if (!college) return res.status(404).json({ message: "College not found" });

    const { status, department, batch, search } = req.query;

    const query = {
      collegeId: college._id,
      role: "student",
    };

    if (status) query.status = status;
    if (department) query.department = department;
    if (batch) query.admissionYear = Number(batch);
    if (search && search.trim()) {
      const reg = new RegExp(search.trim(), "i");
      query.$or = [{ name: reg }, { email: reg }, { enrollmentNumber: reg }];
    }

    const students = await User.find(query)
      .sort({ createdAt: -1 })
      .select("-password");

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: "Server error fetching students" });
  }
};

// @route   PUT /api/colleges/:code/students/:id/status
// @desc    Approve, reject, or suspend a student registration
// @access  Protected (College Admin)
exports.updateStudentStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    if (!["approved", "rejected", "suspended"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const student = await User.findById(req.params.id);
    if (!student || student.role !== "student") {
      return res.status(404).json({ message: "Student record not found" });
    }

    student.status = status;
    student.reviewedBy = req.user._id;
    student.reviewedAt = new Date();
    if (rejectionReason) student.rejectionReason = rejectionReason;

    await student.save();

    await AuditLog.create({
      collegeId: student.collegeId,
      action: `STUDENT_${status.toUpperCase()}`,
      targetType: "student",
      targetId: student._id,
      performedBy: req.user._id,
      performerRole: req.user.role,
      details: { studentName: student.name, email: student.email, status, rejectionReason },
    });

    // Send email notification on status change (approve/reject)
    const college = await College.findById(student.collegeId);
    await sendStatusUpdateEmail({
      email: student.email,
      name: student.name,
      role: "student",
      status,
      collegeName: college ? college.name : req.params.code,
      collegeCode: req.params.code,
      rejectionReason,
      emailSettings: college?.emailSettings,
    });

    res.json({ success: true, message: `Student status updated to ${status}`, student });
  } catch (error) {
    res.status(500).json({ message: "Server error updating student status" });
  }
};

// @route   DELETE /api/colleges/:code/students/:id
// @desc    Permanently delete a student record
// @access  Protected (College Admin)
exports.deleteStudent = async (req, res) => {
  try {
    const student = await User.findById(req.params.id);
    if (!student || student.role !== "student") {
      return res.status(404).json({ message: "Student record not found" });
    }

    // Pull from college student roster if exists
    await College.updateOne(
      { _id: student.collegeId },
      { $pull: { studentRoster: { email: student.email } } }
    );

    await User.findByIdAndDelete(req.params.id);

    await AuditLog.create({
      collegeId: student.collegeId,
      action: "STUDENT_DELETED",
      targetType: "student",
      targetId: student._id,
      performedBy: req.user._id,
      performerRole: req.user.role,
      details: { studentName: student.name, email: student.email },
    });

    res.json({ success: true, message: "Student record successfully removed" });
  } catch (error) {
    res.status(500).json({ message: "Server error deleting student record" });
  }
};

// @route   GET /api/colleges/:code/alumni
// @desc    Get alumni list for college admin (with filters)
// @access  Protected (College Admin)
exports.getCollegeAlumni = async (req, res) => {
  try {
    const code = (req.params.code || "").toUpperCase().trim();
    const college = await College.findOne({ code });
    if (!college) return res.status(404).json({ message: "College not found" });

    const { status, department, passingYear, company, search } = req.query;

    const query = {
      collegeId: college._id,
      role: "alumni",
    };

    if (status) query.status = status;
    if (department) query.department = department;
    if (passingYear) query.passingYear = Number(passingYear);
    if (company) query.currentCompany = new RegExp(company.trim(), "i");
    if (search && search.trim()) {
      const reg = new RegExp(search.trim(), "i");
      query.$or = [{ name: reg }, { email: reg }, { enrollmentNumber: reg }, { currentCompany: reg }];
    }

    const alumniList = await User.find(query)
      .sort({ createdAt: -1 })
      .select("-password");

    res.json(alumniList);
  } catch (error) {
    res.status(500).json({ message: "Server error fetching alumni" });
  }
};

// @route   PUT /api/colleges/:code/alumni/:id/status
// @desc    Approve, reject, or revoke alumni verification
// @access  Protected (College Admin)
exports.updateAlumniStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    if (!["approved", "rejected", "suspended"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const alumni = await User.findById(req.params.id);
    if (!alumni || alumni.role !== "alumni") {
      return res.status(404).json({ message: "Alumni record not found" });
    }

    alumni.status = status;
    alumni.reviewedBy = req.user._id;
    alumni.reviewedAt = new Date();
    if (rejectionReason) alumni.rejectionReason = rejectionReason;

    await alumni.save();

    await AuditLog.create({
      collegeId: alumni.collegeId,
      action: `ALUMNI_${status.toUpperCase()}`,
      targetType: "alumni",
      targetId: alumni._id,
      performedBy: req.user._id,
      performerRole: req.user.role,
      details: { alumniName: alumni.name, email: alumni.email, status, rejectionReason },
    });

    // Send email notification on alumni status change (approve/reject)
    const college = await College.findById(alumni.collegeId);
    await sendStatusUpdateEmail({
      email: alumni.email,
      name: alumni.name,
      role: "alumni",
      status,
      collegeName: college ? college.name : req.params.code,
      collegeCode: req.params.code,
      rejectionReason,
      emailSettings: college?.emailSettings,
    });

    res.json({ success: true, message: `Alumni status updated to ${status}`, alumni });
  } catch (error) {
    res.status(500).json({ message: "Server error updating alumni status" });
  }
};

// @route   DELETE /api/colleges/:code/alumni/:id
// @desc    Permanently delete an alumni record
// @access  Protected (College Admin)
exports.deleteAlumni = async (req, res) => {
  try {
    const alumni = await User.findById(req.params.id);
    if (!alumni || alumni.role !== "alumni") {
      return res.status(404).json({ message: "Alumni record not found" });
    }

    // Pull from college alumni roster if exists
    await College.updateOne(
      { _id: alumni.collegeId },
      { $pull: { alumniRoster: { email: alumni.email } } }
    );

    await User.findByIdAndDelete(req.params.id);

    await AuditLog.create({
      collegeId: alumni.collegeId,
      action: "ALUMNI_DELETED",
      targetType: "alumni",
      targetId: alumni._id,
      performedBy: req.user._id,
      performerRole: req.user.role,
      details: { alumniName: alumni.name, email: alumni.email },
    });

    res.json({ success: true, message: "Alumni record successfully removed" });
  } catch (error) {
    res.status(500).json({ message: "Server error deleting alumni record" });
  }
};

// @route   POST /api/colleges/:code/roster
// @desc    Upload / import student email spreadsheet (Excel / CSV) to roster with auto-credentials
// @access  Protected (College Admin, Super Admin)
exports.uploadRoster = async (req, res) => {
  try {
    const college = await College.findOne({ code: req.params.code.toUpperCase() });
    if (!college) {
      return res.status(404).json({ message: "College not found" });
    }

    let rosterData = req.body.rosterData;

    // Check if an Excel or CSV file was uploaded via Multer
    if (req.file) {
      try {
        const workbook = XLSX.readFile(req.file.path);
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        
        // Read as 2D array of raw values: row-by-row
        const rawRows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" });
        
        const parsedItems = [];
        
        // Find if row 0 is headers or data
        let startIndex = 0;
        let headerRow = null;
        if (rawRows.length > 0) {
          const row0 = rawRows[0].map((c) => String(c || "").trim());
          const hasEmailInRow0 = row0.some((c) => c.includes("@"));
          const looksLikeHeader = row0.some((c) => /email|mail|name|student|roll|enroll|dept|branch/i.test(c));
          
          if (!hasEmailInRow0 && looksLikeHeader) {
            headerRow = row0;
            startIndex = 1;
          }
        }
        
        for (let i = startIndex; i < rawRows.length; i++) {
          const row = rawRows[i];
          if (!row || !Array.isArray(row) || row.every((c) => !String(c || "").trim())) continue;
          
          const cells = row.map((c) => String(c || "").trim());
          
          let email = "";
          let name = "";
          let enrollmentNumber = "";
          let department = "";
          
          // If we had headers, try matching by header name first
          if (headerRow) {
            headerRow.forEach((h, colIdx) => {
              const val = cells[colIdx] || "";
              if (!val) return;
              if (/email|mail/i.test(h) && !email) email = val;
              else if (/student name|full name|^name$/i.test(h) && !name) name = val;
              else if (/enroll|roll|reg|student id|^id$/i.test(h) && !enrollmentNumber) enrollmentNumber = val;
              else if (/dept|department|branch|course/i.test(h) && !department) department = val;
            });
          }
          
          // Fallback or if no headers: deduce dynamically by cell content!
          if (!email) {
            const emailCell = cells.find((c) => c.includes("@"));
            if (emailCell) email = emailCell;
          }
          
          // Remaining non-email cells
          const nonEmailCells = cells.filter((c) => c && c !== email);
          
          if (!enrollmentNumber) {
            const rollCell = nonEmailCells.find((c) => /^[A-Za-z0-9_-]{4,20}$/.test(c) && /\d/.test(c));
            if (rollCell) enrollmentNumber = rollCell;
          }
          
          if (!department) {
            const deptCell = nonEmailCells.find(
              (c) => c !== enrollmentNumber && /engineering|science|tech|computer|dept|cse|it|ece|mechanical|civil|bca|mca|mba|management/i.test(c)
            );
            if (deptCell) department = deptCell;
          }
          
          if (!name) {
            const nameCell = nonEmailCells.find(
              (c) => c !== enrollmentNumber && c !== department && c.length > 1
            );
            if (nameCell) name = nameCell;
            else if (nonEmailCells[0] && nonEmailCells[0] !== enrollmentNumber && nonEmailCells[0] !== department) {
              name = nonEmailCells[0];
            }
          }
          
          if (email && email.includes("@")) {
            parsedItems.push({
              email,
              name: name || email.split("@")[0],
              enrollmentNumber,
              department,
            });
          }
        }
        
        rosterData = parsedItems;

        // Clean up uploaded temp file
        try {
          fs.unlinkSync(req.file.path);
        } catch (e) {}
      } catch (parseErr) {
        console.error("Excel parse error:", parseErr);
        return res.status(400).json({ message: "Failed to parse Excel/CSV file: " + parseErr.message });
      }
    }

    if (!rosterData || (Array.isArray(rosterData) && rosterData.length === 0)) {
      return res.status(400).json({ message: "Please provide student roster data or upload an Excel/CSV file." });
    }

    const result = await processStudentRoster(college, rosterData);

    await AuditLog.create({
      collegeId: college._id,
      action: "ROSTER_UPLOADED",
      targetType: "college",
      targetId: college._id,
      performedBy: req.user._id,
      performerRole: req.user.role,
      details: {
        addedCount: result.addedCount,
        totalRoster: college.studentRoster.length,
      },
    });

    res.json({
      success: true,
      message: `Successfully processed ${result.addedCount} new student accounts with auto-credentials.`,
      addedCount: result.addedCount,
      totalRosterCount: college.studentRoster.length,
      credentials: result.credentials,
    });
  } catch (error) {
    console.error("Roster Upload Error:", error);
    res.status(500).json({ message: "Server error processing roster upload" });
  }
};

// @route   POST /api/colleges/:code/students/single
// @desc    Add a single student directly to college roster & create instant account
// @access  Protected (College Admin, Super Admin)
exports.addSingleStudent = async (req, res) => {
  try {
    const college = await College.findOne({ code: req.params.code.toUpperCase() });
    if (!college) {
      return res.status(404).json({ message: "College not found" });
    }

    const { email, name, enrollmentNumber, department } = req.body;
    if (!email || !email.includes("@")) {
      return res.status(400).json({ message: "A valid email address is required." });
    }

    const result = await processStudentRoster(college, [
      {
        email: email.trim(),
        name: name ? name.trim() : "",
        enrollmentNumber: enrollmentNumber ? enrollmentNumber.trim() : "",
        department: department ? department.trim() : "",
      },
    ]);

    await AuditLog.create({
      collegeId: college._id,
      action: "STUDENT_ADDED_MANUAL",
      targetType: "user",
      performedBy: req.user._id,
      performerRole: req.user.role,
      details: { email, name, collegeCode: college.code },
    });

    res.json({
      success: true,
      message: `Successfully registered student account for ${name || email}.`,
      student: result.credentials[0],
      totalRosterCount: college.studentRoster.length,
    });
  } catch (error) {
    console.error("Add Single Student Error:", error);
    res.status(500).json({ message: "Server error adding single student" });
  }
};

// Helper: Process alumni email roster & auto-provision instant credentials
const processAlumniRoster = async (college, rosterData) => {
  if (!rosterData) return { addedCount: 0, credentials: [] };

  let entries = [];
  if (Array.isArray(rosterData)) {
    entries = rosterData;
  } else if (typeof rosterData === "string") {
    const lines = rosterData.split(/\r?\n/).filter((l) => l.trim().length > 0);
    entries = lines.map((line) => {
      const parts = line.split(",").map((p) => p.trim());
      return {
        email: parts[0] || "",
        name: parts[1] || "",
        passingYear: parts[2] ? Number(parts[2]) : undefined,
        department: parts[3] || "",
        currentCompany: parts[4] || "",
        designation: parts[5] || "",
      };
    });
  }

  const generatedCredentials = [];

  for (const item of entries) {
    if (!item.email || !item.email.includes("@")) continue;
    const cleanEmail = item.email.toLowerCase().trim();

    const existingUser = await User.findOne({ email: cleanEmail });
    if (!existingUser) {
      const randNum = Math.floor(1000 + Math.random() * 9000);
      const tempPassword = `Alumni@${randNum}`;
      const hashedPassword = await bcrypt.hash(tempPassword, 10);

      const alumniName = item.name && item.name.trim()
        ? item.name.trim()
        : cleanEmail.split("@")[0];

      await User.create({
        name: alumniName,
        email: cleanEmail,
        password: hashedPassword,
        role: "alumni",
        collegeId: college._id,
        collegeCode: college.code,
        college: college.name,
        passingYear: item.passingYear || undefined,
        department: item.department ? item.department.trim() : "",
        branch: item.department ? item.department.trim() : "",
        currentCompany: item.currentCompany ? item.currentCompany.trim() : "",
        designation: item.designation ? item.designation.trim() : "",
        status: "approved",
        mustChangePassword: true,
        tempPassword: tempPassword,
      });

      generatedCredentials.push({
        email: cleanEmail,
        name: alumniName,
        passingYear: item.passingYear || "",
        department: item.department || "",
        currentCompany: item.currentCompany || "",
        tempPassword: tempPassword,
      });

      if (!college.alumniRoster) college.alumniRoster = [];
      college.alumniRoster.push({
        email: cleanEmail,
        name: alumniName,
        passingYear: item.passingYear,
        department: item.department || "",
        currentCompany: item.currentCompany || "",
        designation: item.designation || "",
        tempPassword: tempPassword,
        addedAt: new Date(),
      });

      // Send credential email
      await sendAlumniCredentialsEmail({
        email: cleanEmail,
        name: alumniName,
        tempPassword: tempPassword,
        collegeName: college.name,
        collegeCode: college.code,
        passingYear: item.passingYear,
        emailSettings: college.emailSettings,
      });
    } else {
      // User exists, ensure alumni role, active approval, and issue credentials
      const randNum = Math.floor(1000 + Math.random() * 9000);
      const tempPassword = `Alumni@${randNum}`;
      const hashedPassword = await bcrypt.hash(tempPassword, 10);

      existingUser.role = "alumni";
      existingUser.status = "approved";
      existingUser.password = hashedPassword;
      existingUser.mustChangePassword = true;
      existingUser.tempPassword = tempPassword;
      if (item.passingYear) existingUser.passingYear = item.passingYear;
      if (item.currentCompany) existingUser.currentCompany = item.currentCompany;
      if (item.designation) existingUser.designation = item.designation;
      await existingUser.save();

      generatedCredentials.push({
        email: cleanEmail,
        name: existingUser.name,
        passingYear: item.passingYear || existingUser.passingYear || "",
        department: item.department || existingUser.department || "",
        currentCompany: item.currentCompany || existingUser.currentCompany || "",
        tempPassword: tempPassword,
      });

      if (!college.alumniRoster) college.alumniRoster = [];
      const rosterIdx = college.alumniRoster.findIndex(
        (r) => r.email && r.email.toLowerCase() === cleanEmail
      );
      if (rosterIdx >= 0) {
        college.alumniRoster[rosterIdx].tempPassword = tempPassword;
      } else {
        college.alumniRoster.push({
          email: cleanEmail,
          name: existingUser.name,
          passingYear: item.passingYear || existingUser.passingYear,
          department: item.department || existingUser.department || "",
          currentCompany: item.currentCompany || existingUser.currentCompany || "",
          designation: item.designation || existingUser.designation || "",
          tempPassword: tempPassword,
          addedAt: new Date(),
        });
      }

      await sendAlumniCredentialsEmail({
        email: cleanEmail,
        name: existingUser.name,
        tempPassword: tempPassword,
        collegeName: college.name,
        collegeCode: college.code,
        passingYear: item.passingYear || existingUser.passingYear,
        emailSettings: college.emailSettings,
      });
    }
  }

  await college.save();
  return { addedCount: generatedCredentials.length, credentials: generatedCredentials };
};

// @route   POST /api/colleges/:code/alumni-roster
// @desc    Upload alumni spreadsheet (Excel / CSV) with auto-credentials
// @access  Protected (College Admin, Super Admin)
exports.uploadAlumniRoster = async (req, res) => {
  try {
    const college = await College.findOne({ code: req.params.code.toUpperCase() });
    if (!college) {
      return res.status(404).json({ message: "College not found" });
    }

    let rosterData = req.body.rosterData;

    if (req.file) {
      try {
        const workbook = XLSX.readFile(req.file.path);
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });

        rosterData = rows
          .map((row) => {
            const keys = Object.keys(row);
            const emailKey = keys.find((k) => /email|mail/i.test(k)) || keys[0];
            const nameKey = keys.find((k) => /name|alumni/i.test(k));
            const yearKey = keys.find((k) => /pass|year|batch|grad/i.test(k));
            const deptKey = keys.find((k) => /dept|branch|course/i.test(k));
            const companyKey = keys.find((k) => /company|org|employer|work/i.test(k));
            const desigKey = keys.find((k) => /desig|title|role/i.test(k));

            return {
              email: row[emailKey] ? String(row[emailKey]).trim() : "",
              name: nameKey && row[nameKey] ? String(row[nameKey]).trim() : "",
              passingYear: yearKey && row[yearKey] ? Number(row[yearKey]) : undefined,
              department: deptKey && row[deptKey] ? String(row[deptKey]).trim() : "",
              currentCompany: companyKey && row[companyKey] ? String(row[companyKey]).trim() : "",
              designation: desigKey && row[desigKey] ? String(row[desigKey]).trim() : "",
            };
          })
          .filter((item) => item.email && item.email.includes("@"));

        try {
          fs.unlinkSync(req.file.path);
        } catch (e) {}
      } catch (parseErr) {
        console.error("Alumni Excel parse error:", parseErr);
        return res.status(400).json({ message: "Failed to parse Alumni file: " + parseErr.message });
      }
    }

    if (!rosterData || (Array.isArray(rosterData) && rosterData.length === 0)) {
      return res.status(400).json({ message: "Please provide alumni roster data or upload an Excel/CSV file." });
    }

    const result = await processAlumniRoster(college, rosterData);

    await AuditLog.create({
      collegeId: college._id,
      action: "ALUMNI_ROSTER_UPLOADED",
      targetType: "college",
      targetId: college._id,
      performedBy: req.user._id,
      performerRole: req.user.role,
      details: {
        addedCount: result.addedCount,
        totalAlumniRoster: college.alumniRoster?.length || 0,
      },
    });

    res.json({
      success: true,
      message: `Successfully processed ${result.addedCount} new alumni accounts with auto-credentials.`,
      addedCount: result.addedCount,
      totalAlumniCount: college.alumniRoster?.length || 0,
      credentials: result.credentials,
    });
  } catch (error) {
    console.error("Alumni Roster Error:", error);
    res.status(500).json({ message: "Server error processing alumni roster" });
  }
};

// @route   POST /api/colleges/:code/students/graduate-batch
// @desc    Promote students who have passed out/completed course to Verified Alumni
// @access  Protected (College Admin, Super Admin)
exports.graduateBatch = async (req, res) => {
  try {
    const code = req.params.code.toUpperCase();
    const college = await College.findOne({ code });
    if (!college) return res.status(404).json({ message: "College not found" });

    const targetYear = Number(req.body.targetYear) || new Date().getFullYear();
    const { department } = req.body;

    const query = {
      collegeId: college._id,
      role: "student",
      $or: [
        { passingYear: { $lte: targetYear } },
        { admissionYear: { $lte: targetYear - 4 } },
      ],
    };

    if (department) {
      query.department = department;
    }

    const studentsToPromote = await User.find(query);
    const count = studentsToPromote.length;

    for (const student of studentsToPromote) {
      student.role = "alumni";
      student.status = "approved";
      if (!student.passingYear) {
        student.passingYear = student.admissionYear ? student.admissionYear + 4 : targetYear;
      }
      await student.save();
    }

    await AuditLog.create({
      collegeId: college._id,
      action: "BATCH_GRADUATED",
      targetType: "college",
      targetId: college._id,
      performedBy: req.user._id,
      performerRole: req.user.role,
      details: { promotedCount: count, targetYear, department },
    });

    res.json({
      success: true,
      message: `Successfully promoted ${count} passed-out students to Verified Alumni!`,
      promotedCount: count,
    });
  } catch (error) {
    console.error("Graduate Batch Error:", error);
    res.status(500).json({ message: "Server error graduating batch" });
  }
};

// ─────────────────────────────────────────────
// CAMPUS EVENTS & MEETS
// ─────────────────────────────────────────────

// @route   GET /api/colleges/:code/events
// @desc    Get all campus events for college
// @access  Public / Protected
exports.getCollegeEvents = async (req, res) => {
  try {
    const code = req.params.code.toUpperCase();
    const college = await College.findOne({ code });
    if (!college) return res.status(404).json({ message: "College not found" });

    const events = await CampusEvent.find({ collegeId: college._id })
      .sort({ date: 1, createdAt: -1 })
      .populate("createdBy", "name email role");

    res.json(events);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch events" });
  }
};

// @route   POST /api/colleges/:code/events
// @desc    Post a campus event (Fest, Meet, Seminar, Placement Drive)
// @access  Protected (College Admin)
exports.createCollegeEvent = async (req, res) => {
  try {
    const code = req.params.code.toUpperCase();
    const college = await College.findOne({ code });
    if (!college) return res.status(404).json({ message: "College not found" });

    const {
      title,
      description,
      coverImage,
      date,
      time,
      venue,
      isVirtual,
      virtualLink,
      organizer,
      category,
      targetAudience,
    } = req.body;

    let eventTitle = (title || "").trim();
    let eventDesc = (description || "").trim();

    // Support quick simple post with image and text
    if (!eventTitle && eventDesc) {
      eventTitle = eventDesc.split("\n")[0].substring(0, 100);
    }
    if (!eventTitle && coverImage) {
      eventTitle = "Campus Event Announcement";
    }
    if (!eventDesc && eventTitle) {
      eventDesc = eventTitle;
    }

    if (!eventTitle && !coverImage) {
      return res.status(400).json({ message: "Please provide an event description or cover image." });
    }

    const event = await CampusEvent.create({
      title: eventTitle,
      description: eventDesc || "Event details posted by campus administration.",
      coverImage: coverImage || "",
      date: date ? new Date(date) : new Date(Date.now() + 7 * 86400000),
      time: time || "10:00 AM",
      venue: (venue || `${college.name} Campus`).trim(),
      isVirtual: Boolean(isVirtual),
      virtualLink: virtualLink || "",
      organizer: organizer || college.name,
      category: category || "Tech Fest",
      targetAudience: targetAudience || "all",
      status: "published",
      collegeId: college._id,
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, message: "Campus event published successfully!", event });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to create campus event" });
  }
};

// @route   PUT /api/colleges/:code/events/:eventId
// @desc    Update campus event
// @access  Protected (College Admin)
exports.updateCollegeEvent = async (req, res) => {
  try {
    const event = await CampusEvent.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    Object.assign(event, req.body);
    await event.save();
    res.json({ success: true, message: "Event updated successfully", event });
  } catch (err) {
    res.status(500).json({ message: "Failed to update event" });
  }
};

// @route   DELETE /api/colleges/:code/events/:eventId
// @desc    Delete campus event
// @access  Protected (College Admin)
exports.deleteCollegeEvent = async (req, res) => {
  try {
    await CampusEvent.findByIdAndDelete(req.params.eventId);
    res.json({ success: true, message: "Event removed successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete event" });
  }
};

// ─────────────────────────────────────────────
// CAMPUS INTERNSHIPS & JOBS (PLACEMENT & ALUMNI POSTS)
// ─────────────────────────────────────────────

// @route   GET /api/colleges/:code/opportunities
// @desc    Get all internships and jobs for college
// @access  Public / Protected
exports.getCollegeOpportunities = async (req, res) => {
  try {
    const code = req.params.code.toUpperCase();
    const college = await College.findOne({ code });
    if (!college) return res.status(404).json({ message: "College not found" });

    const opps = await Opportunity.find({ collegeId: college._id })
      .sort({ createdAt: -1 })
      .populate("postedBy", "name email role");

    res.json(opps);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch opportunities" });
  }
};

// @route   POST /api/colleges/:code/opportunities
// @desc    Post a job, internship, or campus drive
// @access  Protected (College Admin, Alumni)
exports.createCollegeOpportunity = async (req, res) => {
  try {
    const code = req.params.code.toUpperCase();
    const college = await College.findOne({ code });
    if (!college) return res.status(404).json({ message: "College not found" });

    const {
      title,
      company,
      type,
      workMode,
      location,
      stipendOrSalary,
      duration,
      description,
      posterImage,
      applyUrl,
      jdDocument,
      skillsRequired,
      eligibilityCriteria,
      applicationDeadline,
      isCampusHiringReferral,
      referralNotes,
    } = req.body;

    let oppTitle = (title || "").trim();
    let oppCompany = (company || "").trim();
    let oppDesc = (description || "").trim();

    // Support quick simple post with image and text
    if (!oppTitle && oppDesc) {
      oppTitle = oppDesc.split("\n")[0].substring(0, 100);
    }
    if (!oppTitle && posterImage) {
      oppTitle = "Recruitment & Placement Opportunity";
    }
    if (!oppCompany) {
      oppCompany = `${college.name} Career Cell`;
    }
    if (!oppDesc && oppTitle) {
      oppDesc = oppTitle;
    }

    if (!oppTitle && !posterImage) {
      return res.status(400).json({ message: "Please provide opportunity title/description or a recruitment flyer." });
    }

    const opp = await Opportunity.create({
      title: oppTitle,
      company: oppCompany,
      type: type || "internship",
      workMode: workMode || "remote",
      location: location || "Remote",
      stipendOrSalary: stipendOrSalary || "Competitive / Stipend",
      duration: duration || "3-6 Months",
      description: oppDesc || "Opportunity details posted by placement coordinator.",
      posterImage: posterImage || "",
      applyUrl: applyUrl ? applyUrl.trim() : "",
      jdDocument: jdDocument || "",
      skillsRequired: Array.isArray(skillsRequired)
        ? skillsRequired
        : (skillsRequired ? skillsRequired.split(",").map((s) => s.trim()) : []),
      eligibilityCriteria: eligibilityCriteria || "Open to eligible students and graduates.",
      targetAudience: req.body.targetAudience || "all",
      experienceRequired: req.body.experienceRequired ? req.body.experienceRequired.trim() : "",
      applicationDeadline: applicationDeadline ? new Date(applicationDeadline) : undefined,
      isCampusHiringReferral: Boolean(isCampusHiringReferral),
      referralNotes: referralNotes || "",
      status: "active",
      collegeId: college._id,
      postedBy: req.user._id,
      postedByRole: req.user.role === "college_admin" ? "college_admin" : "alumni",
    });

    // If posted by an alumnus, dispatch email notification to college admin
    if (req.user.role === "alumni") {
      try {
        const collegeAdmin = await User.findOne({
          collegeId: college._id,
          role: "college_admin",
        });
        const targetAdminEmail = collegeAdmin?.email || college.officialEmail;
        if (targetAdminEmail) {
          sendAlumniDriveNotificationEmail({
            adminEmail: targetAdminEmail,
            alumniName: req.user.name,
            alumniEmail: req.user.email,
            alumniCompany: company.trim(),
            alumniPhone: req.user.mobileNumber || req.user.phone || "",
            driveTitle: title.trim(),
            driveType: type || "Placement Drive",
            workMode: workMode || "Remote",
            stipendOrSalary: stipendOrSalary || "Competitive",
            description: description.trim(),
            referralNotes: referralNotes || "",
            collegeName: college.name,
            collegeCode: college.code,
            emailSettings: college.emailSettings,
          }).catch((e) => console.warn("Failed to dispatch alumni drive email:", e.message));
        }
      } catch (mailErr) {
        console.warn("Alumni drive mail dispatch warning:", mailErr.message);
      }
    }

    res.status(201).json({ success: true, message: "Recruitment post published successfully!", opportunity: opp });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to post opportunity" });
  }
};

// @route   PUT /api/colleges/:code/opportunities/:id
// @desc    Update opportunity post
// @access  Protected (College Admin, Alumni)
exports.updateCollegeOpportunity = async (req, res) => {
  try {
    const opp = await Opportunity.findById(req.params.id);
    if (!opp) return res.status(404).json({ message: "Opportunity not found" });

    Object.assign(opp, req.body);
    await opp.save();
    res.json({ success: true, message: "Opportunity post updated successfully", opportunity: opp });
  } catch (err) {
    res.status(500).json({ message: "Failed to update opportunity" });
  }
};

// @route   DELETE /api/colleges/:code/opportunities/:id
// @desc    Delete opportunity post
// @access  Protected (College Admin, Alumni)
exports.deleteCollegeOpportunity = async (req, res) => {
  try {
    await Opportunity.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Opportunity removed successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete opportunity" });
  }
};

// @route   PUT /api/colleges/:code/email-settings
// @desc    Configure college official sender email & Google App Password
// @access  Protected (College Admin)
exports.updateEmailSettings = async (req, res) => {
  try {
    const code = req.params.code.toUpperCase();
    const college = await College.findOne({ code });
    if (!college) return res.status(404).json({ message: "College not found" });

    const { smtpUser, smtpPass, senderName } = req.body;
    college.emailSettings = {
      smtpUser: (smtpUser || "").trim().toLowerCase(),
      smtpPass: (smtpPass || "").trim().replace(/\s+/g, ""),
      senderName: (senderName || college.name).trim(),
      isConfigured: !!(smtpUser && smtpPass),
    };

    await college.save();
    res.json({
      success: true,
      message: "Email configuration saved successfully",
      emailSettings: college.emailSettings,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to save email configuration" });
  }
};

// @route   POST /api/colleges/:code/email-settings/test
// @desc    Send test verification email using configured SMTP
// @access  Protected (College Admin)
exports.sendTestEmail = async (req, res) => {
  try {
    const code = req.params.code.toUpperCase();
    const college = await College.findOne({ code });
    if (!college) return res.status(404).json({ message: "College not found" });

    const { testEmail, smtpUser, smtpPass, senderName } = req.body;
    const target = (testEmail || req.user?.email || "souravk150925@gmail.com").trim();
    const activeSmtpUser = (smtpUser || college.emailSettings?.smtpUser || "").trim();
    const activeSmtpPass = (smtpPass || college.emailSettings?.smtpPass || "").trim();
    const activeSenderName = (senderName || college.emailSettings?.senderName || college.name).trim();

    if (!activeSmtpUser || !activeSmtpPass) {
      return res.status(400).json({
        message: "Please provide both Sender Gmail address and 16-character App Password.",
      });
    }

    await sendTestEmailDirect({
      smtpUser: activeSmtpUser,
      smtpPass: activeSmtpPass,
      senderName: activeSenderName,
      targetEmail: target,
      collegeName: college.name,
    });

    res.json({
      success: true,
      message: `Test email sent successfully to ${target}! Please check your inbox or spam folder.`,
    });
  } catch (error) {
    console.error("Test email error:", error);
    res.status(400).json({
      message: `Email sending failed: ${error.message}. Please check your Gmail address and 16-character App Password.`,
    });
  }
};

// @route   GET /api/colleges/:code/notices
// @desc    Get active academic notices & datesheets (within 14 days)
// @access  Public / Protected
exports.getCollegeNotices = async (req, res) => {
  try {
    const code = req.params.code.toUpperCase();
    const college = await College.findOne({ code });
    if (!college) return res.status(404).json({ message: "College not found" });

    const now = new Date();
    const notices = await Announcement.find({
      collegeId: college._id,
      $or: [{ expiresAt: { $gt: now } }, { expiresAt: null }],
    }).sort({ isPinned: -1, createdAt: -1 });

    res.json(notices);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch notices" });
  }
};

// @route   POST /api/colleges/:code/notices
// @desc    Upload academic notice / datesheet with 14-day auto-expiry
// @access  Protected (College Admin)
exports.createCollegeNotice = async (req, res) => {
  try {
    const code = req.params.code.toUpperCase();
    const college = await College.findOne({ code });
    if (!college) return res.status(404).json({ message: "College not found" });

    const { title, content, documentUrl, image, department, noticeType, isPinned } = req.body;
    let noticeTitle = (title || "").trim();
    let noticeContent = (content || "").trim();
    const doc = documentUrl || image || "";

    if (!noticeTitle && noticeContent) {
      noticeTitle = noticeContent.split("\n")[0].substring(0, 100);
    }
    if (!noticeTitle && doc) {
      noticeTitle = "Official Academic Circular / Notice";
    }
    if (!noticeContent && noticeTitle) {
      noticeContent = noticeTitle;
    }

    if (!noticeTitle && !doc) {
      return res.status(400).json({ message: "Notice title, content or flyer image is required" });
    }

    const notice = await Announcement.create({
      title: noticeTitle,
      content: noticeContent,
      category: "academic",
      noticeType: (noticeType || "datesheet").toLowerCase(),
      department: department || "All Departments",
      documentUrl: doc,
      isPinned: Boolean(isPinned),
      targetAudience: "all",
      collegeId: college._id,
      createdBy: req.user._id,
      expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // Exactly 14 days
    });

    res.status(201).json({ success: true, message: "Academic notice published (valid for 14 days)", notice });
  } catch (error) {
    res.status(500).json({ message: "Failed to publish notice" });
  }
};

// @route   DELETE /api/colleges/:code/notices/:id
// @desc    Delete academic notice
// @access  Protected (College Admin)
exports.deleteCollegeNotice = async (req, res) => {
  try {
    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Notice removed successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete notice" });
  }
};
