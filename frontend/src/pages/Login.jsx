import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  GraduationCap,
  Briefcase,
  Building2,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  School,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { collegeAPI } from "../services/api";

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const collegeCodeParam = searchParams.get("collegeCode") || "";
  const roleParam = searchParams.get("role") || "student";

  const { login } = useAuth();

  // Active Role Tab: "student" | "alumni" | "college_admin"
  const [selectedRole, setSelectedRole] = useState(
    ["student", "alumni", "college_admin"].includes(roleParam) ? roleParam : "student"
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [collegeCode, setCollegeCode] = useState(collegeCodeParam);
  const [collegeInfo, setCollegeInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Keep state in sync with URL param changes
  useEffect(() => {
    if (roleParam && ["student", "alumni", "college_admin"].includes(roleParam)) {
      setSelectedRole(roleParam);
    }
  }, [roleParam]);

  // Fetch college branding if collegeCode is provided
  useEffect(() => {
    if (collegeCodeParam) {
      collegeAPI
        .getPublicPortal(collegeCodeParam)
        .then((data) => setCollegeInfo(data))
        .catch(() => setCollegeInfo(null));
    }
  }, [collegeCodeParam]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please provide your email address and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await login({ email, password, collegeCode, expectedRole: selectedRole });

      // Secure role-based routing
      if (res.role === "college_admin") {
        navigate(`/college/${res.collegeCode}/admin`);
      } else if (res.status === "pending") {
        navigate("/pending-approval");
      } else if (res.role === "alumni") {
        navigate("/alumni/dashboard");
      } else {
        navigate("/student/dashboard");
      }
    } catch (err) {
      setError(err.message || "Invalid credentials. Please verify your email and password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-4xl bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xl grid md:grid-cols-2">
        
        {/* Left Side: Login Form */}
        <div className="p-8 sm:p-12 flex flex-col justify-between">
          <div>
            {/* Brand Logo */}
            <div
              onClick={() => navigate("/")}
              className="flex items-center gap-2.5 cursor-pointer mb-6"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
                <GraduationCap className="w-4 h-4" />
              </div>
              <span className="font-serif font-bold text-lg text-slate-900">Campus Connect</span>
            </div>

            {/* Portal Branding if College Scoped */}
            {collegeInfo && (
              <div className="mb-5 p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex items-center gap-3">
                <School className="w-6 h-6 text-blue-600 flex-shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-slate-900 line-clamp-1">
                    {collegeInfo.name}
                  </div>
                  <div className="text-[10px] text-blue-700 font-mono font-bold">
                    Official College Portal ({collegeInfo.code})
                  </div>
                </div>
              </div>
            )}

            {/* Role Switcher Tabs */}
            <div className="mb-6">
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole("student");
                    setError("");
                  }}
                  className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                    selectedRole === "student"
                      ? "bg-white text-blue-600 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>Student</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole("alumni");
                    setError("");
                  }}
                  className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                    selectedRole === "alumni"
                      ? "bg-white text-indigo-600 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>Alumni</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole("college_admin");
                    setError("");
                  }}
                  className={`py-2 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
                    selectedRole === "college_admin"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Admin</span>
                </button>
              </div>
            </div>

            {/* ─────────────────────────────────────────────
                TAB 1: STUDENT
            ───────────────────────────────────────────── */}
            {selectedRole === "student" && (
              <div>
                <h2 className="text-2xl font-serif font-bold text-slate-900 mb-1">
                  Student Sign In
                </h2>
                <p className="text-xs text-slate-500 mb-5">
                  Sign in with your official college email and assigned password.
                </p>

                {error && (
                  <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleLogin} className="space-y-3.5">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Official College Email
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="e.g. name@college.ac.in or enrollment number"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-slate-700">
                        Password
                      </label>
                      <span className="text-[10px] text-slate-400">
                        (Initial password provided by college)
                      </span>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-xs mt-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In as Student</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                {/* Register through Code Card (for students not in spreadsheet) */}
                <div className="mt-5 p-4 rounded-2xl bg-blue-50/70 border border-blue-200/80 text-xs">
                  <div className="font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-blue-600 flex-shrink-0" />
                    <span>Email not registered on college spreadsheet?</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed mb-3">
                    If your email was not included in the college roster, register with your official College Code to access your dashboard.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/register?role=student")}
                    className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-blue-50 border border-blue-300 text-blue-700 font-bold transition flex items-center justify-center gap-1.5 shadow-xs text-xs"
                  >
                    <span>Register through College Code</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* ─────────────────────────────────────────────
                TAB 2: ALUMNI (REGISTER THROUGH CODE PROMINENTLY AT TOP)
            ───────────────────────────────────────────── */}
            {selectedRole === "alumni" && (
              <div>
                <h2 className="text-2xl font-serif font-bold text-slate-900 mb-1">
                  Alumni Portal
                </h2>
                <p className="text-xs text-slate-500 mb-4">
                  Connect with your alma mater, mentor students, and share opportunities.
                </p>

                {/* PROMINENT REGISTER THROUGH CODE AT TOP */}
                <div className="mb-5 p-4 rounded-2xl bg-indigo-50/80 border border-indigo-200 text-xs">
                  <div className="font-semibold text-slate-900 mb-1 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                    <span>New Alumni? Register through College Code</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed mb-3">
                    Join your verified college alumni network using your institution's College Code & your personal/work email.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate("/register?role=alumni")}
                    className="w-full py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition flex items-center justify-center gap-2 shadow-sm shadow-indigo-600/20 text-xs"
                  >
                    <span>Register Alumni through College Code</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <div className="h-[1px] bg-slate-200 flex-1" />
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Already Registered? Sign In
                  </span>
                  <div className="h-[1px] bg-slate-200 flex-1" />
                </div>

                {error && (
                  <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleLogin} className="space-y-3.5">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Email Address (Personal or College)
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="personal.email@gmail.com or college email"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-xs mt-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In as Alumni</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* ─────────────────────────────────────────────
                TAB 3: COLLEGE ADMIN
            ───────────────────────────────────────────── */}
            {selectedRole === "college_admin" && (
              <div>
                <h2 className="text-2xl font-serif font-bold text-slate-900 mb-1">
                  Administrator Console
                </h2>
                <p className="text-xs text-slate-500 mb-5">
                  Authorized institutional console for verified college administrators.
                </p>

                {error && (
                  <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleLogin} className="space-y-3.5">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Admin Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin@college.ac.in"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your administrator password"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-xs mt-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In as Administrator</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                <div className="pt-4 mt-6 border-t border-slate-100 text-[11px] text-slate-400 text-center">
                  Institutional access is restricted to verified university officials.
                </div>
              </div>
            )}

          </div>

          <div className="pt-4 text-center">
            <span className="text-[11px] text-slate-400">
              Campus Connect • Verified Institutional Platform
            </span>
          </div>
        </div>

        {/* Right Side: Security & Trust Banner */}
        <div className="hidden md:flex flex-col justify-between p-10 bg-slate-900 text-white relative overflow-hidden">
          <div className="relative z-10">
            <span className="text-blue-400 text-xs font-semibold uppercase tracking-wider block mb-2">
              Institutional Security
            </span>
            <h3 className="text-2xl font-serif font-bold text-white mb-3">
              Protected Academic Community
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Every student and alumni account is verified against official college enrollment rosters or approved by college administration before gaining access to campus discussions.
            </p>
          </div>

          <div className="relative z-10 space-y-4 my-8">
            <div className="flex items-center gap-3 text-xs text-slate-200">
              <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span>Roster-Based Auto-Authentication</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-blue-400 flex-shrink-0" />
              <span>Admin-Verified Alumni Network</span>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-200">
              <Lock className="w-4 h-4 text-indigo-400 flex-shrink-0" />
              <span>Zero Cross-Tenant Data Leakage</span>
            </div>
          </div>

          <div className="relative z-10 pt-4 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Authorized by Campus Connect</span>
            <ShieldCheck className="w-4 h-4 text-slate-500" />
          </div>
        </div>
      </div>
    </div>
  );
}
