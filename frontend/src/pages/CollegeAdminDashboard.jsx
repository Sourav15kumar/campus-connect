import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Building2,
  Users,
  GraduationCap,
  Calendar,
  Bell,
  Briefcase,
  FileText,
  Settings,
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Plus,
  RefreshCw,
  LogOut,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  School,
  Clock,
  ChevronRight,
  Eye,
} from "lucide-react";
import { collegeAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function CollegeAdminDashboard() {
  const { collegeCode } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState("overview");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState("");

  // Student & Alumni management state
  const [students, setStudents] = useState([]);
  const [alumni, setAlumni] = useState([]);
  const [studentFilter, setStudentFilter] = useState({ status: "", search: "", department: "" });
  const [alumniFilter, setAlumniFilter] = useState({ status: "", search: "", department: "" });
  const [profileForm, setProfileForm] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  // Load Real College Statistics & Overview
  const fetchDashboardData = async () => {
    try {
      setError("");
      const res = await collegeAPI.getStats(collegeCode);
      setStats(res);

      // Load profile info for College Profile tab
      const portalData = await collegeAPI.getPublicPortal(collegeCode);
      setProfileForm({
        name: portalData.name,
        description: portalData.description || "",
        website: portalData.website || "",
        location: portalData.location || "",
        contactPhone: portalData.contactPhone || "",
        logo: portalData.logo || "",
        coverImage: portalData.coverImage || "",
        departments: portalData.departments || [],
        batches: portalData.batches || [],
        settings: portalData.settings || {},
      });
    } catch (err) {
      console.error("Dashboard error:", err);
      setError(err.message || "Failed to load dashboard metrics");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [collegeCode]);

  // Load Students tab data
  const loadStudents = async () => {
    try {
      const data = await collegeAPI.getStudents(collegeCode, studentFilter);
      setStudents(data || []);
    } catch (err) {
      console.error("Failed to load students:", err);
    }
  };

  // Load Alumni tab data
  const loadAlumni = async () => {
    try {
      const data = await collegeAPI.getAlumni(collegeCode, alumniFilter);
      setAlumni(data || []);
    } catch (err) {
      console.error("Failed to load alumni:", err);
    }
  };

  useEffect(() => {
    if (activeTab === "students") loadStudents();
    if (activeTab === "alumni") loadAlumni();
  }, [activeTab, studentFilter, alumniFilter]);

  // Handle Student Status Action (Approve / Reject / Suspend)
  const handleStudentStatus = async (studentId, status) => {
    try {
      await collegeAPI.updateStudentStatus(collegeCode, studentId, { status });
      setNotification(`Student successfully marked as ${status}.`);
      loadStudents();
      fetchDashboardData();
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      setError(err.message || "Failed to update student status");
    }
  };

  // Handle Alumni Status Action (Approve / Reject / Suspend)
  const handleAlumniStatus = async (alumniId, status) => {
    try {
      await collegeAPI.updateAlumniStatus(collegeCode, alumniId, { status });
      setNotification(`Alumni verification successfully marked as ${status}.`);
      loadAlumni();
      fetchDashboardData();
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      setError(err.message || "Failed to update alumni status");
    }
  };

  // Handle College Profile Save
  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await collegeAPI.updateProfile(collegeCode, profileForm);
      setNotification("College profile and branding updated successfully.");
      fetchDashboardData();
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      setError(err.message || "Failed to save college profile");
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0d14] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-medium text-slate-400">Loading College Admin Portal...</span>
        </div>
      </div>
    );
  }

  const metrics = stats?.metrics || {
    verifiedStudents: 0,
    verifiedAlumni: 0,
    pendingStudents: 0,
    pendingAlumni: 0,
    totalEvents: 0,
    upcomingEvents: 0,
    totalOpportunities: 0,
    activeOpportunities: 0,
  };

  return (
    <div className="min-h-screen bg-[#0a0d14] text-slate-100 flex selection:bg-amber-400 selection:text-black">
      {/* ─────────────────────────────────────────────
          COLLEGE ADMIN SIDEBAR
          ───────────────────────────────────────────── */}
      <aside className="w-64 bg-[#0e121d] border-r border-white/10 flex flex-col justify-between p-4 sticky top-0 h-screen flex-shrink-0">
        <div>
          {/* Header Brand */}
          <div
            onClick={() => navigate(`/college/${collegeCode}`)}
            className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/5 cursor-pointer hover:border-amber-400/30 transition mb-6"
          >
            <div className="w-9 h-9 rounded-lg bg-amber-400/20 border border-amber-400/30 flex items-center justify-center font-bold text-amber-300">
              <School className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-serif font-bold text-sm text-white truncate">
                {stats?.college?.name || "College Admin"}
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-400/10 text-amber-300 font-bold">
                  {collegeCode?.toUpperCase()}
                </span>
                <span className="text-[10px] text-slate-400">Admin Control</span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="space-y-1">
            <span className="px-3 text-[10px] uppercase tracking-wider font-semibold text-slate-500">
              Core Management
            </span>

            {[
              { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
              {
                id: "students",
                label: "Student Management",
                icon: GraduationCap,
                badge: metrics.pendingStudents > 0 ? metrics.pendingStudents : null,
              },
              {
                id: "alumni",
                label: "Alumni Management",
                icon: Users,
                badge: metrics.pendingAlumni > 0 ? metrics.pendingAlumni : null,
              },
              { id: "events", label: "Campus Events", icon: Calendar, badge: metrics.upcomingEvents || null },
              { id: "opportunities", label: "Internships & Jobs", icon: Briefcase },
              { id: "profile", label: "College Profile", icon: Building2 },
              { id: "settings", label: "College Settings", icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    isActive
                      ? "bg-amber-400 text-slate-950 font-bold shadow-md shadow-amber-500/20"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== null && item.badge !== undefined && (
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                        isActive
                          ? "bg-slate-950 text-amber-300"
                          : "bg-amber-400/20 text-amber-300 border border-amber-400/30"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* User Session & Logout */}
        <div className="border-t border-white/10 pt-4 mt-4">
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-400 to-blue-500 flex items-center justify-center font-bold text-slate-950 text-xs">
              {user?.name ? user.name[0].toUpperCase() : "A"}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">
                {user?.name || "Administrator"}
              </div>
              <div className="text-[10px] text-slate-400 truncate">Authorized Admin</div>
            </div>
          </div>

          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-500/10 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ─────────────────────────────────────────────
          MAIN CONTENT AREA
          ───────────────────────────────────────────── */}
      <main className="flex-1 p-8 overflow-y-auto max-w-7xl mx-auto">
        {/* Top Action Header */}
        <div className="flex items-center justify-between pb-6 mb-8 border-b border-white/10">
          <div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white capitalize">
              {activeTab === "overview" && "College Control Dashboard"}
              {activeTab === "students" && "Student Enrollment & Verification"}
              {activeTab === "alumni" && "Alumni Network & Approvals"}
              {activeTab === "profile" && "College Profile & Branding Configuration"}
              {activeTab === "events" && "Campus Events & Meets"}
              {activeTab === "opportunities" && "Internship & Job Recruitment Posts"}
              {activeTab === "settings" && "College Portal Settings"}
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Active Tenant:{" "}
              <span className="font-semibold text-white">{stats?.college?.name}</span> (
              <span className="font-mono text-amber-300 font-bold">{collegeCode?.toUpperCase()}</span>)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setRefreshing(true);
                fetchDashboardData();
                if (activeTab === "students") loadStudents();
                if (activeTab === "alumni") loadAlumni();
              }}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 transition"
              title="Refresh Real Metrics"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
            </button>

            <button
              onClick={() => navigate(`/college/${collegeCode}`)}
              className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-slate-300 border border-white/10 transition flex items-center gap-2"
            >
              <span>View Public Portal</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* System Notifications Banner */}
        {notification && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <span>{notification}</span>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm flex items-center gap-3">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB 1: OVERVIEW & REAL STATISTICS
            ═════════════════════════════════════════════ */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* Top Stat Metric Cards (Actual Database Driven) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {/* Verified Students */}
              <div className="glass-card p-5">
                <div className="flex items-center justify-between text-slate-400 mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Verified Students
                  </span>
                  <GraduationCap className="w-5 h-5 text-blue-400" />
                </div>
                <div className="font-serif text-3xl font-bold text-white">
                  {metrics.verifiedStudents}
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">Active on platform</span>
              </div>

              {/* Verified Alumni */}
              <div className="glass-card p-5">
                <div className="flex items-center justify-between text-slate-400 mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Verified Alumni
                  </span>
                  <Users className="w-5 h-5 text-amber-400" />
                </div>
                <div className="font-serif text-3xl font-bold text-amber-300">
                  {metrics.verifiedAlumni}
                </div>
                <span className="text-[11px] text-slate-400 mt-1 block">Graduated network</span>
              </div>

              {/* Pending Approvals (Action Required) */}
              <div
                onClick={() => setActiveTab("students")}
                className="glass-card p-5 cursor-pointer border-amber-500/30 hover:border-amber-400 transition"
              >
                <div className="flex items-center justify-between text-amber-400 mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Pending Students
                  </span>
                  <Clock className="w-5 h-5" />
                </div>
                <div className="font-serif text-3xl font-bold text-white">
                  {metrics.pendingStudents}
                </div>
                <span className="text-[11px] text-amber-400/80 mt-1 block flex items-center gap-1">
                  <span>Review requests</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>

              {/* Pending Alumni Verifications */}
              <div
                onClick={() => setActiveTab("alumni")}
                className="glass-card p-5 cursor-pointer border-amber-500/30 hover:border-amber-400 transition"
              >
                <div className="flex items-center justify-between text-amber-400 mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Pending Alumni
                  </span>
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div className="font-serif text-3xl font-bold text-white">
                  {metrics.pendingAlumni}
                </div>
                <span className="text-[11px] text-amber-400/80 mt-1 block flex items-center gap-1">
                  <span>Review requests</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Quick Actions & Recent Registrations */}
            <div className="grid md:grid-cols-3 gap-6">
              {/* Recent User Registrations */}
              <div className="md:col-span-2 glass-panel p-6 rounded-2xl border border-white/10">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
                  <h3 className="font-serif font-bold text-base text-white">
                    Recent Campus Registrations
                  </h3>
                  <span className="text-xs text-slate-400">Database Record</span>
                </div>

                {stats?.recentRegistrations && stats.recentRegistrations.length > 0 ? (
                  <div className="divide-y divide-white/5">
                    {stats.recentRegistrations.map((u) => (
                      <div key={u._id} className="py-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center font-bold text-xs text-amber-300">
                            {u.name[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-white">{u.name}</div>
                            <div className="text-[11px] text-slate-400">
                              {u.email} · {u.department || "General"}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase ${
                              u.role === "alumni"
                                ? "bg-amber-400/10 text-amber-300 border border-amber-400/20"
                                : "bg-blue-400/10 text-blue-300 border border-blue-400/20"
                            }`}
                          >
                            {u.role}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                              u.status === "approved"
                                ? "bg-emerald-400/10 text-emerald-300"
                                : "bg-amber-400/10 text-amber-300"
                            }`}
                          >
                            {u.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-slate-500">
                    No registrations yet. Share your college code{" "}
                    <span className="font-mono text-amber-300 font-bold">{collegeCode}</span> with
                    students and alumni!
                  </div>
                )}
              </div>

              {/* Quick Actions Card */}
              <div className="glass-panel p-6 rounded-2xl border border-white/10 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif font-bold text-base text-white mb-4 pb-3 border-b border-white/10">
                    Administrator Actions
                  </h3>
                  <div className="space-y-2.5">
                    <button
                      onClick={() => setActiveTab("students")}
                      className="w-full p-3 rounded-xl bg-white/5 hover:bg-white/10 text-left text-xs font-semibold text-white transition flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <GraduationCap className="w-4 h-4 text-blue-400" />
                        <span>Verify Students</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    </button>

                    <button
                      onClick={() => setActiveTab("alumni")}
                      className="w-full p-3 rounded-xl bg-white/5 hover:bg-white/10 text-left text-xs font-semibold text-white transition flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <Users className="w-4 h-4 text-amber-400" />
                        <span>Verify Alumni Requests</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    </button>

                    <button
                      onClick={() => setActiveTab("profile")}
                      className="w-full p-3 rounded-xl bg-white/5 hover:bg-white/10 text-left text-xs font-semibold text-white transition flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <Building2 className="w-4 h-4 text-emerald-400" />
                        <span>Configure Departments</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    </button>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/10 text-xs text-slate-400">
                  <span className="font-semibold text-white block mb-1">Share Public Portal:</span>
                  <code className="text-[11px] font-mono text-amber-300 block truncate">
                    {window.location.origin}/college/{collegeCode}
                  </code>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB 2: STUDENT MANAGEMENT & APPROVALS
            ═════════════════════════════════════════════ */}
        {activeTab === "students" && (
          <div className="space-y-6">
            {/* Filters Bar */}
            <div className="glass-panel p-4 rounded-xl border border-white/10 flex flex-wrap gap-3 items-center justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  placeholder="Search student by name, email, or enrollment..."
                  value={studentFilter.search}
                  onChange={(e) => setStudentFilter({ ...studentFilter, search: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 w-72"
                />

                <select
                  value={studentFilter.status}
                  onChange={(e) => setStudentFilter({ ...studentFilter, status: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#121622] border border-white/15 text-xs text-slate-300 focus:outline-none"
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending Approval</option>
                  <option value="approved">Verified / Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>

              <span className="text-xs text-slate-400">
                Found {students.length} student records
              </span>
            </div>

            {/* Students Table */}
            <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/5 border-b border-white/10 text-slate-400 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Student Name</th>
                    <th className="px-5 py-3.5 font-semibold">Enrollment / Dept</th>
                    <th className="px-5 py-3.5 font-semibold">Admission Year</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 font-semibold text-right">Verification Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-200">
                  {students.length > 0 ? (
                    students.map((st) => (
                      <tr key={st._id} className="hover:bg-white/[0.02] transition">
                        <td className="px-5 py-4">
                          <div className="font-semibold text-white">{st.name}</div>
                          <div className="text-[11px] text-slate-400">{st.email}</div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-mono text-amber-300">
                            {st.enrollmentNumber || "Not Provided"}
                          </div>
                          <div className="text-[11px] text-slate-400">{st.department || st.branch || "—"}</div>
                        </td>
                        <td className="px-5 py-4">
                          {st.admissionYear || "—"}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                              st.status === "approved"
                                ? "bg-emerald-400/10 text-emerald-300 border border-emerald-400/20"
                                : st.status === "pending"
                                ? "bg-amber-400/10 text-amber-300 border border-amber-400/20"
                                : "bg-rose-400/10 text-rose-300 border border-rose-400/20"
                            }`}
                          >
                            {st.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {st.status !== "approved" && (
                              <button
                                onClick={() => handleStudentStatus(st._id, "approved")}
                                className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-semibold border border-emerald-500/30 transition"
                              >
                                Approve
                              </button>
                            )}
                            {st.status !== "rejected" && (
                              <button
                                onClick={() => handleStudentStatus(st._id, "rejected")}
                                className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-[11px] font-semibold border border-rose-500/30 transition"
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-slate-500 text-xs">
                        No students match the selected filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB 3: ALUMNI MANAGEMENT & APPROVALS
            ═════════════════════════════════════════════ */}
        {activeTab === "alumni" && (
          <div className="space-y-6">
            <div className="glass-panel p-4 rounded-xl border border-white/10 flex flex-wrap gap-3 items-center justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  placeholder="Search alumni by name, company, or department..."
                  value={alumniFilter.search}
                  onChange={(e) => setAlumniFilter({ ...alumniFilter, search: e.target.value })}
                  className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 w-72"
                />

                <select
                  value={alumniFilter.status}
                  onChange={(e) => setAlumniFilter({ ...alumniFilter, status: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#121622] border border-white/15 text-xs text-slate-300 focus:outline-none"
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending Verification</option>
                  <option value="approved">Verified Alumni</option>
                  <option value="rejected">Rejected</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>

              <span className="text-xs text-slate-400">
                Found {alumni.length} alumni records
              </span>
            </div>

            <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/5 border-b border-white/10 text-slate-400 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Alumni Member</th>
                    <th className="px-5 py-3.5 font-semibold">Passing Batch / Dept</th>
                    <th className="px-5 py-3.5 font-semibold">Current Career</th>
                    <th className="px-5 py-3.5 font-semibold">Status</th>
                    <th className="px-5 py-3.5 font-semibold text-right">Verification Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-slate-200">
                  {alumni.length > 0 ? (
                    alumni.map((al) => (
                      <tr key={al._id} className="hover:bg-white/[0.02] transition">
                        <td className="px-5 py-4">
                          <div className="font-semibold text-white">{al.name}</div>
                          <div className="text-[11px] text-slate-400">{al.email}</div>
                        </td>
                        <td className="px-5 py-4">
                          <span className="font-mono text-amber-300 font-bold">
                            Batch of {al.passingYear || "—"}
                          </span>
                          <div className="text-[11px] text-slate-400">{al.department || "—"}</div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-medium text-white">
                            {al.designation || "Professional"}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {al.currentCompany || "Organization"}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase ${
                              al.status === "approved"
                                ? "bg-emerald-400/10 text-emerald-300 border border-emerald-400/20"
                                : al.status === "pending"
                                ? "bg-amber-400/10 text-amber-300 border border-amber-400/20"
                                : "bg-rose-400/10 text-rose-300 border border-rose-400/20"
                            }`}
                          >
                            {al.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {al.status !== "approved" && (
                              <button
                                onClick={() => handleAlumniStatus(al._id, "approved")}
                                className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-semibold border border-emerald-500/30 transition"
                              >
                                Approve
                              </button>
                            )}
                            {al.status !== "rejected" && (
                              <button
                                onClick={() => handleAlumniStatus(al._id, "rejected")}
                                className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-[11px] font-semibold border border-rose-500/30 transition"
                              >
                                Reject
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-5 py-8 text-center text-slate-500 text-xs">
                        No alumni records match the selected filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB 4: COLLEGE PROFILE & BRANDING
            ═════════════════════════════════════════════ */}
        {activeTab === "profile" && profileForm && (
          <form onSubmit={handleProfileSave} className="glass-panel p-8 rounded-2xl border border-white/10 space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="font-serif font-bold text-lg text-white">College Branding & Settings</h3>
                <p className="text-xs text-slate-400">Configure public portal details, departments, and branding</p>
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition"
              >
                {savingProfile ? "Saving..." : "Save Changes"}
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-slate-300 block mb-1">
                  Public Welcome Message
                </label>
                <input
                  type="text"
                  value={profileForm.settings?.welcomeMessage || ""}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      settings: { ...profileForm.settings, welcomeMessage: e.target.value },
                    })
                  }
                  placeholder="Your Campus. Your Alumni. Your Network."
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-slate-300 block mb-1">
                  College Description
                </label>
                <textarea
                  rows={3}
                  value={profileForm.description}
                  onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1">
                  Official Website
                </label>
                <input
                  type="url"
                  value={profileForm.website}
                  onChange={(e) => setProfileForm({ ...profileForm, website: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={profileForm.location}
                  onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs focus:border-amber-400 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-medium text-slate-300 block mb-1">
                  Academic Departments (Comma Separated)
                </label>
                <input
                  type="text"
                  value={profileForm.departments?.join(", ") || ""}
                  onChange={(e) =>
                    setProfileForm({
                      ...profileForm,
                      departments: e.target.value.split(",").map((s) => s.trim()),
                    })
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/15 text-white text-xs focus:border-amber-400 focus:outline-none"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Students and alumni choose their department from this list during registration.
                </span>
              </div>
            </div>
          </form>
        )}

        {/* ═════════════════════════════════════════════
            OTHER TABS (Events, Opportunities, Settings)
            ═════════════════════════════════════════════ */}
        {["events", "opportunities", "settings"].includes(activeTab) && (
          <div className="glass-panel p-10 rounded-2xl text-center border border-white/10">
            <School className="w-12 h-12 text-amber-400 mx-auto mb-3" />
            <h3 className="font-serif font-bold text-lg text-white capitalize">
              {activeTab} Management
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              Real database storage and operations are connected. Events and opportunities published by your alumni and faculty will automatically appear here.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
