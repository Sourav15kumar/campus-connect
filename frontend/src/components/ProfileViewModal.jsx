import React, { useState, useEffect } from "react";
import {
  X,
  Building2,
  GraduationCap,
  Briefcase,
  Linkedin,
  FileText,
  MessageSquare,
  UserPlus,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Clock,
  Sparkles,
  BookOpen,
  UserCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { profileAPI, connectionsAPI } from "../services/api";
import { getMediaUrl } from "../utils/media";

export default function ProfileViewModal({
  memberId,
  onClose,
  onOpenChat,
  onConnectionChange,
}) {
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [connecting, setConnecting] = useState(false);

  useEffect(() => {
    if (!memberId) return;
    const fetchMember = async () => {
      try {
        setLoading(true);
        const data = await profileAPI.getMember(memberId);
        setProfile(data);
      } catch (err) {
        setError(err.message || "Failed to load member profile");
      } finally {
        setLoading(false);
      }
    };
    fetchMember();
  }, [memberId]);

  const handleConnect = async () => {
    if (!profile) return;
    setConnecting(true);
    try {
      await connectionsAPI.sendRequest({ recipientId: profile._id });
      setProfile((prev) => ({ ...prev, connectionStatus: "pending" }));
      if (onConnectionChange) onConnectionChange();
    } catch (err) {
      alert(err.message || "Failed to send connection request");
    } finally {
      setConnecting(false);
    }
  };

  const handleRespond = async (status) => {
    if (!profile?.connectionId) return;
    setConnecting(true);
    try {
      await connectionsAPI.respondRequest(profile.connectionId, status);
      setProfile((prev) => ({
        ...prev,
        connectionStatus: status === "accepted" ? "accepted" : "none",
      }));
      if (onConnectionChange) onConnectionChange();
    } catch (err) {
      alert(err.message || "Failed to update connection");
    } finally {
      setConnecting(false);
    }
  };

  if (!memberId) return null;

  // Rule: Students should NEVER see anyone's resume.
  // Only senior/alumni or college admin can view the resume of junior students.
  const isViewerSeniorOrAdmin =
    currentUser?.role === "alumni" ||
    currentUser?.role === "college_admin" ||
    currentUser?.role === "super_admin";

  const canViewResume =
    isViewerSeniorOrAdmin &&
    profile?.role === "student" &&
    Boolean(profile?.resume);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden text-slate-800 relative max-h-[92vh] flex flex-col transition-all">
        {/* Clean Modal Header (Background image removed as requested) */}
        <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <h3 className="font-serif font-bold text-slate-900 text-sm sm:text-base">
              Member Profile
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-600 flex items-center justify-center transition"
            title="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 flex-1 overflow-y-auto space-y-5">
          {loading ? (
            <div className="py-16 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-2">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
              <span>Loading profile details...</span>
            </div>
          ) : error ? (
            <div className="py-12 text-center text-xs text-rose-600">{error}</div>
          ) : profile ? (
            <div className="space-y-5">
              {/* Profile Card Header: Avatar + Identity + Badge */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-gradient-to-r from-blue-50/60 via-indigo-50/40 to-slate-50 border border-blue-100">
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-white border-2 border-blue-200 shadow-sm overflow-hidden flex items-center justify-center flex-shrink-0">
                    {profile.profileImage ? (
                      <img
                        src={getMediaUrl(profile.profileImage)}
                        alt={profile.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-blue-600 text-white font-bold text-2xl flex items-center justify-center font-serif">
                        {profile.name?.[0]?.toUpperCase() || "U"}
                      </div>
                    )}
                  </div>

                  <div>
                    <h2 className="font-serif font-bold text-lg sm:text-xl text-slate-900 leading-tight">
                      {profile.name}
                    </h2>
                    <p className="text-xs font-semibold text-blue-600 mt-0.5">
                      {profile.role === "alumni"
                        ? `${profile.designation || "Graduate Alumni"} ${
                            profile.currentCompany ? `@ ${profile.currentCompany}` : ""
                          }`
                        : `${profile.department || "Student"}`}
                    </p>

                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-1.5 flex-wrap">
                      <span className="flex items-center gap-1">
                        <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                        <span>
                          {profile.role === "alumni"
                            ? `Class of ${profile.passingYear || "Alumni"}`
                            : `Admission Year ${profile.admissionYear || "Active"}`}
                        </span>
                      </span>
                      {profile.department && (
                        <>
                          <span className="text-slate-300">•</span>
                          <span className="flex items-center gap-1">
                            <Building2 className="w-3.5 h-3.5 text-blue-600" />
                            <span>{profile.department}</span>
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="self-start sm:self-center">
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider whitespace-nowrap shadow-xs ${
                      profile.role === "alumni"
                        ? "bg-blue-600 text-white"
                        : "bg-indigo-600 text-white"
                    }`}
                  >
                    {profile.role === "alumni" ? (
                      <>
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>Alumni</span>
                      </>
                    ) : (
                      <>
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Student</span>
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Bio / About */}
              {profile.bio && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                  <span className="font-bold text-slate-900 block mb-1">About</span>
                  <p className="whitespace-pre-wrap">{profile.bio}</p>
                </div>
              )}

              {/* Skills */}
              {profile.skills && profile.skills.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                    <span>Skills & Expertise</span>
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.skills.map((s, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Internship & Training Details (if available) */}
              {profile.internship?.isDoing && (
                <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-200 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 uppercase">
                      Current Internship & Training
                    </span>
                    {profile.internship.stipend && (
                      <span className="font-semibold text-slate-700 text-[11px]">
                        Stipend: {profile.internship.stipend}
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="font-serif font-bold text-sm text-slate-900">
                      {profile.internship.role || "Intern"}
                    </h4>
                    <p className="font-semibold text-blue-600 text-xs">
                      @ {profile.internship.company}{" "}
                      {profile.internship.duration ? `• ${profile.internship.duration}` : ""}
                    </p>
                  </div>

                  {profile.internship.learningDetails && (
                    <div className="pt-2 border-t border-blue-100 text-slate-700">
                      <strong className="text-slate-900 block mb-0.5 text-[11px]">
                        Learning Details & Tech Stack:
                      </strong>
                      <p className="leading-relaxed whitespace-pre-wrap">
                        {profile.internship.learningDetails}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* LinkedIn Link (if available) */}
              {profile.linkedinUrl && (
                <a
                  href={
                    profile.linkedinUrl.startsWith("http")
                      ? profile.linkedinUrl
                      : `https://${profile.linkedinUrl}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs text-slate-800 transition"
                >
                  <span className="flex items-center gap-2 font-semibold">
                    <Linkedin className="w-4 h-4 text-sky-600" />
                    <span>View LinkedIn Profile</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400" />
                </a>
              )}

              {/* Verified Institutional Resume (ONLY visible to Senior/Alumni viewers for junior students) */}
              {canViewResume && (
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold flex-shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="font-bold text-slate-900 text-xs block">
                        Verified Student Resume
                      </span>
                      <span className="text-[11px] text-slate-500">
                        Uploaded PDF on institutional file
                      </span>
                    </div>
                  </div>

                  <a
                    href={getMediaUrl(profile.resume)}
                    target="_blank"
                    rel="noreferrer"
                    download
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition shadow-xs"
                  >
                    <span>View / Download Resume</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}

              {/* Action Buttons: Connect & Chat */}
              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {profile.connectionStatus === "accepted" ? (
                  <div className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Connected</span>
                  </div>
                ) : profile.connectionStatus === "pending" ? (
                  <div className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 text-xs font-semibold flex items-center justify-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span>Connection Requested</span>
                  </div>
                ) : profile.connectionStatus === "incoming_pending" ? (
                  <div className="flex-1 flex items-center gap-2">
                    <button
                      onClick={() => handleRespond("accepted")}
                      disabled={connecting}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs"
                    >
                      Accept Connection
                    </button>
                    <button
                      onClick={() => handleRespond("rejected")}
                      disabled={connecting}
                      className="py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                    >
                      Ignore
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleConnect}
                    disabled={connecting}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition shadow-xs"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>{connecting ? "Sending Request..." : "Connect"}</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    onClose();
                    if (onOpenChat) onOpenChat(profile._id);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 transition"
                >
                  <MessageSquare className="w-4 h-4 text-blue-600" />
                  <span>Send Message</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
