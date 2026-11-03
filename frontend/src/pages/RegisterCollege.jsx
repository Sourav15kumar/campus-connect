import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  School,
  Lock,
  Mail,
  User,
  Globe,
  MapPin,
  Phone,
  GraduationCap,
  KeyRound,
  Image as ImageIcon,
} from "lucide-react";
import { collegeAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function RegisterCollege() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    type: "University / Institute",
    website: "",
    location: "",
    officialEmail: "",
    contactPhone: "",
    accessPasscode: "", // Secret passcode for students/alumni
    logo: "",
    coverImage: "",
    description: "",
    adminName: "",
    adminDesignation: "Dean / Registrar / Authorized Administrator",
    adminEmail: "",
    adminPassword: "",
  });

  const [codeStatus, setCodeStatus] = useState({
    checked: false,
    available: null,
    loading: false,
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Auto-generate code from college name if empty
  const handleNameChange = (e) => {
    const name = e.target.value;
    setFormData((prev) => {
      const updated = { ...prev, name };
      if (!prev.code) {
        const words = name.trim().split(/\s+/);
        const acronym = words
          .filter((w) => w.length > 0)
          .map((w) => w[0])
          .join("")
          .toUpperCase()
          .slice(0, 6);
        if (acronym) {
          checkCodeAvailability(acronym);
          updated.code = acronym;
        }
      }
      return updated;
    });
  };

  const checkCodeAvailability = async (codeToTest) => {
    const clean = (codeToTest || formData.code).toUpperCase().trim();
    if (!clean) return;

    setCodeStatus({ checked: false, available: null, loading: true, message: "" });
    try {
      const res = await collegeAPI.checkCode(clean);
      setCodeStatus({
        checked: true,
        available: res.available,
        loading: false,
        message: res.message,
      });
    } catch (err) {
      setCodeStatus({
        checked: true,
        available: false,
        loading: false,
        message: "Error verifying code",
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.name || !formData.code || !formData.officialEmail || !formData.adminEmail || !formData.adminPassword) {
      setError("Please fill in all required institutional and administrator fields.");
      return;
    }

    if (codeStatus.checked && !codeStatus.available) {
      setError("The college code is already in use. Please select a unique identifier.");
      return;
    }

    setLoading(true);
    try {
      const res = await collegeAPI.registerCollege(formData);
      localStorage.setItem("token", res.token);
      // Fast navigate directly to the new College Admin Dashboard
      navigate(`/college/${res.college.code}/admin`);
    } catch (err) {
      setError(err.message || "Failed to register college. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-10 px-6 font-sans">
      <div className="max-w-4xl mx-auto">
        {/* Top Header */}
        <div className="flex items-center justify-between mb-8 pb-5 border-b border-slate-200">
          <div
            onClick={() => navigate("/")}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-serif text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                Campus Connect
              </span>
              <span className="block text-[10px] text-slate-500 uppercase tracking-wider font-semibold">
                Official College Registration
              </span>
            </div>
          </div>

          <button
            onClick={() => navigate("/login?role=college_admin")}
            className="text-xs text-slate-600 hover:text-slate-900"
          >
            Already an Admin? <span className="text-blue-600 font-semibold underline">Login</span>
          </button>
        </div>

        {/* Title */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold uppercase tracking-wider mb-3">
            <Building2 className="w-3.5 h-3.5" />
            <span>Institutional Workspace Setup</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 tracking-tight">
            Register Your College
          </h1>
          <p className="text-slate-600 text-sm mt-2">
            Establish a verified campus ecosystem, set an access passcode for your students, and create your master administrator account.
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* SECTION 1: INSTITUTION DETAILS */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <School className="w-5 h-5 text-blue-600" />
              <div>
                <h3 className="text-base font-serif font-bold text-slate-900">1. College Information</h3>
                <p className="text-xs text-slate-500">Public profile details and student access passcode</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Official College Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleNameChange}
                  placeholder="e.g. Government Engineering College, Ujjain"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Unique College Code / Identifier *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={formData.code}
                    onChange={(e) => {
                      const val = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
                      setFormData({ ...formData, code: val });
                      checkCodeAvailability(val);
                    }}
                    placeholder="e.g. GECU or IITD"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 font-mono text-sm uppercase focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                  />
                  {codeStatus.loading && (
                    <div className="absolute right-3 top-3 w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  )}
                  {codeStatus.checked && !codeStatus.loading && (
                    <div className="absolute right-3 top-2.5">
                      {codeStatus.available ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                  )}
                </div>
                {codeStatus.message && (
                  <p
                    className={`text-[11px] mt-1 ${
                      codeStatus.available ? "text-emerald-600" : "text-red-500"
                    }`}
                  >
                    {codeStatus.message}
                  </p>
                )}
              </div>

              {/* STUDENT & ALUMNI ACCESS PASSCODE */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-blue-600" />
                  <span>Student & Alumni Access Passcode *</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.accessPasscode}
                  onChange={(e) => setFormData({ ...formData, accessPasscode: e.target.value })}
                  placeholder="e.g. GECU@2026 or CAMPUS123"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 font-mono text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Share this passcode with your students & alumni to let them enter your college portal.
                </p>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Campus Location / City
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. Ujjain, Madhya Pradesh"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Official College Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.officialEmail}
                  onChange={(e) => setFormData({ ...formData, officialEmail: e.target.value })}
                  placeholder="e.g. contact@gecu.ac.in"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Official Website
                </label>
                <input
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="e.g. https://www.gecu.ac.in"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Campus Cover Photo / Image URL <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="url"
                  value={formData.coverImage}
                  onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                  placeholder="e.g. https://images.unsplash.com/photo-1541339907198-e08756dedf3f"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: ADMINISTRATOR ACCOUNT */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              <div>
                <h3 className="text-base font-serif font-bold text-slate-900">2. College Administrator Account</h3>
                <p className="text-xs text-slate-500">Your master admin login credentials</p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Administrator Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.adminName}
                  onChange={(e) => setFormData({ ...formData, adminName: e.target.value })}
                  placeholder="e.g. Dr. Rajesh Sharma"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Designation / Role
                </label>
                <input
                  type="text"
                  value={formData.adminDesignation}
                  onChange={(e) => setFormData({ ...formData, adminDesignation: e.target.value })}
                  placeholder="e.g. Principal / Dean / HOD"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Admin Login Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.adminEmail}
                  onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                  placeholder="e.g. admin@gecu.ac.in"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Admin Login Password *
                </label>
                <input
                  type="password"
                  required
                  value={formData.adminPassword}
                  onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
                  placeholder="Minimum 6 characters"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-bold text-sm shadow-md shadow-blue-600/20 transition flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Creating College Workspace in Database...</span>
              </>
            ) : (
              <>
                <span>Complete Registration & Open College Admin Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
