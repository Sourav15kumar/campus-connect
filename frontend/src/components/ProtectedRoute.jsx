import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Enhanced ProtectedRoute with Role-based Access Control (RBAC)
 * and Institutional Verification Status Checks.
 */
export default function ProtectedRoute({
  children,
  allowedRoles = [],
  requireApproved = true,
}) {
  const { user, token, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-medium text-slate-500">Checking campus session...</span>
        </div>
      </div>
    );
  }

  // Not logged in
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  // Verification status gate: if pending approval and page requires approved status
  if (requireApproved && user.status === "pending" && user.role !== "college_admin" && user.role !== "super_admin") {
    return <Navigate to="/pending-approval" replace />;
  }

  // Role authorization gate
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role) && user.role !== "super_admin") {
    if (user.role === "college_admin") {
      return <Navigate to={`/college/${user.collegeCode}/admin`} replace />;
    } else if (user.role === "alumni") {
      return <Navigate to="/alumni/dashboard" replace />;
    } else {
      return <Navigate to="/student/dashboard" replace />;
    }
  }

  return children;
}
