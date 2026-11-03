const College = require("../models/College");
const User = require("../models/User");
const CampusEvent = require("../models/CampusEvent");
const Opportunity = require("../models/Opportunity");
const AuditLog = require("../models/AuditLog");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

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

    const token = generateToken(adminUser, college);

    res.status(201).json({
      success: true,
      message: "College registered successfully! Your portal is ready.",
      token,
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

    res.json({ success: true, message: `Student status updated to ${status}`, student });
  } catch (error) {
    res.status(500).json({ message: "Server error updating student status" });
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

    res.json({ success: true, message: `Alumni status updated to ${status}`, alumni });
  } catch (error) {
    res.status(500).json({ message: "Server error updating alumni status" });
  }
};
