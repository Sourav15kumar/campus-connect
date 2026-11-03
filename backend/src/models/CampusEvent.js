const mongoose = require("mongoose");

const campusEventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Event description is required"],
    },
    coverImage: {
      type: String,
      default: "",
    },
    date: {
      type: Date,
      required: [true, "Event date is required"],
    },
    time: {
      type: String,
      default: "10:00 AM",
    },
    venue: {
      type: String,
      required: [true, "Venue or link is required"],
      trim: true,
    },
    isVirtual: {
      type: Boolean,
      default: false,
    },
    virtualLink: {
      type: String,
      default: "",
    },
    organizer: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: [
        "Tech Fest",
        "Hackathon",
        "Seminar",
        "Workshop",
        "Cultural",
        "Sports",
        "Alumni Meet",
        "Placement Drive",
        "Webinar",
        "Other",
      ],
      default: "Tech Fest",
    },
    targetAudience: {
      type: String,
      enum: ["all", "students", "alumni", "faculty"],
      default: "all",
    },
    registrationDeadline: {
      type: Date,
    },
    capacity: {
      type: Number,
      default: 0, // 0 = unlimited
    },
    registeredUsers: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        registeredAt: { type: Date, default: Date.now },
      },
    ],
    status: {
      type: String,
      enum: ["published", "draft", "cancelled", "archived"],
      default: "published",
      index: true,
    },
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      required: true,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CampusEvent", campusEventSchema);
