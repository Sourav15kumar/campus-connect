const mongoose = require("mongoose");

const connectionSchema = new mongoose.Schema(
  {
    requesterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    collegeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "College",
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
      index: true,
    },
    message: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

// Prevent duplicate connection requests between same pair
connectionSchema.index(
  { requesterId: 1, recipientId: 1, collegeId: 1 },
  { unique: true }
);

module.exports = mongoose.model("Connection", connectionSchema);
