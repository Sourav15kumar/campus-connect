import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RegisterCollege from "./pages/RegisterCollege";
import CollegePortal from "./pages/CollegePortal";
import CollegeAdminDashboard from "./pages/CollegeAdminDashboard";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <Routes>
      {/* Platform Entry & Discovery */}
      <Route path="/" element={<Home />} />

      {/* College Onboarding & Tenant Portals */}
      <Route path="/college/register" element={<RegisterCollege />} />
      <Route path="/college/:collegeCode" element={<CollegePortal />} />
      <Route
        path="/college/:collegeCode/admin"
        element={
          <ProtectedRoute>
            <CollegeAdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* User Auth & Onboarding */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Campus Community & Profiles */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/edit-profile"
        element={
          <ProtectedRoute>
            <EditProfile />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;