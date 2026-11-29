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
  Upload,
  Image as ImageIcon,
  Check,
} from "lucide-react";
import { collegeAPI } from "../services/api";

export default function RegisterCollege() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    type: "University / Institute",
    website: "",
    location: "",
    officialEmail: "",
    contactPhone: "",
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

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [logoPreview, setLogoPreview] = useState("");
  const [coverPreview, setCoverPreview] = useState("");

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

  // Handle Logo Upload
  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLogoPreview(URL.createObjectURL(file));
    setUploadingLogo(true);
    try {
      const res = await collegeAPI.uploadMedia(file);
      setFormData((prev) => ({ ...prev, logo: res.url }));
    } catch (err) {
      setError("Failed to upload college logo: " + (err.message || "Server error"));
    } finally {
      setUploadingLogo(false);
    }
  };

  // Handle Cover Photo Upload
  const handleCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setCoverPreview(URL.createObjectURL(file));
    setUploadingCover(true);
    try {
      const res = await collegeAPI.uploadMedia(file);
      setFormData((prev) => ({ ...prev, coverImage: res.url }));
    } catch (err) {
      setError("Failed to upload campus cover photo: " + (err.message || "Server error"));
    } finally {
      setUploadingCover(false);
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
      // Navigate directly to the College Admin Dashboard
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
                Official Institutional Registration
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
            Establish your institution's verified digital campus and create your master administrator console. Student email spreadsheets can be imported anytime from the Admin Panel.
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
                <p className="text-xs text-slate-500">Official institutional identity and contact</p>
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
                  Unique College Code * <span className="text-slate-400 font-normal">(Acronym / ID)</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => {
                    const c = e.target.value.toUpperCase().trim();
                    setFormData({ ...formData, code: c });
                    checkCodeAvailability(c);
                  }}
                  placeholder="e.g. GECU, IITD, DU"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 font-mono text-sm uppercase focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                />
                {codeStatus.message && (
                  <p
                    className={`text-[11px] mt-1 font-medium ${
                      codeStatus.available ? "text-emerald-600" : "text-red-500"
                    }`}
                  >
                    {codeStatus.message}
                  </p>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Institution Type
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                >
                  <option value="University / Institute">University / Institute</option>
                  <option value="Engineering College">Engineering & Technology College</option>
                  <option value="Medical & Dental College">Medical & Healthcare College</option>
                  <option value="Management & Commerce College">Management & Business School</option>
                  <option value="Arts, Science & Commerce College">Degree & Autonomous College</option>
                  <option value="Polytechnic / Diploma Institute">Polytechnic Institute</option>
                </select>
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
                  Contact Phone Number
                </label>
                <input
                  type="tel"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  placeholder="e.g. +91 734 2511413"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Official Website <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="e.g. https://www.gecu.ac.in"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                />
              </div>
            </div>

            {/* REAL IMAGE FILE UPLOADS (NO URL) */}
            <div className="grid sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              {/* College Logo File Upload */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                  <span>College Logo Image</span>
                </label>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-dashed border-slate-300 hover:border-blue-400 transition flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {logoPreview || formData.logo ? (
                      <img
                        src={logoPreview || formData.logo}
                        alt="Logo Preview"
                        className="w-full h-full object-contain p-1"
                      />
                    ) : (
                      <Building2 className="w-6 h-6 text-slate-300" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingLogo ? "Uploading..." : "Choose Logo File"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[10px] text-slate-400 mt-1 truncate">
                      {formData.logo ? "Logo uploaded ✅" : "PNG, JPG, or SVG emblem"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Campus Cover Photo File Upload */}
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1.5 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                  <span>Campus Cover Banner</span>
                </label>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-dashed border-slate-300 hover:border-blue-400 transition flex items-center gap-3">
                  <div className="w-20 h-14 rounded-xl bg-white border border-slate-200 flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {coverPreview || formData.coverImage ? (
                      <img
                        src={coverPreview || formData.coverImage}
                        alt="Cover Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <School className="w-6 h-6 text-slate-300" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingCover ? "Uploading..." : "Choose Banner File"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverUpload}
                        className="hidden"
                      />
                    </label>
                    <p className="text-[10px] text-slate-400 mt-1 truncate">
                      {formData.coverImage ? "Banner uploaded ✅" : "Landscape photo of campus building"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: ADMINISTRATOR ACCOUNT */}
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-5">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
              <ShieldCheck className="w-5 h-5 text-blue-600" />
              <div>
                <h3 className="text-base font-serif font-bold text-slate-900">2. College Administrator Console</h3>
                <p className="text-xs text-slate-500">Your master admin credentials to manage students and verify alumni</p>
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
                <span>Setting Up College Workspace in Database...</span>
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
