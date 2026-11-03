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
} from "lucide-react";
import { collegeAPI, authAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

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
  const [authSuccess, setAuthSuccess] = useState("");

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
      });

      if (res.role === "college_admin") {
        navigate(`/college/${college.code}/admin`);
      } else if (res.role === "alumni") {
        navigate("/profile");
      } else {
        navigate("/dashboard");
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
      navigate("/dashboard");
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
      navigate("/profile");
    } catch (err) {
      setAuthError(err.message || "Registration failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-800">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium text-slate-600">Loading College Gateway...</span>
        </div>
      </div>
    );
  }

  if (error || !college) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center px-6">
        <div className="bg-white p-8 rounded-2xl max-w-md text-center border border-slate-200 shadow-sm">
          <School className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2">College Not Found</h2>
          <p className="text-sm text-slate-600 mb-6">
            We couldn't locate an active college portal for code{" "}
            <span className="font-mono font-bold text-blue-600">{collegeCode?.toUpperCase()}</span>.
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              onClick={() => navigate("/")}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-semibold transition"
            >
              Back to Home
            </button>
            <button
              onClick={() => navigate("/college/register")}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition"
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
    college.coverImage ||
    "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1600&q=80";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-white/95 border-b border-slate-200 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div
            onClick={() => navigate("/")}
            className="flex items-center gap-2 cursor-pointer text-slate-600 hover:text-blue-600 transition text-xs font-semibold"
          >
            <span>← Campus Connect</span>
          </div>

          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-mono font-bold text-blue-700">
              COLLEGE CODE: {college.code}
            </span>
          </div>
        </div>
      </header>

      {/* ─────────────────────────────────────────────
          GATEWAY PASSCODE LOCK SCREEN (IF LOCKED)
      ───────────────────────────────────────────── */}
      {!isUnlocked ? (
        <div className="max-w-md mx-auto px-6 py-20">
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xl text-center">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto mb-4">
              <KeyRound className="w-7 h-7" />
            </div>

            <h2 className="text-2xl font-serif font-bold text-slate-900 mb-1">
              {college.name}
            </h2>
            <p className="text-xs text-slate-500 mb-6">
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
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 font-mono text-center text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                />
              </div>

              <button
                type="submit"
                disabled={passcodeLoading}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2"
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
              className="mt-4 text-xs text-slate-400 hover:text-slate-600 underline"
            >
              Skip passcode (if public or test)
            </button>
          </div>
        </div>
      ) : (
        /* ─────────────────────────────────────────────
            COLLEGE UNLOCKED PORTAL (IMAGE + 3 TABS)
        ───────────────────────────────────────────── */
        <main className="max-w-7xl mx-auto px-6 py-10">
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN: COLLEGE IMAGE & BRANDING (5 COLS) */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm sticky top-24">
              {/* College Image (From Admin Registration) */}
              <div className="relative h-60 w-full bg-slate-100 overflow-hidden">
                <img
                  src={coverImageUrl}
                  alt={college.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                  <span className="px-2.5 py-1 rounded-lg bg-blue-600/90 text-xs font-mono font-bold tracking-wide">
                    {college.code}
                  </span>
                  {college.type && (
                    <span className="text-xs text-slate-200 bg-black/40 px-2.5 py-1 rounded-lg backdrop-blur-xs">
                      {college.type}
                    </span>
                  )}
                </div>
              </div>

              {/* College Info Details */}
              <div className="p-6">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 font-bold text-lg flex-shrink-0">
                    {college.code}
                  </div>
                  <div>
                    <h1 className="text-xl font-serif font-bold text-slate-900 leading-snug">
                      {college.name}
                    </h1>
                    {college.location && (
                      <span className="flex items-center gap-1 text-xs text-slate-500 mt-0.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{college.location}</span>
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mb-4">
                  {college.description ||
                    "Welcome to our verified digital campus. Connect with current students, distinguished alumni, faculty, and career pathways."}
                </p>

                {college.website && (
                  <a
                    href={college.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-blue-600 font-semibold hover:underline mb-4"
                  >
                    <span>Visit Official Website</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                {/* College Departments Pills */}
                {college.departments && college.departments.length > 0 && (
                  <div className="pt-4 border-t border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                      Academic Departments ({college.departments.length})
                    </span>
                    <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                      {college.departments.map((dept, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] border border-slate-200"
                        >
                          {dept}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: 3 PORTALS (STUDENT / ALUMNI / ADMIN) (7 COLS) */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
              
              {/* 3 ROLE TABS (STUDENT, ALUMNI, ADMIN) */}
              <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-100 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setActiveRole("student");
                    setAuthError("");
                  }}
                  className={`py-3 rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
                    activeRole === "student"
                      ? "bg-white text-blue-700 shadow-sm"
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
                  className={`py-3 rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
                    activeRole === "alumni"
                      ? "bg-white text-blue-700 shadow-sm"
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
                  className={`py-3 rounded-xl font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all ${
                    activeRole === "admin"
                      ? "bg-white text-blue-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Lock className="w-4 h-4" />
                  <span>College Admin</span>
                </button>
              </div>

              {/* Sub-header & Mode Switch (For Student & Alumni) */}
              {activeRole !== "admin" && (
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100">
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
                    <p className="text-xs text-slate-500">
                      {activeRole === "student"
                        ? "Access batch discussions, events, and senior mentorship"
                        : "Connect with juniors, share job opportunities, and build network"}
                    </p>
                  </div>

                  <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode("login");
                        setAuthError("");
                      }}
                      className={`px-3 py-1.5 rounded-md transition ${
                        authMode === "login"
                          ? "bg-white text-blue-700 shadow-xs"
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
                      className={`px-3 py-1.5 rounded-md transition ${
                        authMode === "register"
                          ? "bg-white text-blue-700 shadow-xs"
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
                <div className="pb-4 mb-5 border-b border-slate-100">
                  <h3 className="font-serif font-bold text-slate-900 text-lg">
                    College Administrator Login
                  </h3>
                  <p className="text-xs text-slate-500">
                    Enter your master administrator email and password to open the admin dashboard.
                  </p>
                </div>
              )}

              {/* Error Alert */}
              {authError && (
                <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {/* ─────────────────────────────────────────────
                  1. LOGIN FORM (FOR ANY ROLE)
              ───────────────────────────────────────────── */}
              {authMode === "login" && (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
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
                          ? "admin@gecu.ac.in"
                          : activeRole === "alumni"
                          ? "priya.work@gmail.com or college email"
                          : "student@gecu.ac.in"
                      }
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Password
                    </label>
                    <input
                      type="password"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2"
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
                <form onSubmit={handleStudentRegister} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-3.5">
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
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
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
                        placeholder="e.g. rahul@gecu.ac.in"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3.5">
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
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm uppercase focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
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
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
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
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                        />
                      )}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3.5">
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
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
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
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2"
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
                <form onSubmit={handleAlumniRegister} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-3.5">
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
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Email Address * <span className="text-blue-600 font-normal">(Personal or College)</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={alumniForm.email}
                        onChange={(e) => setAlumniForm({ ...alumniForm, email: e.target.value })}
                        placeholder="e.g. priya.work@gmail.com"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3.5">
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
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm uppercase focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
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
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3.5">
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
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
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
                          className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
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
                        placeholder="e.g. Microsoft, Google, or Startup"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-3.5">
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
                        placeholder="e.g. Software Engineer / Consultant"
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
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
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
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
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm transition flex items-center justify-center gap-2"
                  >
                    {submitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Saving Alumni Profile in Database...</span>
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
        </main>
      )}
    </div>
  );
}
