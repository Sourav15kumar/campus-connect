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
  ChevronRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { collegeAPI } from "../services/api";

export default function Register() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get("role") || "student";
  const initialCode = searchParams.get("collegeCode") || "";

  const { register } = useAuth();

  const currentYear = new Date().getFullYear();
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
    admissionYear: currentYear,
    passingYear: initialRole === "alumni" ? currentYear - 1 : currentYear + 4,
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
      setError("Please select or specify your College Code.");
      return;
    }

    setLoading(true);
    try {
      const isStudent = role === "student";
      const admYear = formData.admissionYear ? Number(formData.admissionYear) : currentYear;
      const passYear = isStudent
        ? (formData.admissionYear ? Number(formData.admissionYear) + 4 : currentYear + 4)
        : (formData.passingYear ? Number(formData.passingYear) : currentYear - 1);

      const res = await register({
        ...formData,
        role,
        collegeCode: collegeCode.toUpperCase().trim(),
        admissionYear: isStudent ? admYear : undefined,
        passingYear: passYear,
        skills: formData.skills ? formData.skills.split(",").map((s) => s.trim()).filter(Boolean) : [],
      });

      if (res.status === "pending") {
        setSuccessInfo({
          name: res.name,
          college: res.collegeName || collegeCode,
          status: "pending",
          message:
            "Your registration request has been submitted to your college administration. Once verified by your admin, you will receive full access to your campus dashboard.",
        });
      } else {
        if (role === "alumni") {
          navigate("/alumni/dashboard");
        } else {
          navigate("/student/dashboard");
        }
      }
    } catch (err) {
      setError(err.message || "Registration failed. Please check your information.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-10 px-6 font-sans">
      <div className="max-w-3xl mx-auto">
        {/* Top Header */}
        <div className="flex items-center justify-between mb-8 pb-5 border-b border-slate-200">
          <div
            onClick={() => navigate("/")}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-serif font-bold text-lg text-slate-900 group-hover:text-blue-600 transition-colors">
                Campus Connect
              </span>
              <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                Register with College Code
              </span>
            </div>
          </div>

          <button
            onClick={() => navigate(collegeCode ? `/login?collegeCode=${collegeCode}&role=${role}` : `/login?role=${role}`)}
            className="text-xs text-slate-600 hover:text-slate-900"
          >
            Already registered? <span className="text-blue-600 font-semibold underline">Sign In</span>
          </button>
        </div>

        {/* Success View if Pending Approval */}
        {successInfo ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-xl text-center">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-4">
              <Clock className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-serif font-bold text-slate-900 mb-2">
              Registration Submitted for Review!
            </h2>
            <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed mb-6">
              {successInfo.message}
            </p>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 max-w-sm mx-auto text-left text-xs space-y-2 mb-8">
              <div className="flex justify-between">
                <span className="text-slate-500">Name:</span>
                <span className="font-semibold text-slate-900">{successInfo.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">College:</span>
                <span className="font-semibold text-blue-700">{successInfo.college}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="font-semibold text-amber-600 uppercase">Pending Approval</span>
              </div>
            </div>
            <button
              onClick={() => navigate("/")}
              className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 transition shadow-sm"
            >
              Back to Home
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 shadow-xl">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-3">
                <Building2 className="w-3.5 h-3.5" />
                <span>College Code Enrollment</span>
              </div>
              <h2 className="text-3xl font-serif font-bold text-slate-900 mb-2">
                Register through College Code
              </h2>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                Enter your College Code to link your account directly to your institution's verified directory and dashboard.
              </p>
            </div>

            {/* Role Switcher */}
            <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-100 border border-slate-200 mb-8 max-w-md mx-auto">
              <button
                type="button"
                onClick={() => {
                  setRole("student");
                  setFormData((prev) => ({
                    ...prev,
                    admissionYear: currentYear,
                    passingYear: currentYear + 4,
                  }));
                }}
                className={`py-2.5 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 ${
                  role === "student"
                    ? "bg-white text-blue-600 shadow-xs font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>Register as Student</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setRole("alumni");
                  setFormData((prev) => ({
                    ...prev,
                    passingYear: currentYear - 1,
                  }));
                }}
                className={`py-2.5 rounded-xl text-xs font-semibold transition flex items-center justify-center gap-2 ${
                  role === "alumni"
                    ? "bg-white text-indigo-600 shadow-xs font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Briefcase className="w-4 h-4" />
                <span>Register as Alumni</span>
              </button>
            </div>

            {error && (
              <div className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-6">
              {/* College Code Selection */}
              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200">
                <label className="text-xs font-bold text-slate-900 block mb-1.5 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-blue-600" />
                  <span>College Code *</span>
                </label>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={collegeCode}
                    onChange={(e) => setCollegeCode(e.target.value.toUpperCase().trim())}
                    placeholder="Enter College Code (e.g. GECU, IITD)"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 font-mono uppercase text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                  />

                  <select
                    value={collegeCode}
                    onChange={(e) => handleCollegeSelect(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-900 text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                  >
                    <option value="">-- Or Choose Registered College --</option>
                    {collegeList.map((col) => (
                      <option key={col._id || col.code} value={col.code}>
                        {col.name} ({col.code})
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Your account will be linked to this institution's database and administrator.
                </p>
              </div>

              {/* Basic User Account */}
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="name@example.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Minimum 6 characters"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder-slate-400 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                  />
                </div>
              </div>

              {/* Role-Specific Details */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-200 text-xs font-semibold text-slate-800">
                  {role === "student" ? (
                    <>
                      <GraduationCap className="w-4 h-4 text-blue-600" />
                      <span>Academic & Enrollment Details</span>
                    </>
                  ) : (
                    <>
                      <Briefcase className="w-4 h-4 text-indigo-600" />
                      <span>Alumni Graduation & Professional Profile</span>
                    </>
                  )}
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Enrollment / Roll Number
                    </label>
                    <input
                      type="text"
                      value={formData.enrollmentNumber}
                      onChange={(e) => setFormData({ ...formData, enrollmentNumber: e.target.value })}
                      placeholder="e.g. 21BCE1045"
                      className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 font-mono text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Department / Branch
                    </label>
                    {selectedCollege?.departments && selectedCollege.departments.length > 0 ? (
                      <select
                        value={formData.department}
                        onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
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
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    )}
                  </div>

                  {role === "student" ? (
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Admission Year
                      </label>
                      <input
                        type="number"
                        value={formData.admissionYear}
                        onChange={(e) => setFormData({ ...formData, admissionYear: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Graduation / Passing Year *
                      </label>
                      <input
                        type="number"
                        required
                        value={formData.passingYear}
                        onChange={(e) => setFormData({ ...formData, passingYear: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                  )}
                </div>

                {role === "alumni" && (
                  <div className="grid sm:grid-cols-3 gap-4 pt-2">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Current Company
                      </label>
                      <input
                        type="text"
                        value={formData.currentCompany}
                        onChange={(e) => setFormData({ ...formData, currentCompany: e.target.value })}
                        placeholder="e.g. Microsoft, Google"
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        Designation / Role
                      </label>
                      <input
                        type="text"
                        value={formData.designation}
                        onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                        placeholder="e.g. Software Engineer"
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">
                        LinkedIn Profile URL
                      </label>
                      <input
                        type="url"
                        value={formData.linkedinUrl}
                        onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                        placeholder="https://linkedin.com/in/..."
                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3.5 rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 shadow-sm text-white ${
                  role === "student"
                    ? "bg-blue-600 hover:bg-blue-700 shadow-blue-600/20"
                    : "bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20"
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
