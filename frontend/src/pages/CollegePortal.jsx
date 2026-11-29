import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  School,
  Users,
  GraduationCap,
  Briefcase,
  Lock,
  ArrowRight,
  ShieldCheck,
  Building2,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  MapPin,
  Globe,
  ExternalLink,
  Eye,
  EyeOff,
} from "lucide-react";
import { collegeAPI, authAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { getMediaUrl } from "../utils/media";

export default function CollegePortal() {
  const { collegeCode } = useParams();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [college, setCollege] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Passcode Gate state
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passcodeInput, setPasscodeInput] = useState("");
  const [passcodeError, setPasscodeError] = useState("");
  const [passcodeLoading, setPasscodeLoading] = useState(false);

  // Active Role Tab: "student" | "alumni" | "admin"
  const [activeRole, setActiveRole] = useState("student");
  // Auth Mode: "login" | "register"
  const [authMode, setAuthMode] = useState("login");

  // Form states
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Form Fields
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Student Register Fields
  const [studentForm, setStudentForm] = useState({
    name: "",
    email: "",
    password: "",
    enrollmentNumber: "",
    department: "",
    admissionYear: new Date().getFullYear(),
  });

  // Alumni Register Fields
  const [alumniForm, setAlumniForm] = useState({
    name: "",
    email: "", // Personal or college email
    password: "",
    enrollmentNumber: "",
    department: "",
    passingYear: new Date().getFullYear() - 2,
    currentCompany: "",
    designation: "",
    linkedinUrl: "",
  });

  // Fetch College data on mount
  useEffect(() => {
    const fetchPortal = async () => {
      setLoading(true);
      setError("");
      try {
        const data = await collegeAPI.getPublicPortal(collegeCode);
        setCollege(data);

        // Check if unlocked previously in session
        const unlocked = sessionStorage.getItem(`unlocked_${collegeCode?.toUpperCase()}`);
        if (unlocked === "true" || !data.accessPasscode) {
          setIsUnlocked(true);
        }
      } catch (err) {
        setError(err.message || "Failed to load college portal");
      } finally {
        setLoading(false);
      }
    };

    if (collegeCode) {
      fetchPortal();
    }
  }, [collegeCode]);

  // Handle Passcode verification
  const handlePasscodeUnlock = async (e) => {
    e.preventDefault();
    setPasscodeError("");
    setPasscodeLoading(true);

    try {
      const res = await collegeAPI.verifyAccess({
        collegeCode,
        accessPasscode: passcodeInput.trim(),
      });

      if (res.success) {
        setIsUnlocked(true);
        sessionStorage.setItem(`unlocked_${collegeCode?.toUpperCase()}`, "true");
      }
    } catch (err) {
      setPasscodeError(err.message || "Incorrect passcode. Please check with your college.");
    } finally {
      setPasscodeLoading(false);
    }
  };

  // Handle Login (Student, Alumni, Admin)
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    setSubmitting(true);

    try {
      const res = await login({
        email: loginEmail.trim(),
        password: loginPassword,
        collegeCode: college.code,
        expectedRole: activeRole === "admin" ? "college_admin" : activeRole,
      });

      if (res.role === "college_admin") {
        navigate(`/college/${college.code}/admin`);
      } else if (res.status === "pending") {
        navigate("/pending-approval");
      } else if (res.role === "alumni") {
        navigate("/alumni/dashboard");
      } else {
        navigate("/student/dashboard");
      }
    } catch (err) {
      setAuthError(err.message || "Invalid credentials. Please verify your email and password.");
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Student Registration
  const handleStudentRegister = async (e) => {
    e.preventDefault();
    setAuthError("");

    if (!studentForm.name || !studentForm.email || !studentForm.password) {
      setAuthError("Please fill in all required fields.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...studentForm,
        role: "student",
        collegeCode: college.code,
      };

      const res = await authAPI.register(payload);
      localStorage.setItem("token", res.token);
      if (res.status === "pending") {
        navigate("/pending-approval");
      } else {
        navigate("/student/dashboard");
      }
    } catch (err) {
      setAuthError(err.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Alumni Registration
  const handleAlumniRegister = async (e) => {
    e.preventDefault();
    setAuthError("");

    if (!alumniForm.name || !alumniForm.email || !alumniForm.password) {
      setAuthError("Please fill in all required fields.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...alumniForm,
        role: "alumni",
        collegeCode: college.code,
      };

      const res = await authAPI.register(payload);
      localStorage.setItem("token", res.token);
      if (res.status === "pending") {
        navigate("/pending-approval");
      } else {
        navigate("/alumni/dashboard");
      }
    } catch (err) {
      setAuthError(err.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50/90 via-sky-50/50 to-indigo-50/60 flex items-center justify-center text-slate-800 no-scrollbar">
        <div className="flex flex-col items-center gap-3 bg-white p-6 rounded-2xl shadow-sm border border-blue-100">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold text-slate-600">Loading College Gateway...</span>
        </div>
      </div>
    );
  }

  if (error || !college) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50/90 via-sky-50/50 to-indigo-50/60 flex items-center justify-center px-6 no-scrollbar">
        <div className="bg-white p-8 rounded-3xl max-w-md w-full text-center border border-blue-100 shadow-sm">
          <School className="w-12 h-12 text-rose-500 mx-auto mb-3" />
          <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2">College Not Found</h2>
          <p className="text-xs text-slate-600 mb-6 leading-relaxed">
            We couldn't locate an active college portal for code{" "}
            <span className="font-mono font-bold text-blue-600">{collegeCode?.toUpperCase()}</span>.
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              onClick={() => navigate("/")}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition cursor-pointer"
            >
              Back to Home
            </button>
            <button
              onClick={() => navigate("/college/register")}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition cursor-pointer"
            >
              Register This College
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Fallback campus cover image if not provided
  const coverImageUrl =
    (college.coverImage ? getMediaUrl(college.coverImage) : null) ||
    "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1600&q=80";

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden shining-gradient-bg text-slate-800 font-sans flex flex-col justify-between no-scrollbar relative">
      {/* ─────────────────────────────────────────────
          MOVING SHINING LIGHT & AMBIENT AURORA BACKDROP
      ───────────────────────────────────────────── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {/* Soft Shining Ambient Orb 1 */}
        <div className="absolute -top-24 -left-20 w-[550px] h-[550px] bg-sky-300/35 rounded-full blur-[100px] animate-orb-1" />
        {/* Soft Shining Ambient Orb 2 */}
        <div className="absolute top-1/3 -right-24 w-[520px] h-[520px] bg-blue-300/30 rounded-full blur-[110px] animate-orb-2" />
        {/* Soft Shining Ambient Orb 3 */}
        <div className="absolute -bottom-24 left-1/3 w-[500px] h-[500px] bg-indigo-300/25 rounded-full blur-[100px] animate-orb-3" />
        {/* Moving Shining Light Ray Beam */}
        <div className="absolute inset-y-0 w-80 bg-gradient-to-r from-transparent via-white/55 to-transparent blur-md pointer-events-none animate-shimmer-beam" />
        {/* Delicate structural architectural grid */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#3b82f608_1px,transparent_1px),linear-gradient(to_bottom,#3b82f608_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>

      {/* ─────────────────────────────────────────────
          LIGHT THEME TOP NAVBAR
      ───────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-white/85 border-b border-blue-100/90 backdrop-blur-md h-14 sm:h-16 flex-shrink-0 relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
          <div
            onClick={() => navigate("/")}
            className="flex items-center gap-2 cursor-pointer text-slate-600 hover:text-blue-700 transition text-xs font-semibold group"
          >
            <span className="group-hover:-translate-x-0.5 transition-transform">←</span>
            <span>Campus Connect</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3.5 py-1 rounded-full bg-blue-50/90 border border-blue-200 text-xs font-mono font-bold text-blue-700 shadow-2xs">
              COLLEGE CODE: {college.code}
            </span>
          </div>
        </div>
      </header>

      {/* ─────────────────────────────────────────────
          GATEWAY PASSCODE LOCK SCREEN (IF LOCKED)
      ───────────────────────────────────────────── */}
      {!isUnlocked ? (
        <div className="flex-1 flex items-center justify-center p-6 no-scrollbar relative z-10">
          <div className="card-textured-white p-8 sm:p-10 rounded-3xl border border-white/90 shadow-2xl max-w-md w-full text-center relative">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto mb-4">
              <KeyRound className="w-7 h-7" />
            </div>

            <h2 className="text-2xl font-serif font-bold text-slate-900 mb-1">
              {college.name}
            </h2>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              This college portal is protected. Please enter the Access Passcode provided by your college admin to continue.
            </p>

            {passcodeError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs text-left flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{passcodeError}</span>
              </div>
            )}

            <form onSubmit={handlePasscodeUnlock} className="space-y-4">
              <div>
                <input
                  type="text"
                  required
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter College Passcode (e.g. CAMPUS123)"
                  className="w-full px-4 py-3 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 placeholder-slate-400 font-mono text-center text-sm focus:bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                />
              </div>

              <button
                type="submit"
                disabled={passcodeLoading}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {passcodeLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>Unlock College Gateway</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>

            <button
              onClick={() => setIsUnlocked(true)}
              className="mt-4 text-xs text-slate-400 hover:text-slate-600 underline cursor-pointer"
            >
              Skip passcode (if public or test)
            </button>
          </div>
        </div>
      ) : (
        /* ─────────────────────────────────────────────
            COLLEGE UNLOCKED PORTAL (LIGHT BLUE THEME, NO SCROLLBAR)
        ───────────────────────────────────────────── */
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 flex items-center justify-center no-scrollbar overflow-y-auto lg:overflow-hidden relative z-10">
          <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 items-stretch w-full max-w-6xl">
            
            {/* ═════════════════════════════════════════════
                LEFT COLUMN: COLLEGE IMAGE & BRANDING (5 COLS)
                ═════════════════════════════════════════════ */}
            <div className="lg:col-span-5 card-textured-white rounded-3xl border border-white/90 shadow-2xl shadow-sky-950/10 overflow-hidden flex flex-col justify-between transition-all relative">
              
              {/* College Banner Image with Proper Aspect Ratio */}
              <div className="relative h-52 sm:h-56 w-full bg-slate-100 overflow-hidden flex-shrink-0">
                <img
                  src={coverImageUrl}
                  alt={college.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                  <span className="px-2.5 py-1 rounded-lg bg-blue-600/90 text-xs font-mono font-bold tracking-wide shadow-xs">
                    {college.code}
                  </span>
                  {college.type && (
                    <span className="text-xs text-slate-100 bg-black/40 px-2.5 py-1 rounded-lg backdrop-blur-xs border border-white/10">
                      {college.type}
                    </span>
                  )}
                </div>
              </div>

              {/* College Info Details */}
              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 font-bold text-lg flex-shrink-0 overflow-hidden shadow-2xs">
                      {college.logo ? (
                        <img
                          src={getMediaUrl(college.logo)}
                          alt={college.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>{college.code}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h1 className="text-lg sm:text-xl font-serif font-bold text-slate-900 leading-snug truncate">
                        {college.name}
                      </h1>
                      {college.location && (
                        <span className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                          <MapPin className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
                          <span className="truncate">{college.location}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed mb-3 line-clamp-3">
                    {college.description ||
                      "Welcome to our verified digital campus. Connect with current students, distinguished alumni, faculty, and career pathways."}
                  </p>

                  {college.website && (
                    <a
                      href={college.website}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs text-blue-600 font-semibold hover:underline mb-3"
                    >
                      <span>Visit Official Website</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {/* College Departments Pills (Scrollbar Free) */}
                {college.departments && college.departments.length > 0 && (
                  <div className="pt-3 border-t border-slate-100">
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
                      Academic Departments ({college.departments.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto no-scrollbar pr-1">
                      {college.departments.map((dept, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-white/80 text-slate-700 text-[11px] border border-blue-200/60 font-medium shadow-2xs backdrop-blur-xs hover:bg-white hover:border-blue-400 transition"
                        >
                          {dept}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ═════════════════════════════════════════════
                RIGHT COLUMN: 3 PORTALS (STUDENT / ALUMNI / ADMIN) (7 COLS)
                ═════════════════════════════════════════════ */}
            <div className="lg:col-span-7 card-textured-white rounded-3xl border border-white/90 shadow-2xl shadow-sky-950/10 p-6 sm:p-7 flex flex-col justify-between overflow-y-auto no-scrollbar max-h-[85vh] lg:max-h-[80vh] transition-all relative">
              <div>
                {/* 3 Role Switcher Tabs */}
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-200/60 border border-white/80 backdrop-blur-md shadow-inner mb-5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveRole("student");
                      setAuthError("");
                    }}
                    className={`py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer ${
                      activeRole === "student"
                        ? "bg-white text-blue-700 shadow-sm border border-slate-200/50"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>Student</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveRole("alumni");
                      setAuthError("");
                    }}
                    className={`py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer ${
                      activeRole === "alumni"
                        ? "bg-white text-blue-700 shadow-sm border border-slate-200/50"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Briefcase className="w-4 h-4" />
                    <span>Alumni</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveRole("admin");
                      setAuthError("");
                      setAuthMode("login");
                    }}
                    className={`py-2.5 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition cursor-pointer ${
                      activeRole === "admin"
                        ? "bg-white text-blue-700 shadow-sm border border-slate-200/50"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Lock className="w-4 h-4" />
                    <span>College Admin</span>
                  </button>
                </div>

                {/* Sub-header & Mode Switch (For Student & Alumni) */}
                {activeRole !== "admin" && (
                  <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-slate-100 gap-3">
                    <div>
                      <h3 className="font-serif font-bold text-slate-900 text-lg">
                        {activeRole === "student"
                          ? authMode === "login"
                            ? "Student Sign In"
                            : "Join as Enrolled Student"
                          : authMode === "login"
                          ? "Alumni Sign In"
                          : "Join as Graduated Alumni"}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {activeRole === "student"
                          ? "Access batch discussions, events, and senior mentorship"
                          : "Connect with juniors, share job opportunities, and build network"}
                      </p>
                    </div>

                    <div className="flex rounded-lg bg-slate-200/60 p-0.5 text-xs font-semibold border border-white/80 backdrop-blur-xs shadow-inner">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode("login");
                          setAuthError("");
                        }}
                        className={`px-3 py-1.5 rounded-md transition cursor-pointer ${
                          authMode === "login"
                            ? "bg-white text-blue-700 shadow-xs border border-slate-200/40"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        Sign In
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode("register");
                          setAuthError("");
                        }}
                        className={`px-3 py-1.5 rounded-md transition cursor-pointer ${
                          authMode === "register"
                            ? "bg-white text-blue-700 shadow-xs border border-slate-200/40"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        Join / Register
                      </button>
                    </div>
                  </div>
                )}

                {/* Admin Header */}
                {activeRole === "admin" && (
                  <div className="pb-3.5 mb-4 border-b border-slate-100">
                    <h3 className="font-serif font-bold text-slate-900 text-lg">
                      College Administrator Login
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Enter your master administrator email and password to open the admin dashboard.
                    </p>
                  </div>
                )}

                {/* Error Alert */}
                {authError && (
                  <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{authError}</span>
                  </div>
                )}

                {/* ─────────────────────────────────────────────
                    1. LOGIN FORM (FOR ANY ROLE)
                ───────────────────────────────────────────── */}
                {authMode === "login" && (
                  <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        {activeRole === "alumni"
                          ? "Email (Personal or College Email)"
                          : "Email Address"}
                      </label>
                      <input
                        type="email"
                        required
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        placeholder={
                          activeRole === "admin"
                            ? "admin@institution.edu"
                            : activeRole === "alumni"
                            ? "priya.work@gmail.com or college email"
                            : "student@institution.edu"
                        }
                        className="w-full px-4 py-2.5 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs sm:text-sm focus:bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Password
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? "text" : "password"}
                          required
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full px-4 pr-10 py-2.5 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs sm:text-sm focus:bg-white focus:border-blue-500 focus:ring-3 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-xs transition flex items-center justify-center gap-2 cursor-pointer mt-1"
                    >
                      {submitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Logging in...</span>
                        </>
                      ) : (
                        <>
                          <span>Sign In to {activeRole === "admin" ? "Admin Dashboard" : college.code}</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}

                {/* ─────────────────────────────────────────────
                    2. STUDENT REGISTRATION FORM
                ───────────────────────────────────────────── */}
                {authMode === "register" && activeRole === "student" && (
                  <form onSubmit={handleStudentRegister} className="space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={studentForm.name}
                          onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })}
                          placeholder="e.g. Rahul Sharma"
                          className="w-full px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          College Email / Email *
                        </label>
                        <input
                          type="email"
                          required
                          value={studentForm.email}
                          onChange={(e) => setStudentForm({ ...studentForm, email: e.target.value })}
                          placeholder="e.g. rahul@institution.edu"
                          className="w-full px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Enrollment / Roll Number *
                        </label>
                        <input
                          type="text"
                          required
                          value={studentForm.enrollmentNumber}
                          onChange={(e) =>
                            setStudentForm({ ...studentForm, enrollmentNumber: e.target.value })
                          }
                          placeholder="e.g. 21BCSE104"
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs uppercase focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Department / Branch *
                        </label>
                        {college.departments && college.departments.length > 0 ? (
                          <select
                            required
                            value={studentForm.department}
                            onChange={(e) =>
                              setStudentForm({ ...studentForm, department: e.target.value })
                            }
                            className="w-full px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                          >
                            <option value="">Select Department</option>
                            {college.departments.map((dept, i) => (
                              <option key={i} value={dept}>
                                {dept}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            required
                            value={studentForm.department}
                            onChange={(e) =>
                              setStudentForm({ ...studentForm, department: e.target.value })
                            }
                            placeholder="e.g. Computer Science"
                            className="w-full px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                          />
                        )}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Admission Year
                        </label>
                        <input
                          type="number"
                          value={studentForm.admissionYear}
                          onChange={(e) =>
                            setStudentForm({ ...studentForm, admissionYear: e.target.value })
                          }
                          placeholder="e.g. 2022"
                          className="w-full px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Create Password *
                        </label>
                        <input
                          type="password"
                          required
                          value={studentForm.password}
                          onChange={(e) =>
                            setStudentForm({ ...studentForm, password: e.target.value })
                          }
                          placeholder="Min 6 characters"
                          className="w-full px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-xs transition flex items-center justify-center gap-2 cursor-pointer mt-1"
                    >
                      {submitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Registering Student in Database...</span>
                        </>
                      ) : (
                        <>
                          <span>Complete Registration & Open Dashboard</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}

                {/* ─────────────────────────────────────────────
                    3. ALUMNI REGISTRATION FORM
                ───────────────────────────────────────────── */}
                {authMode === "register" && activeRole === "alumni" && (
                  <form onSubmit={handleAlumniRegister} className="space-y-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={alumniForm.name}
                          onChange={(e) => setAlumniForm({ ...alumniForm, name: e.target.value })}
                          placeholder="e.g. Priya Patel"
                          className="w-full px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Email Address * <span className="text-blue-600 font-normal">(Personal/Work)</span>
                        </label>
                        <input
                          type="email"
                          required
                          value={alumniForm.email}
                          onChange={(e) => setAlumniForm({ ...alumniForm, email: e.target.value })}
                          placeholder="e.g. priya.work@gmail.com"
                          className="w-full px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Roll / Enrollment Number
                        </label>
                        <input
                          type="text"
                          value={alumniForm.enrollmentNumber}
                          onChange={(e) =>
                            setAlumniForm({ ...alumniForm, enrollmentNumber: e.target.value })
                          }
                          placeholder="e.g. 18BCSE045"
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs uppercase focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Passing / Graduation Year *
                        </label>
                        <input
                          type="number"
                          required
                          value={alumniForm.passingYear}
                          onChange={(e) =>
                            setAlumniForm({ ...alumniForm, passingYear: e.target.value })
                          }
                          placeholder="e.g. 2022"
                          className="w-full px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Department / Branch
                        </label>
                        {college.departments && college.departments.length > 0 ? (
                          <select
                            value={alumniForm.department}
                            onChange={(e) =>
                              setAlumniForm({ ...alumniForm, department: e.target.value })
                            }
                            className="w-full px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                          >
                            <option value="">Select Department</option>
                            {college.departments.map((dept, i) => (
                              <option key={i} value={dept}>
                                {dept}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={alumniForm.department}
                            onChange={(e) =>
                              setAlumniForm({ ...alumniForm, department: e.target.value })
                            }
                            placeholder="e.g. Information Technology"
                            className="w-full px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                          />
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Current Company / Organization
                        </label>
                        <input
                          type="text"
                          value={alumniForm.currentCompany}
                          onChange={(e) =>
                            setAlumniForm({ ...alumniForm, currentCompany: e.target.value })
                          }
                          placeholder="e.g. Microsoft, Google, Startup"
                          className="w-full px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Designation / Role
                        </label>
                        <input
                          type="text"
                          value={alumniForm.designation}
                          onChange={(e) =>
                            setAlumniForm({ ...alumniForm, designation: e.target.value })
                          }
                          placeholder="e.g. Software Engineer"
                          className="w-full px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          LinkedIn Profile URL
                        </label>
                        <input
                          type="url"
                          value={alumniForm.linkedinUrl}
                          onChange={(e) =>
                            setAlumniForm({ ...alumniForm, linkedinUrl: e.target.value })
                          }
                          placeholder="https://linkedin.com/in/username"
                          className="w-full px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Create Password *
                      </label>
                      <input
                        type="password"
                        required
                        value={alumniForm.password}
                        onChange={(e) => setAlumniForm({ ...alumniForm, password: e.target.value })}
                        placeholder="Min 6 characters"
                        className="w-full px-3.5 py-2 rounded-xl bg-white/85 backdrop-blur-xs border border-slate-200/90 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100/80 outline-none transition shadow-2xs"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm shadow-xs transition flex items-center justify-center gap-2 cursor-pointer mt-1"
                    >
                      {submitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>Saving Alumni Profile...</span>
                        </>
                      ) : (
                        <>
                          <span>Join Alumni Network & Open Profile</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
