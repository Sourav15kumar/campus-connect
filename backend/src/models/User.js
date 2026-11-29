const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["super_admin", "college_admin", "student", "alumni"],
      default: "student",
      index: true,
    },
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      default: null,
      index: true,
    },
    collegeCode: {
      type: String,
      uppercase: true,
      trim: true,
      default: "",
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "suspended"],
      default: "pending", // Default to pending for security; admin accounts or spreadsheet imports set approved explicitly
      index: true,
    },
    mustChangePassword: {
      type: Boolean,
      default: false,
    },
    tempPassword: {
      type: String,
      default: "",
    },

    // Legacy fields preserved for backward compatibility
    college: {
      type: String,
      default: "",
    },
    branch: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      default: "",
    },
    skills: {
      type: [String],
      default: [],
    },
    mobileNumber: {
      type: String,
      trim: true,
      default: "",
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    profileImage: {
      type: String,
      default: "",
    },
    coverImage: {
      type: String,
      default: "",
    },
    resume: {
      type: String,
      default: "",
    },
    connections: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // Academic Details
    enrollmentNumber: {
      type: String,
      trim: true,
      default: "",
    },
    department: {
      type: String,
      trim: true,
      default: "",
    },
    course: {
      type: String,
      trim: true,
      default: "",
    },
    admissionYear: {
      type: Number,
    },
    passingYear: {
      type: Number,
    },

    // Professional & Alumni Details
    currentCompany: {
      type: String,
      trim: true,
      default: "",
    },
    designation: {
      type: String,
      trim: true,
      default: "",
    },
    industry: {
      type: String,
      trim: true,
      default: "",
    },
    linkedinUrl: {
      type: String,
      trim: true,
      default: "",
    },
    githubUrl: {
      type: String,
      trim: true,
      default: "",
    },
    portfolioUrl: {
      type: String,
      trim: true,
      default: "",
    },
    internship: {
      isDoing: { type: Boolean, default: false },
      company: { type: String, default: "", trim: true },
      role: { type: String, default: "", trim: true },
      duration: { type: String, default: "", trim: true },
      learningDetails: { type: String, default: "", trim: true },
      stipend: { type: String, default: "", trim: true },
    },
    mentorshipAvailable: {
      type: Boolean,
      default: false,
    },
    verificationProof: {
      type: String,
      default: "",
    },

    // Verification & Review audit
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    reviewedAt: {
      type: Date,
    },
    rejectionReason: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);