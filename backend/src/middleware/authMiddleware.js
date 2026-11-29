const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Verify Bearer JWT
exports.protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      const user = await User.findById(decoded.id).select("-password");

      if (!user) {
        return res
          .status(401)
          .json({ message: "User not found or account removed" });
      }

      if (user.status === "suspended") {
        return res
          .status(403)
          .json({ message: "Account has been suspended by administration" });
      }

      req.user = user;
      next();
    } catch (error) {
      return res.status(401).json({ message: "Not authorized, invalid token" });
    }
  } else {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }
};

// Role-based Authorization Guard
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Forbidden: role '${req.user?.role || "anonymous"}' is not authorized to access this resource`,
      });
    }
    next();
  };
};

// Tenant College Isolation Guard
exports.requireCollegeTenant = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Authentication required" });
  }

  // Super admins have cross-college access for platform management
  if (req.user.role === "super_admin") {
    return next();
  }

  const targetCode = (
    req.params.collegeCode ||
    req.query.collegeCode ||
    req.headers["x-college-code"] ||
    ""
  ).toUpperCase();

  if (targetCode && req.user.collegeCode && req.user.collegeCode !== targetCode) {
    return res.status(403).json({
      message: "Forbidden: You do not have permission to access another college's workspace",
    });
  }

  next();
};

// Approval Verification Guard (Ensures student/alumni is verified by admin)
exports.requireApproved = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: "Authentication required" });
  }

  // Admins are exempt
  if (req.user.role === "college_admin" || req.user.role === "super_admin") {
    return next();
  }

  if (req.user.status === "pending") {
    return res.status(403).json({
      message: "Your account is pending verification by your college administration.",
      status: "pending",
    });
  }

  if (req.user.status === "rejected") {
    return res.status(403).json({
      message: "Your verification request was rejected by your college administration.",
      status: "rejected",
    });
  }

  next();
};