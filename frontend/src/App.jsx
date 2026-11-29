import { Routes, Route, Navigate } from "react-router-dom";

// Public Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RegisterCollege from "./pages/RegisterCollege";
import CollegePortal from "./pages/CollegePortal";

// Common Protected Pages
import PendingApproval from "./pages/common/PendingApproval";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";

// Admin Pages (Structured under pages/admin/)
import CollegeAdminDashboard from "./pages/admin/CollegeAdminDashboard";

// Student Pages (Structured under pages/student/)
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentProfile from "./pages/student/StudentProfile";

// Alumni Pages (Structured under pages/alumni/)
import AlumniDashboard from "./pages/alumni/AlumniDashboard";
import AlumniProfile from "./pages/alumni/AlumniProfile";

// Smart Role-based Redirectors
function DashboardRedirect() {
  const { user } = useAuth();
  if (user?.role === "college_admin") {
    return <Navigate to={`/college/${user.collegeCode}/admin`} replace />;
  }
  if (user?.role === "alumni") {
    return <Navigate to="/alumni/dashboard" replace />;
  }
  return <Navigate to="/student/dashboard" replace />;
}

function ProfileRedirect() {
  const { user } = useAuth();
  if (user?.role === "alumni") {
    return <Navigate to="/alumni/profile" replace />;
  }
  return <Navigate to="/student/profile" replace />;
}

function App() {
  return (
    <Routes>
      {/* ─────────────────────────────────────────────
          1. PUBLIC PLATFORM & ONBOARDING ROUTES
      ───────────────────────────────────────────── */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/college/register" element={<RegisterCollege />} />
      <Route path="/college/:collegeCode" element={<CollegePortal />} />

      {/* ─────────────────────────────────────────────
          2. COMMON HOLDING & VERIFICATION STATUS
      ───────────────────────────────────────────── */}
      <Route
        path="/pending-approval"
        element={
          <ProtectedRoute requireApproved={false}>
            <PendingApproval />
          </ProtectedRoute>
        }
      />

      {/* ─────────────────────────────────────────────
          3. STUDENT SECURE ROUTES (pages/student/)
      ───────────────────────────────────────────── */}
      <Route
        path="/student/dashboard"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <StudentDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/student/profile"
        element={
          <ProtectedRoute allowedRoles={["student"]}>
            <StudentProfile />
          </ProtectedRoute>
        }
      />

      {/* ─────────────────────────────────────────────
          4. ALUMNI SECURE ROUTES (pages/alumni/)
      ───────────────────────────────────────────── */}
      <Route
        path="/alumni/dashboard"
        element={
          <ProtectedRoute allowedRoles={["alumni"]}>
            <AlumniDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/alumni/profile"
        element={
          <ProtectedRoute allowedRoles={["alumni"]}>
            <AlumniProfile />
          </ProtectedRoute>
        }
      />

      {/* ─────────────────────────────────────────────
          5. COLLEGE ADMIN ROUTES (pages/admin/)
      ───────────────────────────────────────────── */}
      <Route
        path="/college/:collegeCode/admin"
        element={
          <ProtectedRoute allowedRoles={["college_admin", "super_admin"]}>
            <CollegeAdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* ─────────────────────────────────────────────
          6. LEGACY ROUTE REDIRECTS (Auto Role-Guided)
      ───────────────────────────────────────────── */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardRedirect />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfileRedirect />
          </ProtectedRoute>
        }
      />
      <Route
        path="/edit-profile"
        element={
          <ProtectedRoute>
            <ProfileRedirect />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
