import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Building2,
  Camera,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Save,
  User,
  BookOpen,
  Calendar,
  Hash,
} from "lucide-react";
import { profileAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function StudentProfile() {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
    enrollmentNumber: "",
    admissionYear: "",
    bio: "",
    skills: "",
    profileImage: "",
    coverImage: "",
    collegeName: "",
    collegeCode: "",
  });

  // Fetch real student data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const data = await profileAPI.getProfile();
        setFormData({
          name: data.name || "",
          email: data.email || "",
          department: data.department || data.branch || "",
          enrollmentNumber: data.enrollmentNumber || "",
          admissionYear: data.admissionYear || "",
          bio: data.bio || "",
          skills: Array.isArray(data.skills) ? data.skills.join(", ") : "",
          profileImage: data.profileImage || "",
          coverImage: data.coverImage || "",
          collegeName: data.collegeDetails?.name || data.college || "",
          collegeCode: data.collegeCode || "",
        });
      } catch (err) {
        setError("Failed to load student profile");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Handle Profile Photo Upload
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

  // Handle Cover Photo Upload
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

  // Handle Save details
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await profileAPI.updateProfile({
        name: formData.name,
        department: formData.department,
        enrollmentNumber: formData.enrollmentNumber,
        admissionYear: formData.admissionYear,
        bio: formData.bio,
        skills: formData.skills,
      });

      setSuccess("Profile updated successfully in database!");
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
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs text-slate-500">Loading student profile...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-16">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between sticky top-0 z-30">
        <button
          onClick={() => navigate("/student/dashboard")}
          className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-blue-600 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Campus Feed</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
            {formData.collegeCode || "COLLEGE"}
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 pt-8">
        {/* Cover Photo Banner */}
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
            <div className="w-full h-full bg-gradient-to-r from-blue-700 via-indigo-600 to-blue-500 flex items-center justify-center text-white/50">
              <Building2 className="w-16 h-16" />
            </div>
          )}

          {/* Cover upload button */}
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

          {/* Floating Profile Photo */}
          <div className="absolute -bottom-12 left-8 flex items-end gap-4">
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-white p-1 shadow-md border border-slate-200">
              <div className="w-full h-full rounded-xl bg-blue-600 text-white flex items-center justify-center text-3xl font-bold overflow-hidden">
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
                  <span>{formData.name ? formData.name.charAt(0) : "S"}</span>
                )}
              </div>

              {/* Profile image upload icon */}
              <label className="absolute bottom-0 right-0 cursor-pointer p-1.5 rounded-lg bg-slate-900 text-white hover:bg-blue-600 transition shadow-sm">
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

        {/* Profile Edit Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="font-serif font-bold text-slate-900 text-xl">
                Academic & Personal Information
              </h2>
              <p className="text-xs text-slate-500">
                Update your verified enrollment information and skills profile
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Verified Student Record</span>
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
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                College Email (Read Only)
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
                Enrollment / Roll Number
              </label>
              <input
                type="text"
                value={formData.enrollmentNumber}
                onChange={(e) =>
                  setFormData({ ...formData, enrollmentNumber: e.target.value })
                }
                placeholder="e.g. 21BCSE104"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition uppercase"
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
                placeholder="e.g. Computer Science & Engineering"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Admission Year
              </label>
              <input
                type="number"
                value={formData.admissionYear}
                onChange={(e) =>
                  setFormData({ ...formData, admissionYear: e.target.value })
                }
                placeholder="e.g. 2022"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                College Affiliation
              </label>
              <input
                type="text"
                disabled
                value={formData.collegeName || formData.collegeCode || "Campus Connect"}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 text-sm cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Technical & Academic Skills (Comma-separated)
            </label>
            <input
              type="text"
              value={formData.skills}
              onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              placeholder="e.g. Python, React, Data Structures, Machine Learning, SQL"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              About Me / Bio
            </label>
            <textarea
              rows={4}
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Share your interests, projects, hackathon achievements, and academic goals..."
              className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition resize-none"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm transition shadow-sm flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving Changes..." : "Save Profile in Database"}</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

