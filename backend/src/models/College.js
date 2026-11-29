const mongoose = require("mongoose");

const collegeSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "College name is required"],
      trim: true,
    },
    code: {
      type: String,
      required: [true, "Unique college code is required"],
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      required: [true, "College slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    logo: {
      type: String,
      default: "",
    },
    coverImage: {
      type: String,
      default: "",
    },
    accessPasscode: {
      type: String,
      trim: true,
      default: "CAMPUS123",
    },
    website: {
      type: String,
      trim: true,
      default: "",
    },
    location: {
      type: String,
      trim: true,
      default: "",
    },
    officialEmail: {
      type: String,
      required: [true, "Official college email is required"],
      lowercase: true,
      trim: true,
    },
    emailDomain: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },
    type: {
      type: String,
      default: "University / Institute",
      trim: true,
    },
    contactPhone: {
      type: String,
      trim: true,
      default: "",
    },
    description: {
      type: String,
      default: "Welcome to our private digital campus ecosystem on Campus Connect.",
    },
    administrator: {
      name: { type: String, required: true },
      designation: { type: String, default: "Authorized College Administrator" },
      email: { type: String, required: true, lowercase: true, trim: true },
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    },
    status: {
      type: String,
      enum: ["pending_approval", "active", "suspended"],
      default: "active",
      index: true,
    },
    departments: {
      type: [String],
      default: [
        "Computer Science & Engineering",
        "Information Technology",
        "Electronics & Communication",
        "Mechanical Engineering",
        "Civil Engineering",
        "Management Studies",
        "Applied Sciences",
      ],
    },
    batches: {
      type: [Number],
      default: [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028],
    },
    studentRoster: [
      {
        email: { type: String, lowercase: true, trim: true },
        name: { type: String, trim: true, default: "" },
        enrollmentNumber: { type: String, trim: true, default: "" },
        department: { type: String, trim: true, default: "" },
        tempPassword: { type: String, default: "" },
        addedAt: { type: Date, default: Date.now },
      },
    ],
    alumniRoster: [
      {
        email: { type: String, lowercase: true, trim: true },
        name: { type: String, trim: true, default: "" },
        passingYear: { type: Number },
        department: { type: String, trim: true, default: "" },
        currentCompany: { type: String, trim: true, default: "" },
        designation: { type: String, trim: true, default: "" },
        tempPassword: { type: String, default: "" },
        addedAt: { type: Date, default: Date.now },
      },
    ],
    settings: {
      primaryColor: { type: String, default: "#3d6fff" },
      accentColor: { type: String, default: "#c9a84c" },
      welcomeMessage: {
        type: String,
        default: "Your Campus. Your Alumni. Your Network.",
      },
      allowAlumniSelfRegistration: { type: Boolean, default: true },
      requireAdminApprovalForAlumni: { type: Boolean, default: true },
      requireAdminApprovalForStudents: { type: Boolean, default: true },
    },
    emailSettings: {
      smtpUser: { type: String, default: "", trim: true },
      smtpPass: { type: String, default: "", trim: true },
      senderName: { type: String, default: "", trim: true },
      isConfigured: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("College", collegeSchema);
