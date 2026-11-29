const mongoose = require("mongoose");

const opportunitySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Opportunity title is required"],
      trim: true,
    },
    company: {
      type: String,
      required: [true, "Company or startup name is required"],
      trim: true,
    },
    type: {
      type: String,
      enum: ["internship", "full-time", "part-time", "freelance"],
      default: "internship",
    },
    workMode: {
      type: String,
      enum: ["remote", "on-site", "hybrid"],
      default: "remote",
    },
    location: {
      type: String,
      default: "Remote",
    },
    stipendOrSalary: {
      type: String,
      default: "Negotiable",
    },
    duration: {
      type: String,
      default: "3 Months",
    },
    description: {
      type: String,
      required: [true, "Description is required"],
    },
    applyUrl: {
      type: String,
      default: "",
    },
    jdDocument: {
      type: String,
      default: "",
    },
    posterImage: {
      type: String,
      default: "",
    },
    skillsRequired: {
      type: [String],
      default: [],
    },
    targetAudience: {
      type: String,
      enum: ["all", "students", "alumni_seniors"],
      default: "all",
      index: true,
    },
    experienceRequired: {
      type: String,
      default: "",
    },
    eligibilityCriteria: {
      type: String,
      default: "Open to eligible students and graduates.",
    },
    applicationDeadline: {
      type: Date,
    },
    status: {
      type: String,
      enum: ["active", "closed", "draft"],
      default: "active",
      index: true,
    },
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      required: true,
      index: true,
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    postedByRole: {
      type: String,
      enum: ["alumni", "college_admin"],
      default: "alumni",
    },
    isCampusHiringReferral: {
      type: Boolean,
      default: false,
    },
    referralNotes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Opportunity", opportunitySchema);
