const User = require("../models/User");
const College = require("../models/College");

// @route   GET /api/profile/me
// @desc    Get currently logged in user's profile with college details
// @access  Protected
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    let collegeData = null;
    if (user.collegeId) {
      collegeData = await College.findById(user.collegeId).select(
        "name code slug logo coverImage location departments batches settings"
      );
    }

    res.json({
      ...user.toObject(),
      collegeDetails: collegeData,
    });
  } catch (error) {
    console.error("GET PROFILE ERROR:", error);
    res.status(500).json({ message: "Server error retrieving profile" });
  }
};

// @route   GET /api/profile/:id
// @desc    Get public profile of another student or alumni in the same college
// @access  Protected
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(
      "name role status collegeId collegeCode department course branch admissionYear passingYear currentCompany designation industry linkedinUrl githubUrl portfolioUrl mobileNumber phone internship skills bio profileImage coverImage resume createdAt"
    );

    if (!user) {
      return res.status(404).json({ message: "Member not found" });
    }

    // Tenant boundary check: user can only view members of their own college (unless super_admin)
    if (
      req.user.role !== "super_admin" &&
      user.collegeCode &&
      req.user.collegeCode &&
      user.collegeCode !== req.user.collegeCode
    ) {
      return res.status(403).json({
        message: "You can only view member profiles from your own institution.",
      });
    }

    res.json(user);
  } catch (error) {
    console.error("GET MEMBER ERROR:", error);
    res.status(500).json({ message: "Server error retrieving member profile" });
  }
};

// @route   PUT /api/profile/update
// @desc    Update student or alumni profile details
// @access  Protected
exports.updateProfile = async (req, res) => {
  try {
    const {
      name,
      bio,
      skills,
      department,
      branch,
      course,
      enrollmentNumber,
      admissionYear,
      passingYear,
      currentCompany,
      designation,
      industry,
      linkedinUrl,
    } = req.body;

    const updateFields = {};

    if (name !== undefined) updateFields.name = name.trim();
    if (bio !== undefined) updateFields.bio = bio.trim();
    if (department !== undefined) updateFields.department = department.trim();
    if (branch !== undefined) updateFields.branch = branch.trim();
    if (course !== undefined) updateFields.course = course.trim();
    if (enrollmentNumber !== undefined) updateFields.enrollmentNumber = enrollmentNumber.trim();
    if (admissionYear !== undefined && admissionYear !== "") updateFields.admissionYear = Number(admissionYear);
    if (passingYear !== undefined && passingYear !== "") updateFields.passingYear = Number(passingYear);
    if (currentCompany !== undefined) updateFields.currentCompany = currentCompany.trim();
    if (designation !== undefined) updateFields.designation = designation.trim();
    if (industry !== undefined) updateFields.industry = industry.trim();
    if (linkedinUrl !== undefined) updateFields.linkedinUrl = linkedinUrl.trim();
    if (req.body.mobileNumber !== undefined) updateFields.mobileNumber = req.body.mobileNumber.trim();
    if (req.body.phone !== undefined) updateFields.phone = req.body.phone.trim();
    if (req.body.githubUrl !== undefined) updateFields.githubUrl = req.body.githubUrl.trim();
    if (req.body.portfolioUrl !== undefined) updateFields.portfolioUrl = req.body.portfolioUrl.trim();
    if (req.body.coverImage !== undefined) updateFields.coverImage = req.body.coverImage;
    if (req.body.profileImage !== undefined) updateFields.profileImage = req.body.profileImage;

    if (req.body.internship !== undefined) {
      updateFields.internship = {
        isDoing: Boolean(req.body.internship.isDoing),
        company: req.body.internship.company ? String(req.body.internship.company).trim() : "",
        role: req.body.internship.role ? String(req.body.internship.role).trim() : "",
        duration: req.body.internship.duration ? String(req.body.internship.duration).trim() : "",
        learningDetails: req.body.internship.learningDetails ? String(req.body.internship.learningDetails).trim() : "",
        stipend: req.body.internship.stipend ? String(req.body.internship.stipend).trim() : "",
      };
    }

    if (skills !== undefined) {
      updateFields.skills = Array.isArray(skills)
        ? skills
        : skills.split(",").map((s) => s.trim()).filter(Boolean);
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateFields },
      { returnDocument: "after" }
    ).select("-password");

    res.json({
      success: true,
      message: "Profile updated successfully in database",
      user: updatedUser,
    });
  } catch (error) {
    console.error("UPDATE ERROR:", error);
    res.status(500).json({ message: "Server error updating profile" });
  }
};

// @route   POST /api/profile/upload-profile
// @desc    Upload profile picture
// @access  Protected
exports.uploadProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }

    const filePath = `/uploads/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { profileImage: filePath },
      { returnDocument: "after" }
    ).select("-password");

    res.json({
      message: "Profile image updated successfully",
      profileImage: filePath,
      user,
    });
  } catch (error) {
    console.error("UPLOAD ERROR:", error);
    res.status(500).json({ message: "Server error uploading profile picture" });
  }
};

// @route   POST /api/profile/upload-cover
// @desc    Upload cover image
// @access  Protected
exports.uploadCoverImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }

    const filePath = `/uploads/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { coverImage: filePath },
      { returnDocument: "after" }
    ).select("-password");

    res.json({
      message: "Cover photo updated successfully",
      coverImage: filePath,
      user,
    });
  } catch (error) {
    console.error("COVER UPLOAD ERROR:", error);
    res.status(500).json({ message: "Server error uploading cover picture" });
  }
};

// @route   POST /api/profile/upload-resume
// @desc    Upload student or alumni resume PDF
// @access  Protected
exports.uploadResume = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No resume document provided" });
    }

    const filePath = `/uploads/${req.file.filename}`;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { resume: filePath },
      { returnDocument: "after" }
    ).select("-password");

    res.json({
      message: "Resume document uploaded successfully",
      resume: filePath,
      user,
    });
  } catch (error) {
    console.error("RESUME UPLOAD ERROR:", error);
    res.status(500).json({ message: "Server error uploading resume" });
  }
};
