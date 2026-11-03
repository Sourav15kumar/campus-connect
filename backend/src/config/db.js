const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected ✅");
  } catch (error) {
    console.error("MongoDB Connection Failed ❌:", error.message);
    // Don't kill process immediately so backend can still serve routes or allow inspection
    // process.exit(1);
  }
};

module.exports = connectDB;
