import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  GraduationCap,
  Users,
  Briefcase,
  School,
  Lock,
  Mail,
  User,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Clock,
  Building2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { collegeAPI } from "../services/api";

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get("role") || "student";
  const initialCode = searchParams.get("collegeCode") || "";

  const { register } = useAuth();

  const [role, setRole] = useState(["student", "alumni"].includes(initialRole) ? initialRole : "student");
  const [collegeCode, setCollegeCode] = useState(initialCode);
  const [collegeList, setCollegeList] = useState([]);
  const [selectedCollege, setSelectedCollege] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    enrollmentNumber: "",
    department: "",
    admissionYear: new Date().getFullYear(),
    passingYear: new Date().getFullYear() - 1,
    currentCompany: "",
    designation: "",
    industry: "",
    linkedinUrl: "",
    skills: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successInfo, setSuccessInfo] = useState(null);

  // Load available colleges for dropdown selection
  useEffect(() => {
    collegeAPI
      .searchColleges("")
      .then((data) => setCollegeList(data || []))
      .catch((err) => console.error(err));

    if (initialCode) {
      collegeAPI
        .getPublicPortal(initialCode)
        .then((data) => setSelectedCollege(data))
        .catch(() => setSelectedCollege(null));
    }
  }, [initialCode]);

  const handleCollegeSelect = (code) => {
    setCollegeCode(code);
    const found = collegeList.find((c) => c.code === code);
    setSelectedCollege(found || null);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name || !formData.email || !formData.password) {
      setError("Please fill in your name, email, and password.");
      return;
    }

    if (!collegeCode) {
      setError("Please select or specify your college code.");
      return;
    }

    setLoading(true);
    try {
      const res = await register({
        ...formData,
        role,
        collegeCode: collegeCode.toUpperCase().trim(),
        skills: formData.skills ? formData.skills.split(",").map((s) => s.trim()) : [],
      });

      if (res.status === "pending") {
        setSuccessInfo({
          name: res.name,
          college: res.collegeName || collegeCode,
          status: "pending",
          message:
            "Your registration request has been submitted to your college administration. Once verified by your admin, you will receive full access.",
        });
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.message || "Registration failed. Please check your information.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0d14] text-slate-100 flex items-center justify-center p-6 relative selection:bg-amber-400 selection:text-black">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-1/4 right-1/4 w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[140px]" />
        <div className="absolute bottom-1/4 left-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[140px]" />
      </div>

      <div className="w-full max-w-3xl glass-panel rounded-3xl border border-white/10 p-8 sm:p-12 relative z-10 shadow-2xl">
        {/* Brand Header */}
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-white/10">
          <div
            onClick={() => navigate("/")}
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-blue-600 p-[1px]">
              <div className="w-full h-full bg-[#0a0d14] rounded-lg flex items-center justify-center">
                <GraduationCap className="w-4 h-4 text-amber-300" />
              </div>
            </div>
            <span className="font-serif font-bold text-lg text-white">CampusConnect</span>
          </div>

          <button
            onClick={() => navigate(collegeCode ? `/login?collegeCode=${collegeCode}` : "/login")}
            className="text-xs text-slate-400 hover:text-white transition"
          >
            Already have an account? <span className="text-amber-300 font-semibold underline">Sign In</span>
          </button>
        </div>

        {/* Success View if Pending Approval */}
        {successInfo ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-2xl bg-amber-400/10 border border-amber-400/20 text-amber-300 flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-white mb-2">
              Registration Submitted!
            </h2>
            <p className="text-xs text-slate-300 max-w-md mx-auto leading-relaxed mb-6">
              {successInfo.message}
            </p>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 max-w-sm mx-auto text-left text-xs space-y-1.5 mb-8">
              <div>
                <span className="text-slate-400">Name:</span>{" "}
                <span className="font-semibold text-white">{successInfo.name}</span>
              </div>
              <div>
                <span className="text-slate-400">College:</span>{" "}
                <span className="font-semibold text-amber-300">{successInfo.college}</span>
              </div>
              <div>
                <span className="text-slate-400">Status:</span>{" "}
                <span className="font-semibold text-amber-400 uppercase">Pending Verification</span>
              </div>
            </div>
            <button
              onClick={() => navigate("/")}
              className="px-6 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs hover:bg-amber-300 transition"
            >
              Back to Home
            </button>
          </div>
        ) : (
          <div>
            <div className="text-center mb-8">
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white mb-2">
                Join Your Campus Network
              </h2>
              <p className="text-xs text-slate-400">
                Connect with verified classmates, alumni mentors, and institutional opportunities.
              </p>
            </div>

            {/* Role Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-white/5 border border-white/10 mb-8 max-w-md mx-auto">
              <button
                type="button"
                onClick={() => setRole("student")}
                className={`py-2.5 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 ${
                  role === "student"
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Join as Student</span>
              </button>

              <button
                type="button"
                onClick={() => setRole("alumni")}
                className={`py-2.5 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 ${
                  role === "alumni"
                    ? "bg-amber-400 text-slate-950 shadow-md shadow-amber-400/30 font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Join as Alumni</span>
              </button>
            </div>

            {error && (
              <div className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-6">
              {/* College Selection */}
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1">
                  Select Your College *
                </label>
                <div className="grid sm:grid-cols-2 gap-3">
                  <select
                    value={collegeCode}
                    onChange={(e) => handleCollegeSelect(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#121622] border border-white/15 text-white text-xs focus:border-amber-400 focus:outline-none"
                  >
                    <option value="">-- Choose Registered College --</option>
                    {collegeList.map((col) => (
                      <option key={col._id || col.code} value={col.code}>
                        {col.name} ({col.code})
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={collegeCode}
                    onChange={(e) => setCollegeCode(e.target.value.toUpperCase())}
                    placeholder="Or enter College Code (e.g. IITB)"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white font-mono uppercase text-xs focus:border-amber-400 focus:outline-none placeholder-slate-500"
                  />
                </div>
              </div>

              {/* Basic User Account */}
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@example.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1">
                    Create Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Choose password"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs placeholder-slate-500 focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* Role-Specific Fields */}
              <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-white/5 text-xs font-semibold text-slate-300">
                  {role === "student" ? (
                    <>
                      <GraduationCap className="w-4 h-4 text-blue-400" />
                      <span>Academic & Enrollment Details</span>
                    </>
                  ) : (
                    <>
                      <Briefcase className="w-4 h-4 text-amber-400" />
                      <span>Alumni Graduation & Professional Profile</span>
                    </>
                  )}
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1">
                      Enrollment / Roll Number
                    </label>
                    <input
                      type="text"
                      value={formData.enrollmentNumber}
                      onChange={(e) => setFormData({ ...formData, enrollmentNumber: e.target.value })}
                      placeholder="e.g. 21BCE1045"
                      className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-mono text-xs focus:border-amber-400 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-medium text-slate-300 block mb-1">
                      Department / Branch
                    </label>
                    {selectedCollege?.departments && selectedCollege.departments.length > 0 ? (
                      <select
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#121622] border border-white/10 text-white text-xs focus:border-amber-400 focus:outline-none"
                      >
                        <option value="">-- Select Department --</option>
                        {selectedCollege.departments.map((d, i) => (
                          <option key={i} value={d}>
                            {d}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                        placeholder="e.g. Computer Science"
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:border-amber-400 focus:outline-none"
                      />
                    )}
                  </div>

                  {role === "student" ? (
                    <div>
                      <label className="text-xs font-medium text-slate-300 block mb-1">
                        Admission Year
                      </label>
                      <input
                        type="number"
                        value={formData.admissionYear}
                        onChange={(e) => setFormData({ ...formData, admissionYear: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="text-xs font-medium text-slate-300 block mb-1">
                        Graduation / Passing Year *
                      </label>
                      <input
                        type="number"
                        required
                        value={formData.passingYear}
                        onChange={(e) => setFormData({ ...formData, passingYear: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  )}
                </div>

                {role === "alumni" && (
                  <div className="grid sm:grid-cols-3 gap-4 pt-2">
                    <div>
                      <label className="text-xs font-medium text-slate-300 block mb-1">
                        Current Company / Startup
                      </label>
                      <input
                        type="text"
                        value={formData.currentCompany}
                        onChange={(e) => setFormData({ ...formData, currentCompany: e.target.value })}
                        placeholder="e.g. Microsoft, Google, Razorpay"
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-300 block mb-1">
                        Designation / Role
                      </label>
                      <input
                        type="text"
                        value={formData.designation}
                        onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                        placeholder="e.g. Software Engineer II"
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:border-amber-400 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-medium text-slate-300 block mb-1">
                        LinkedIn Profile URL
                      </label>
                      <input
                        type="url"
                        value={formData.linkedinUrl}
                        onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                        placeholder="https://linkedin.com/in/..."
                        className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3.5 rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 ${
                  role === "student"
                    ? "bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/20"
                    : "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 hover:brightness-110 shadow-amber-500/20"
                }`}
              >
                {loading ? (
                  <span>Submitting Registration...</span>
                ) : (
                  <>
                    <span>Submit & Join {role === "student" ? "Student Network" : "Alumni Network"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}