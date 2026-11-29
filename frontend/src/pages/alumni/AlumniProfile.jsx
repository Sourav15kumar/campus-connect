import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Briefcase,
  Building2,
  Camera,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Save,
  Linkedin,
  GraduationCap,
  Calendar,
  Globe,
} from "lucide-react";
import { profileAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function AlumniProfile() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    currentCompany: "",
    designation: "",
    industry: "",
    passingYear: "",
    department: "",
    linkedinUrl: "",
    mobileNumber: "",
    skills: "",
    bio: "",
    profileImage: "",
    coverImage: "",
    collegeCode: "",
    collegeName: "",
  });

  useEffect(() => {
    const fetchAlumniProfile = async () => {
      try {
        setLoading(true);
        const data = await profileAPI.getProfile();
        setFormData({
          name: data.name || "",
          email: data.email || "",
          currentCompany: data.currentCompany || "",
          designation: data.designation || "",
          industry: data.industry || "",
          passingYear: data.passingYear || "",
          department: data.department || data.branch || "",
          linkedinUrl: data.linkedinUrl || "",
          mobileNumber: data.mobileNumber || data.phone || "",
          skills: Array.isArray(data.skills) ? data.skills.join(", ") : "",
          bio: data.bio || "",
          profileImage: data.profileImage || "",
          coverImage: data.coverImage || "",
          collegeCode: data.collegeCode || "",
          collegeName: data.collegeDetails?.name || data.college || "",
        });
      } catch (err) {
        setError("Failed to load alumni profile");
      } finally {
        setLoading(false);
      }
    };

    fetchAlumniProfile();
  }, []);

  // Upload Profile Picture
  const handleProfileImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append("image", file);

    try {
      const res = await profileAPI.uploadProfileImage(uploadData);
      setFormData((prev) => ({ ...prev, profileImage: res.profileImage }));
      setSuccess("Profile picture updated!");
      refreshUser();
    } catch (err) {
      setError("Failed to upload profile picture");
    }
  };

  // Upload Cover Image
  const handleCoverUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append("cover", file);

    try {
      const res = await profileAPI.uploadCoverImage(uploadData);
      setFormData((prev) => ({ ...prev, coverImage: res.coverImage }));
      setSuccess("Cover image updated!");
      refreshUser();
    } catch (err) {
      setError("Failed to upload cover photo");
    }
  };

  // Save changes to DB
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await profileAPI.updateProfile({
        name: formData.name,
        currentCompany: formData.currentCompany,
        designation: formData.designation,
        industry: formData.industry,
        passingYear: formData.passingYear,
        department: formData.department,
        linkedinUrl: formData.linkedinUrl,
        mobileNumber: formData.mobileNumber,
        phone: formData.mobileNumber,
        skills: formData.skills,
        bio: formData.bio,
      });

      setSuccess("Alumni professional profile saved in database!");
      refreshUser();
    } catch (err) {
      setError(err.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-blue-700 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-slate-500">Loading alumni profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-16">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between sticky top-0 z-30">
        <button
          onClick={() => navigate("/alumni/dashboard")}
          className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-blue-700 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Alumni Dashboard</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-blue-800 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
            ALUMNI • {formData.collegeCode || "CAMPUS"}
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 pt-8">
        {/* Cover Photo */}
        <div className="relative h-48 sm:h-64 rounded-3xl bg-slate-200 overflow-hidden border border-slate-200 shadow-xs mb-16">
          {formData.coverImage ? (
            <img
              src={
                formData.coverImage.startsWith("http")
                  ? formData.coverImage
                  : `http://localhost:5000${formData.coverImage}`
              }
              alt="Cover"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-blue-800 via-indigo-700 to-slate-900 flex items-center justify-center text-white/50">
              <Building2 className="w-16 h-16" />
            </div>
          )}

          {/* Cover upload */}
          <label className="absolute bottom-4 right-4 cursor-pointer bg-black/60 hover:bg-black/80 text-white text-xs px-3 py-1.5 rounded-xl backdrop-blur-xs flex items-center gap-1.5 transition">
            <Camera className="w-3.5 h-3.5" />
            <span>Change Cover</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleCoverUpload}
              className="hidden"
            />
          </label>

          {/* Floating Avatar */}
          <div className="absolute -bottom-12 left-8 flex items-end gap-4">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white p-1 shadow-md border border-slate-200">
              <div className="w-full h-full rounded-xl bg-blue-700 text-white flex items-center justify-center text-3xl font-bold overflow-hidden">
                {formData.profileImage ? (
                  <img
                    src={
                      formData.profileImage.startsWith("http")
                        ? formData.profileImage
                        : `http://localhost:5000${formData.profileImage}`
                    }
                    alt={formData.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>{formData.name ? formData.name.charAt(0) : "A"}</span>
                )}
              </div>

              {/* Profile image upload icon */}
              <label className="absolute bottom-0 right-0 cursor-pointer p-1.5 rounded-lg bg-slate-900 text-white hover:bg-blue-700 transition shadow-sm">
                <Camera className="w-3 h-3" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleProfileImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Feedback alerts */}
        {success && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Card */}
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-serif font-bold text-slate-900 text-xl">
                Alumni Professional Profile
              </h2>
              <p className="text-xs text-slate-500">
                Your company, role, and skills are visible to college juniors for career guidance
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verified Alumni</span>
            </span>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address (Personal or College)
              </label>
              <input
                type="email"
                disabled
                value={formData.email}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 text-sm cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Current Company / Organization
              </label>
              <input
                type="text"
                value={formData.currentCompany}
                onChange={(e) =>
                  setFormData({ ...formData, currentCompany: e.target.value })
                }
                placeholder="e.g. Google, Tata Consultancy Services, or Startup"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Designation / Job Role
              </label>
              <input
                type="text"
                value={formData.designation}
                onChange={(e) =>
                  setFormData({ ...formData, designation: e.target.value })
                }
                placeholder="e.g. Senior Software Engineer / Associate Director"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Industry Domain
              </label>
              <input
                type="text"
                value={formData.industry}
                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                placeholder="e.g. FinTech, Artificial Intelligence, Healthcare, Automobile"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Passing / Graduation Year
              </label>
              <input
                type="number"
                value={formData.passingYear}
                onChange={(e) =>
                  setFormData({ ...formData, passingYear: e.target.value })
                }
                placeholder="e.g. 2021"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Department / Branch
              </label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="e.g. Information Technology"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                LinkedIn Profile URL
              </label>
              <input
                type="url"
                value={formData.linkedinUrl}
                onChange={(e) => setFormData({ ...formData, linkedinUrl: e.target.value })}
                placeholder="https://linkedin.com/in/yourname"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Mobile / Phone Number <span className="text-[10px] text-blue-600 font-normal">(Shared with College Admin for official contact)</span>
              </label>
              <input
                type="tel"
                value={formData.mobileNumber}
                onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Skills & Expertise (Comma-separated)
            </label>
            <input
              type="text"
              value={formData.skills}
              onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              placeholder="e.g. System Design, Cloud Architecture, Product Strategy, Hiring, Mentorship"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Career Journey & Mentorship Bio
            </label>
            <textarea
              rows={4}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Share advice for campus students, what you do at work, and how juniors can approach you for mentorship..."
              className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-700 focus:ring-2 focus:ring-blue-100 outline-none transition resize-none"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm transition shadow-sm flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving..." : "Save Professional Profile"}</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

