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
  FileSpreadsheet,
  Copy,
  Download,
  Check,
  X,
  Upload,
  MapPin,
  Globe,
  Trash2,
  Award,
  Video,
  Menu,
  Mail,
  HelpCircle,
  Send,
  Key,
  UserPlus,
  Image as ImageIcon,
  MessageSquare,
  ThumbsUp,
} from "lucide-react";
import { collegeAPI, postsAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { getMediaUrl } from "../../utils/media";

export default function CollegeAdminDashboard() {
  const { collegeCode } = useParams();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  // Student Roster Import State
  const [showRosterModal, setShowRosterModal] = useState(false);
  const [rosterTab, setRosterTab] = useState("file"); // "file" | "paste" | "single"
  const [rosterFile, setRosterFile] = useState(null);
  const [rosterInput, setRosterInput] = useState("");
  const [singleStudent, setSingleStudent] = useState({
    name: "",
    email: "",
    enrollmentNumber: "",
    department: "",
  });
  const [rosterUploading, setRosterUploading] = useState(false);
  const [rosterResult, setRosterResult] = useState(null);
  const [copiedCreds, setCopiedCreds] = useState(false);
  const [credSearch, setCredSearch] = useState("");

  // Alumni Roster Import State
  const [showAlumniRosterModal, setShowAlumniRosterModal] = useState(false);
  const [alumniRosterTab, setAlumniRosterTab] = useState("file"); // "file" | "paste"
  const [alumniRosterFile, setAlumniRosterFile] = useState(null);
  const [alumniRosterInput, setAlumniRosterInput] = useState("");
  const [alumniRosterUploading, setAlumniRosterUploading] = useState(false);
  const [alumniRosterResult, setAlumniRosterResult] = useState(null);
  const [copiedAlumniCreds, setCopiedAlumniCreds] = useState(false);
  const [alumniCredSearch, setAlumniCredSearch] = useState("");

  // Graduate Batch Modal State
  const [showGraduateModal, setShowGraduateModal] = useState(false);
  const [graduateYear, setGraduateYear] = useState(new Date().getFullYear());
  const [graduateDept, setGraduateDept] = useState("");
  const [graduatingBatch, setGraduatingBatch] = useState(false);

  // Email Integration Settings State
  const [emailForm, setEmailForm] = useState({
    smtpUser: "",
    smtpPass: "",
    senderName: "",
    testEmail: "souravk150925@gmail.com",
  });
  const [showAppPassHelp, setShowAppPassHelp] = useState(false);
  const [savingEmail, setSavingEmail] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [testEmailMsg, setTestEmailMsg] = useState(null);

  // Events State
  const [events, setEvents] = useState([]);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);
  const [eventSubmitting, setEventSubmitting] = useState(false);
  const [eventImageUploading, setEventImageUploading] = useState(false);
  const [eventForm, setEventForm] = useState({
    title: "",
    description: "",
    coverImage: "",
    date: "",
    time: "10:00 AM",
    venue: "",
    category: "Tech Fest",
    targetAudience: "all",
    isVirtual: false,
    virtualLink: "",
    organizer: "",
  });

  // Opportunities / Placements State
  const [opportunities, setOpportunities] = useState([]);
  const [oppsLoading, setOppsLoading] = useState(false);
  const [showOppModal, setShowOppModal] = useState(false);
  const [oppSubmitting, setOppSubmitting] = useState(false);
  const [oppImageUploading, setOppImageUploading] = useState(false);
  const [oppDocUploading, setOppDocUploading] = useState(false);
  const [oppForm, setOppForm] = useState({
    title: "",
    company: "",
    type: "internship",
    targetAudience: "students",
    experienceRequired: "Fresher / Graduating Batch",
    workMode: "remote",
    location: "Remote",
    stipendOrSalary: "Stipend Provided",
    duration: "3-6 Months",
    posterImage: "",
    applyUrl: "",
    jdDocument: "",
    skillsRequired: "",
    eligibilityCriteria: "All graduating batches and eligible students",
    description: "",
    applicationDeadline: "",
  });

  // Academic Notices State (14-Day Auto-Expiry)
  const [notices, setNotices] = useState([]);
  const [noticesLoading, setNoticesLoading] = useState(false);
  const [showNoticeModal, setShowNoticeModal] = useState(false);
  const [noticeSubmitting, setNoticeSubmitting] = useState(false);
  const [noticeDocUploading, setNoticeDocUploading] = useState(false);
  const [noticeForm, setNoticeForm] = useState({
    title: "",
    department: "All Departments",
    noticeType: "datesheet",
    content: "",
    documentUrl: "",
    isPinned: false,
  });

  // Simple Post / Broadcast State (Without defined/rigid fields)
  const [campusPosts, setCampusPosts] = useState([]);
  const [campusPostsLoading, setCampusPostsLoading] = useState(false);
  const [simplePostText, setSimplePostText] = useState("");
  const [simplePostImage, setSimplePostImage] = useState("");
  const [simplePostCategory, setSimplePostCategory] = useState("Announcement");
  const [simplePostTarget, setSimplePostTarget] = useState("overview");
  const [simplePostUploading, setSimplePostUploading] = useState(false);
  const [simplePostSubmitting, setSimplePostSubmitting] = useState(false);
  const [showSimplePostModal, setShowSimplePostModal] = useState(false);
  const [selectedFullImage, setSelectedFullImage] = useState(null);

  const handleOpenSimplePost = (target = "overview") => {
    setSimplePostTarget(target);
    if (target === "events") setSimplePostCategory("Event");
    else if (target === "opportunities") setSimplePostCategory("Opportunity");
    else if (target === "notices") setSimplePostCategory("Notice");
    else setSimplePostCategory("Announcement");
    setShowSimplePostModal(true);
  };

  const handleSimplePostImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSimplePostUploading(true);
    try {
      const res = await collegeAPI.uploadMedia(file);
      setSimplePostImage(res.url);
    } catch (err) {
      alert("Failed to upload image: " + err.message);
    } finally {
      setSimplePostUploading(false);
    }
  };

  const handleNoticeDocUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNoticeDocUploading(true);
    try {
      const res = await collegeAPI.uploadMedia(file);
      setNoticeForm((prev) => ({ ...prev, documentUrl: res.url }));
    } catch (err) {
      alert("Failed to upload notice document: " + err.message);
    } finally {
      setNoticeDocUploading(false);
    }
  };

  const handleEventImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEventImageUploading(true);
    try {
      const res = await collegeAPI.uploadMedia(file);
      setEventForm((prev) => ({ ...prev, coverImage: res.url }));
    } catch (err) {
      alert("Failed to upload event image: " + err.message);
    } finally {
      setEventImageUploading(false);
    }
  };

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const res = await collegeAPI.uploadMedia(file);
      setProfileForm((prev) => ({ ...prev, logo: res.url }));
    } catch (err) {
      alert("Failed to upload college logo: " + err.message);
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const res = await collegeAPI.uploadMedia(file);
      setProfileForm((prev) => ({ ...prev, coverImage: res.url }));
    } catch (err) {
      alert("Failed to upload campus cover photo: " + err.message);
    } finally {
      setUploadingCover(false);
    }
  };

  const handleOppImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOppImageUploading(true);
    try {
      const res = await collegeAPI.uploadMedia(file);
      setOppForm((prev) => ({ ...prev, posterImage: res.url }));
    } catch (err) {
      alert("Failed to upload job poster: " + err.message);
    } finally {
      setOppImageUploading(false);
    }
  };

  const handleOppDocUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setOppDocUploading(true);
    try {
      const res = await collegeAPI.uploadMedia(file);
      setOppForm((prev) => ({ ...prev, jdDocument: res.url }));
    } catch (err) {
      alert("Failed to upload JD document: " + err.message);
    } finally {
      setOppDocUploading(false);
    }
  };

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

      if (res?.college?.emailSettings) {
        setEmailForm((prev) => ({
          ...prev,
          smtpUser: res.college.emailSettings.smtpUser || "",
          smtpPass: res.college.emailSettings.smtpPass || "",
          senderName: res.college.emailSettings.senderName || res.college.name || "",
        }));
      }

      loadNotices();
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

  // Load Events
  const loadEvents = async () => {
    try {
      setEventsLoading(true);
      const data = await collegeAPI.getEvents(collegeCode);
      setEvents(data || []);
    } catch (err) {
      console.error("Failed to load events:", err);
    } finally {
      setEventsLoading(false);
    }
  };

  // Load Opportunities
  const loadOpportunities = async () => {
    try {
      setOppsLoading(true);
      const data = await collegeAPI.getOpportunities(collegeCode);
      setOpportunities(data || []);
    } catch (err) {
      console.error("Failed to load opportunities:", err);
    } finally {
      setOppsLoading(false);
    }
  };

  // Load Academic Notices (14-Day Expiry)
  const loadNotices = async () => {
    try {
      setNoticesLoading(true);
      const data = await collegeAPI.getNotices(collegeCode);
      setNotices(data || []);
    } catch (err) {
      console.error("Failed to load notices:", err);
    } finally {
      setNoticesLoading(false);
    }
  };

  const handleCreateNotice = async (e) => {
    e.preventDefault();
    if (!noticeForm.title.trim()) {
      alert("Notice title is required.");
      return;
    }
    setNoticeSubmitting(true);
    try {
      await collegeAPI.createNotice(collegeCode, noticeForm);
      setNotification("Academic Notice / Datesheet published! (Active for 14 Days)");
      setShowNoticeModal(false);
      setNoticeForm({
        title: "",
        department: "All Departments",
        noticeType: "datesheet",
        content: "",
        documentUrl: "",
        isPinned: false,
      });
      loadNotices();
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      alert(err.message || "Failed to publish notice");
    } finally {
      setNoticeSubmitting(false);
    }
  };

  const handleDeleteNotice = async (id) => {
    if (!window.confirm("Are you sure you want to delete this notice?")) return;
    try {
      await collegeAPI.deleteNotice(collegeCode, id);
      setNotification("Academic Notice removed.");
      loadNotices();
      setTimeout(() => setNotification(""), 3000);
    } catch (err) {
      alert(err.message || "Failed to delete notice");
    }
  };

  // Load Simple Campus Posts & Broadcasts
  const loadCampusPosts = async () => {
    try {
      setCampusPostsLoading(true);
      const data = await postsAPI.getPosts({ collegeCode });
      setCampusPosts(data || []);
    } catch (err) {
      console.error("Failed to load campus posts:", err);
    } finally {
      setCampusPostsLoading(false);
    }
  };

  const handleCreateSimplePost = async (e) => {
    if (e) e.preventDefault();
    if (!simplePostText.trim() && !simplePostImage) {
      alert("Please enter a message or attach an image to post.");
      return;
    }
    setSimplePostSubmitting(true);
    try {
      const currentCollegeName = stats?.college?.name || profileForm?.name || collegeCode?.toUpperCase() || "Campus";
      const firstLine = simplePostText.trim().split("\n")[0]?.substring(0, 100) || "";

      // If posting an Event
      if (simplePostTarget === "events" || simplePostCategory === "Event") {
        await collegeAPI.createEvent(collegeCode, {
          title: firstLine || "Campus Event Announcement",
          description: simplePostText.trim() || "Campus event details.",
          coverImage: simplePostImage,
          category: "Tech Fest",
          venue: `${currentCollegeName} Grounds`,
          date: new Date(Date.now() + 7 * 86400000),
          time: "10:00 AM",
        });
        loadEvents();
      }
      // If posting an Opportunity
      else if (simplePostTarget === "opportunities" || simplePostCategory === "Opportunity") {
        await collegeAPI.createOpportunity(collegeCode, {
          title: firstLine || "Recruitment & Placement Opportunity",
          company: `${currentCollegeName} Placement Cell`,
          description: simplePostText.trim() || "Campus recruitment / internship drive.",
          posterImage: simplePostImage,
          type: "internship",
          stipendOrSalary: "Competitive / Stipend",
          location: "On-Campus / Hybrid",
        });
        loadOpportunities();
      }
      // If posting an Academic Notice
      else if (simplePostTarget === "notices" || simplePostCategory === "Notice") {
        await collegeAPI.createNotice(collegeCode, {
          title: firstLine || "Official Academic Notice / Circular",
          content: simplePostText.trim() || "Academic notice circular.",
          documentUrl: simplePostImage,
          noticeType: "announcement",
          department: "All Departments",
        });
        loadNotices();
      }

      // Always publish to central Campus Feed
      const newPost = await postsAPI.createPost({
        content: simplePostText.trim() || (simplePostImage ? "Campus Visual Update" : ""),
        image: simplePostImage,
        category: simplePostCategory || "Announcement",
        collegeCode,
      });
      setCampusPosts((prev) => [newPost, ...prev]);

      setSimplePostText("");
      setSimplePostImage("");
      setShowSimplePostModal(false);
      setNotification("Campus post published successfully!");
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      alert("Failed to publish post: " + (err.response?.data?.message || err.message));
    } finally {
      setSimplePostSubmitting(false);
    }
  };

  const handleDeleteSimplePost = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this campus post?")) return;
    try {
      await postsAPI.deletePost(postId);
      setCampusPosts((prev) => prev.filter((p) => p._id !== postId));
      setNotification("Post deleted successfully.");
      setTimeout(() => setNotification(""), 3000);
    } catch (err) {
      alert("Failed to delete post: " + err.message);
    }
  };

  useEffect(() => {
    if (activeTab === "overview") loadCampusPosts();
    if (activeTab === "students") loadStudents();
    if (activeTab === "alumni") loadAlumni();
    if (activeTab === "events") loadEvents();
    if (activeTab === "opportunities") loadOpportunities();
    if (activeTab === "notices") {
      loadNotices();
      loadCampusPosts();
    }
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

  // Handle Delete / Remove Student Record
  const handleDeleteStudent = async (studentId) => {
    if (!window.confirm("Are you sure you want to permanently remove this student record? This cannot be undone.")) return;
    try {
      await collegeAPI.deleteStudent(collegeCode, studentId);
      setNotification("Student record successfully removed.");
      loadStudents();
      fetchDashboardData();
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      setError(err.message || "Failed to remove student");
    }
  };

  // Handle Delete / Remove Alumni Record
  const handleDeleteAlumni = async (alumniId) => {
    if (!window.confirm("Are you sure you want to permanently remove this alumni record? This cannot be undone.")) return;
    try {
      await collegeAPI.deleteAlumni(collegeCode, alumniId);
      setNotification("Alumni record successfully removed.");
      loadAlumni();
      fetchDashboardData();
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      setError(err.message || "Failed to remove alumni");
    }
  };

  // Handle Save Email SMTP Settings
  const handleSaveEmailSettings = async (e) => {
    e.preventDefault();
    setSavingEmail(true);
    setTestEmailMsg(null);
    try {
      await collegeAPI.updateEmailSettings(collegeCode, {
        smtpUser: emailForm.smtpUser,
        smtpPass: emailForm.smtpPass,
        senderName: emailForm.senderName,
      });
      setNotification("Official Campus Email settings saved successfully!");
      fetchDashboardData();
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      setError(err.message || "Failed to save email settings");
    } finally {
      setSavingEmail(false);
    }
  };

  // Handle Send Test Email
  const handleSendTestEmail = async () => {
    if (!emailForm.smtpUser || !emailForm.smtpPass) {
      setError("Please provide both Sender Gmail address and 16-character App Password before testing.");
      return;
    }
    setTestingEmail(true);
    setTestEmailMsg(null);
    setError("");
    try {
      const res = await collegeAPI.sendTestEmail(collegeCode, {
        smtpUser: emailForm.smtpUser,
        smtpPass: emailForm.smtpPass,
        senderName: emailForm.senderName,
        testEmail: emailForm.testEmail,
      });
      setTestEmailMsg({ type: "success", text: res.message });
    } catch (err) {
      setTestEmailMsg({
        type: "error",
        text: err.response?.data?.message || err.message || "Test email delivery failed",
      });
    } finally {
      setTestingEmail(false);
    }
  };

  // Handle Student Roster Upload
  const handleUploadRoster = async (e) => {
    e.preventDefault();
    if (rosterTab === "single") {
      if (!singleStudent.email || !singleStudent.email.includes("@")) {
        setError("Please enter a valid student email address.");
        return;
      }
    } else if (rosterTab === "file" && !rosterFile) {
      setError("Please select an Excel (.xlsx, .xls) or CSV spreadsheet file to upload.");
      return;
    } else if (rosterTab === "paste" && !rosterInput.trim()) {
      setError("Please enter or paste student email roster lines.");
      return;
    }

    setRosterUploading(true);
    setError("");
    try {
      let res;
      if (rosterTab === "single") {
        const singleRes = await collegeAPI.addSingleStudent(collegeCode, singleStudent);
        res = {
          addedCount: 1,
          totalRosterCount: singleRes.totalRosterCount,
          credentials: [singleRes.student],
        };
        setSingleStudent({ name: "", email: "", enrollmentNumber: "", department: "" });
      } else if (rosterTab === "file") {
        const formData = new FormData();
        formData.append("file", rosterFile);
        res = await collegeAPI.uploadRoster(collegeCode, formData);
      } else {
        res = await collegeAPI.uploadRoster(collegeCode, rosterInput);
      }
      setRosterResult(res);
      setNotification(`Successfully added ${res.addedCount} student account(s) with auto-credentials.`);
      loadStudents();
      fetchDashboardData();
    } catch (err) {
      setError(err.message || "Failed to process student addition");
    } finally {
      setRosterUploading(false);
    }
  };

  // Handle Alumni Roster Upload
  const handleUploadAlumniRoster = async (e) => {
    e.preventDefault();
    if (alumniRosterTab === "file" && !alumniRosterFile) {
      setError("Please select an Alumni Excel (.xlsx, .xls) or CSV spreadsheet file.");
      return;
    }
    if (alumniRosterTab === "paste" && !alumniRosterInput.trim()) {
      setError("Please enter or paste alumni roster lines.");
      return;
    }

    setAlumniRosterUploading(true);
    setError("");
    try {
      let res;
      if (alumniRosterTab === "file") {
        const formData = new FormData();
        formData.append("file", alumniRosterFile);
        res = await collegeAPI.uploadAlumniRoster(collegeCode, formData);
      } else {
        res = await collegeAPI.uploadAlumniRoster(collegeCode, alumniRosterInput);
      }
      setAlumniRosterResult(res);
      setNotification(`Successfully added ${res.addedCount} alumni accounts with credentials email.`);
      loadAlumni();
      fetchDashboardData();
    } catch (err) {
      setError(err.message || "Failed to process alumni roster upload");
    } finally {
      setAlumniRosterUploading(false);
    }
  };

  // Handle Graduate Batch Promotion
  const handleGraduateBatch = async (e) => {
    e.preventDefault();
    setGraduatingBatch(true);
    setError("");
    try {
      const res = await collegeAPI.graduateBatch(collegeCode, {
        targetYear: graduateYear,
        department: graduateDept,
      });
      setNotification(res.message);
      setShowGraduateModal(false);
      loadStudents();
      loadAlumni();
      fetchDashboardData();
      setTimeout(() => setNotification(""), 4000);
    } catch (err) {
      setError(err.message || "Failed to promote batch to alumni");
    } finally {
      setGraduatingBatch(false);
    }
  };

  // Handle Event Creation
  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setEventSubmitting(true);
    setError("");
    try {
      await collegeAPI.createEvent(collegeCode, eventForm);
      setNotification("Campus event published successfully! Visible to students and alumni.");
      setShowEventModal(false);
      setEventForm({
        title: "",
        description: "",
        date: "",
        time: "10:00 AM",
        venue: "",
        category: "Tech Fest",
        targetAudience: "all",
        isVirtual: false,
        virtualLink: "",
        organizer: "",
      });
      loadEvents();
      fetchDashboardData();
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      setError(err.message || "Failed to publish campus event");
    } finally {
      setEventSubmitting(false);
    }
  };

  // Handle Event Deletion
  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm("Are you sure you want to remove this campus event?")) return;
    try {
      await collegeAPI.deleteEvent(collegeCode, eventId);
      setNotification("Campus event removed.");
      loadEvents();
      fetchDashboardData();
      setTimeout(() => setNotification(""), 3000);
    } catch (err) {
      setError(err.message || "Failed to delete event");
    }
  };

  // Handle Opportunity Creation
  const handleCreateOpp = async (e) => {
    e.preventDefault();
    setOppSubmitting(true);
    setError("");
    try {
      await collegeAPI.createOpportunity(collegeCode, oppForm);
      setNotification("Internship / Job recruitment post published successfully!");
      setShowOppModal(false);
      setOppForm({
        title: "",
        company: "",
        type: "internship",
        workMode: "remote",
        location: "Remote",
        stipendOrSalary: "Stipend Provided",
        duration: "3-6 Months",
        posterImage: "",
        applyUrl: "",
        jdDocument: "",
        skillsRequired: "",
        eligibilityCriteria: "All graduating batches and eligible students",
        description: "",
        applicationDeadline: "",
      });
      loadOpportunities();
      fetchDashboardData();
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      setError(err.message || "Failed to post opportunity");
    } finally {
      setOppSubmitting(false);
    }
  };

  // Handle Opportunity Deletion
  const handleDeleteOpp = async (id) => {
    if (!window.confirm("Are you sure you want to remove this recruitment post?")) return;
    try {
      await collegeAPI.deleteOpportunity(collegeCode, id);
      setNotification("Recruitment post removed.");
      loadOpportunities();
      fetchDashboardData();
      setTimeout(() => setNotification(""), 3000);
    } catch (err) {
      setError(err.message || "Failed to delete recruitment post");
    }
  };

  const handleCopyCreds = () => {
    if (!rosterResult?.credentials) return;
    const text = rosterResult.credentials
      .map((c) => `Email: ${c.email} | Name: ${c.name} | Temp Password: ${c.tempPassword}`)
      .join("\n");
    navigator.clipboard.writeText(text);
    setCopiedCreds(true);
    setTimeout(() => setCopiedCreds(false), 2500);
  };

  const handleDownloadRosterCSV = () => {
    if (!rosterResult?.credentials) return;
    const rows = [
      ["Email", "Name", "Enrollment Number", "Department", "Temporary Password"],
      ...rosterResult.credentials.map((c) => [
        c.email,
        c.name,
        c.enrollmentNumber,
        c.department,
        c.tempPassword,
      ]),
    ];
    const csvContent =
      "data:text/csv;charset=utf-8," + rows.map((e) => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${collegeCode}_student_credentials.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyAlumniCreds = () => {
    if (!alumniRosterResult?.credentials) return;
    const text = alumniRosterResult.credentials
      .map((c) => `Email: ${c.email} | Name: ${c.name} | Batch: ${c.passingYear} | Temp Password: ${c.tempPassword}`)
      .join("\n");
    navigator.clipboard.writeText(text);
    setCopiedAlumniCreds(true);
    setTimeout(() => setCopiedAlumniCreds(false), 2500);
  };

  const handleDownloadAlumniCSV = () => {
    if (!alumniRosterResult?.credentials) return;
    const rows = [
      ["Email", "Name", "Passing Year", "Department", "Company", "Temporary Password"],
      ...alumniRosterResult.credentials.map((c) => [
        c.email,
        c.name,
        c.passingYear,
        c.department,
        c.currentCompany,
        c.tempPassword,
      ]),
    ];
    const csvContent =
      "data:text/csv;charset=utf-8," + rows.map((e) => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${collegeCode}_alumni_credentials.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-800">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold text-slate-600">Loading College Admin Portal...</span>
        </div>
      </div>
    );
  }

  const metrics = stats?.metrics || {
    verifiedStudents: 0,
    verifiedAlumni: 0,
    pendingStudents: 0,
    pendingAlumni: 0,
    totalEvents: events.length || 0,
    upcomingEvents: events.length || 0,
    totalOpportunities: opportunities.length || 0,
    activeOpportunities: opportunities.length || 0,
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row selection:bg-blue-600 selection:text-white font-sans">
      {/* ─────────────────────────────────────────────
          MOBILE TOP NAVBAR (Only visible on < md screens)
          ───────────────────────────────────────────── */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40 shadow-2xs">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div
            onClick={() => navigate(`/college/${collegeCode}`)}
            className="flex items-center gap-2 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center font-bold text-blue-600 overflow-hidden flex-shrink-0">
              {stats?.college?.logo ? (
                <img
                  src={getMediaUrl(stats.college.logo)}
                  alt={stats.college.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Building2 className="w-4 h-4 text-blue-600" />
              )}
            </div>
            <span className="font-serif font-bold text-sm text-slate-900 truncate max-w-[160px]">
              {stats?.college?.name || "Admin"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
            Admin Panel
          </span>
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-xs">
            {user?.name ? user.name[0].toUpperCase() : "A"}
          </div>
        </div>
      </div>

      {/* MOBILE DRAWER BACKDROP OVERLAY */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 md:hidden transition-opacity"
        />
      )}

      {/* ─────────────────────────────────────────────
          RESPONSIVE COLLEGE ADMIN SIDEBAR
          ───────────────────────────────────────────── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-blue-50/90 via-sky-50/50 to-blue-50/80 border-r border-blue-200/80 text-slate-700 flex flex-col justify-between p-4 transform transition-transform duration-300 ease-in-out md:static md:translate-x-0 md:w-64 md:h-screen md:sticky md:top-0 flex-shrink-0 backdrop-blur-md shadow-xs ${
          mobileMenuOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Header Brand */}
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-blue-100 md:border-none md:pb-0 md:mb-6">
            <div
              onClick={() => {
                navigate(`/college/${collegeCode}`);
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/80 border border-blue-200/90 cursor-pointer hover:border-blue-400 hover:shadow-xs transition w-full group backdrop-blur-xs"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center font-bold text-blue-600 overflow-hidden shadow-2xs group-hover:scale-105 transition flex-shrink-0">
                {stats?.college?.logo ? (
                  <img
                    src={getMediaUrl(stats.college.logo)}
                    alt={stats.college.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Building2 className="w-5 h-5 text-blue-600" />
                )}
              </div>
              <div className="min-w-0">
                <div className="font-serif font-bold text-sm text-slate-900 truncate">
                  {stats?.college?.name || "College Admin"}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-blue-100 text-blue-800 font-bold border border-blue-200">
                    Admin Panel
                  </span>
                </div>
              </div>
            </div>

            {/* Mobile Close Button */}
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="md:hidden p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <div className="space-y-1">
            <span className="px-3 text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-2 block">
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
              { id: "events", label: "Campus Events & Meets", icon: Calendar, badge: events.length || null },
              { id: "opportunities", label: "Internships & Jobs", icon: Briefcase, badge: opportunities.length || null },
              { id: "notices", label: "Academic Notices", icon: Bell, badge: notices.length || null },
              { id: "profile", label: "College Profile", icon: Building2 },
              { id: "settings", label: "College Settings", icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    isActive
                      ? "bg-blue-600 text-white font-bold shadow-md shadow-blue-600/20"
                      : "text-slate-700 hover:text-blue-700 hover:bg-blue-100/70"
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
                          ? "bg-white/20 text-white"
                          : "bg-blue-50 text-blue-700 border border-blue-200"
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
        <div className="border-t border-slate-200 pt-4 mt-4">
          <div className="flex items-center gap-3 px-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-xs flex-shrink-0">
              {user?.name ? user.name[0].toUpperCase() : "A"}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 truncate">
                {user?.name || "Administrator"}
              </div>
              <div className="text-[10px] text-slate-500 truncate">Authorized Admin</div>
            </div>
          </div>

          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-rose-600 hover:bg-rose-50 transition font-medium"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ─────────────────────────────────────────────
          MAIN CONTENT AREA (CLEAN WHITE & BLUE)
          ───────────────────────────────────────────── */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
        {/* Top Action Header */}
        <div className="flex flex-wrap items-center justify-between pb-6 mb-8 border-b border-slate-200 gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 capitalize">
              {activeTab === "overview" && "College Control Dashboard"}
              {activeTab === "students" && "Student Enrollment & Verification"}
              {activeTab === "alumni" && "Alumni Network & Approvals"}
              {activeTab === "profile" && "College Profile & Branding Configuration"}
              {activeTab === "events" && "Campus Events, Meets & Club Functions"}
              {activeTab === "opportunities" && "Internship & Placement Cell Postings"}
              {activeTab === "notices" && "Academic Notices & Circulars"}
              {activeTab === "settings" && "College Portal Settings"}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              <span className="font-semibold text-slate-800">{stats?.college?.name}</span> • <span className="font-medium text-blue-600">Admin Panel</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setRefreshing(true);
                fetchDashboardData();
                if (activeTab === "students") loadStudents();
                if (activeTab === "alumni") loadAlumni();
                if (activeTab === "events") loadEvents();
                if (activeTab === "opportunities") loadOpportunities();
                if (activeTab === "notices") loadNotices();
              }}
              className="p-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 transition shadow-2xs"
              title="Refresh Real Metrics"
            >
              <RefreshCw className={`w-4 h-4 text-slate-600 ${refreshing ? "animate-spin" : ""}`} />
            </button>

            <button
              onClick={() => navigate(`/college/${collegeCode}`)}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 border border-slate-200 transition flex items-center gap-2 shadow-2xs"
            >
              <span>View Public Portal</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
            </button>
          </div>
        </div>

        {/* System Notifications Banner */}
        {notification && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-3 shadow-xs">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span className="font-medium">{notification}</span>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-3 shadow-xs">
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB 1: OVERVIEW & REAL STATISTICS
            ═════════════════════════════════════════════ */}
        {activeTab === "overview" && (
          <div className="space-y-8">
            {/* College Campus Branding Hero Banner */}
            <div className="relative rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-xs">
              <div className="h-52 sm:h-64 md:h-72 w-full bg-slate-100 relative overflow-hidden">
                {stats?.college?.coverImage || profileForm?.coverImage ? (
                  <img
                    src={getMediaUrl(stats?.college?.coverImage || profileForm?.coverImage)}
                    alt={stats?.college?.name}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-800 flex items-center justify-center">
                    <School className="w-16 h-16 text-white/30" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
              </div>

              <div className="p-4 sm:p-6 relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-10 sm:-mt-16">
                <div className="flex items-end gap-3 sm:gap-4">
                  <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-2xl bg-white border-4 border-white shadow-md flex items-center justify-center overflow-hidden flex-shrink-0">
                    {stats?.college?.logo || profileForm?.logo ? (
                      <img
                        src={getMediaUrl(stats?.college?.logo || profileForm?.logo)}
                        alt={stats?.college?.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-blue-50 flex items-center justify-center font-bold text-blue-600 text-xl font-serif">
                        {collegeCode?.toUpperCase()}
                      </div>
                    )}
                  </div>

                  <div className="mb-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                      <h2 className="text-lg sm:text-2xl font-serif font-bold text-slate-900 leading-tight">
                        {stats?.college?.name || "College Portal"}
                      </h2>
                      <span className="px-2 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 font-mono font-bold text-[9px] sm:text-[10px]">
                        CODE: {collegeCode?.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                      <span className="truncate">{profileForm?.location || stats?.college?.location || "Verified Academic Campus"}</span>
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab("profile")}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-sm shadow-blue-600/20 w-fit"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Update Logo & Campus Photo</span>
                </button>
              </div>
            </div>

            {/* Top Stat Metric Cards (Database Driven) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {/* Verified Students */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-300 transition">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Verified Students
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                </div>
                <div className="font-serif text-3xl font-bold text-slate-900">
                  {metrics.verifiedStudents}
                </div>
                <span className="text-[11px] text-slate-500 mt-1 block">Active on platform</span>
              </div>

              {/* Verified Alumni */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-indigo-300 transition">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Verified Alumni
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                </div>
                <div className="font-serif text-3xl font-bold text-indigo-600">
                  {metrics.verifiedAlumni}
                </div>
                <span className="text-[11px] text-slate-500 mt-1 block">Graduated network</span>
              </div>

              {/* Pending Approvals (Action Required) */}
              <div
                onClick={() => setActiveTab("students")}
                className="bg-white p-5 rounded-2xl border border-amber-200 shadow-xs hover:border-amber-400 cursor-pointer transition bg-amber-50/20"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                    Pending Students
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
                    <Clock className="w-5 h-5" />
                  </div>
                </div>
                <div className="font-serif text-3xl font-bold text-slate-900">
                  {metrics.pendingStudents}
                </div>
                <span className="text-[11px] text-amber-700 font-semibold mt-1 flex items-center gap-1">
                  <span>Review requests</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>

              {/* Pending Alumni Verifications */}
              <div
                onClick={() => setActiveTab("alumni")}
                className="bg-white p-5 rounded-2xl border border-amber-200 shadow-xs hover:border-amber-400 cursor-pointer transition bg-amber-50/20"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
                    Pending Alumni
                  </span>
                  <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                </div>
                <div className="font-serif text-3xl font-bold text-slate-900">
                  {metrics.pendingAlumni}
                </div>
                <span className="text-[11px] text-amber-700 font-semibold mt-1 flex items-center gap-1">
                  <span>Review requests</span>
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Quick Actions & Recent Registrations */}
            <div className="grid md:grid-cols-3 gap-6">
              {/* Recent User Registrations */}
              <div className="md:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                  <h3 className="font-serif font-bold text-base text-slate-900">
                    Recent Campus Registrations
                  </h3>
                  <span className="text-xs text-slate-500">Live Database Records</span>
                </div>

                {stats?.recentRegistrations && stats.recentRegistrations.length > 0 ? (
                  <div className="divide-y divide-slate-100">
                    {stats.recentRegistrations.map((u) => (
                      <div key={u._id} className="py-3 flex items-center justify-between hover:bg-slate-50 px-2 rounded-xl transition">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-xs text-blue-700">
                            {u.name[0].toUpperCase()}
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-slate-900">{u.name}</div>
                            <div className="text-[11px] text-slate-500">
                              {u.email} · {u.department || "General"}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase ${
                              u.role === "alumni"
                                ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                                : "bg-blue-50 text-blue-700 border border-blue-200"
                            }`}
                          >
                            {u.role}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                              u.status === "approved"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-amber-50 text-amber-700 border border-amber-200"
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
                    <span className="font-mono text-blue-600 font-bold">{collegeCode}</span> with
                    students and alumni!
                  </div>
                )}
              </div>

              {/* Quick Actions Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
                <div>
                  <h3 className="font-serif font-bold text-base text-slate-900 mb-4 pb-3 border-b border-slate-100">
                    Administrator Quick Actions
                  </h3>
                  <div className="space-y-2.5">
                    <button
                      onClick={() => setActiveTab("students")}
                      className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-left text-xs font-semibold text-slate-800 transition flex items-center justify-between border border-slate-200/60"
                    >
                      <div className="flex items-center gap-2.5">
                        <GraduationCap className="w-4 h-4 text-blue-600" />
                        <span>Verify Students</span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>

                    <button
                      onClick={() => setActiveTab("alumni")}
                      className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-left text-xs font-semibold text-slate-800 transition flex items-center justify-between border border-slate-200/60"
                    >
                      <div className="flex items-center gap-2.5">
                        <Users className="w-4 h-4 text-indigo-600" />
                        <span>Verify Alumni Requests</span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>

                    <button
                      onClick={() => setActiveTab("profile")}
                      className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-left text-xs font-semibold text-slate-800 transition flex items-center justify-between border border-slate-200/60"
                    >
                      <div className="flex items-center gap-2.5">
                        <Building2 className="w-4 h-4 text-blue-600" />
                        <span>Configure Logo & Departments</span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>

                    <button
                      onClick={() => setActiveTab("events")}
                      className="w-full p-3 rounded-xl bg-slate-50 hover:bg-slate-100 text-left text-xs font-semibold text-slate-800 transition flex items-center justify-between border border-slate-200/60"
                    >
                      <div className="flex items-center gap-2.5">
                        <Calendar className="w-4 h-4 text-purple-600" />
                        <span>Publish Campus Event</span>
                      </div>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-[11px] text-slate-600 mt-4">
                  <span className="font-semibold text-slate-900 block mb-0.5">Share Public Portal:</span>
                  <a
                    href={`/college/${collegeCode}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:underline break-all font-mono font-bold"
                  >
                    http://localhost:5173/college/{collegeCode}
                  </a>
                </div>
              </div>
            </div>

            {/* Campus Broadcast & Quick Post (Post Without Strict Defined Fields) */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold border border-blue-200">
                    <Send className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-base text-slate-900">
                      Campus Broadcast & Quick Post
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Post an update or circular with an image attachment — no rigid required fields!
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase font-mono">
                  Instant Feed Post
                </span>
              </div>

              <form onSubmit={handleCreateSimplePost} className="space-y-3">
                <textarea
                  rows={3}
                  value={simplePostText}
                  onChange={(e) => setSimplePostText(e.target.value)}
                  placeholder="What would you like to announce to your campus students and alumni? Write message or instructions..."
                  className="w-full p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition resize-none text-slate-900"
                />

                {/* Attached Image Preview */}
                {simplePostImage && (
                  <div className="relative rounded-2xl overflow-hidden border border-slate-200 max-h-[450px] bg-slate-900/5 p-2 flex items-center justify-center">
                    <img
                      src={getMediaUrl(simplePostImage)}
                      alt="Attachment Preview"
                      className="w-full h-auto max-h-[450px] object-contain rounded-xl mx-auto block"
                    />
                    <button
                      type="button"
                      onClick={() => setSimplePostImage("")}
                      className="absolute top-3 right-3 p-1.5 bg-black/70 hover:bg-black rounded-full text-white shadow-md transition"
                      title="Remove Image"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer text-xs font-semibold text-slate-700 hover:text-blue-600 flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition shadow-2xs">
                      <ImageIcon className="w-4 h-4 text-blue-600" />
                      <span>{simplePostUploading ? "Uploading..." : "Attach Image / Flyer"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={simplePostUploading}
                        onChange={handleSimplePostImageUpload}
                        className="hidden"
                      />
                    </label>

                    <select
                      value={simplePostCategory}
                      onChange={(e) => setSimplePostCategory(e.target.value)}
                      className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 font-medium text-slate-700 outline-none focus:border-blue-600"
                    >
                      <option value="Announcement">Announcement</option>
                      <option value="Campus News">Campus News</option>
                      <option value="Placement Alert">Placement Alert</option>
                      <option value="General">General</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    disabled={simplePostSubmitting || (!simplePostText.trim() && !simplePostImage)}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs transition shadow-sm shadow-blue-600/20 flex items-center gap-2 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{simplePostSubmitting ? "Publishing..." : "Post to Campus Feed"}</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Live Vertical Campus Posts Stream (One by One with Full Image) */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-blue-600" />
                  <span>Published Campus Posts & Announcements</span>
                </h3>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400 font-mono">
                    {campusPosts.length} Total Posts
                  </span>
                  <button
                    type="button"
                    onClick={() => handleOpenSimplePost("overview")}
                    className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Post (Image + Text)</span>
                  </button>
                </div>
              </div>

              {campusPostsLoading ? (
                <div className="py-8 text-center text-xs text-slate-400">Loading campus posts...</div>
              ) : campusPosts.length > 0 ? (
                <div className="space-y-4 max-w-3xl mx-auto w-full flex flex-col">
                  {campusPosts.map((post) => (
                    <div
                      key={post._id}
                      className="bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col justify-between group"
                    >
                      {/* Image Preview with Click-to-Zoom Lightbox */}
                      {post.image && (
                        <div
                          onClick={() => setSelectedFullImage(getMediaUrl(post.image))}
                          className="w-full max-h-[360px] overflow-hidden bg-slate-900/5 border-b border-slate-100 flex items-center justify-center p-2 relative group/img cursor-zoom-in"
                          title="Click to view full image"
                        >
                          <img
                            src={getMediaUrl(post.image)}
                            alt="Post Visual"
                            className="w-full h-auto max-h-[350px] object-contain block mx-auto rounded-xl transition-transform group-hover/img:scale-[1.02]"
                            loading="lazy"
                          />
                          <div className="absolute bottom-2.5 right-2.5 px-2 py-1 rounded-lg bg-black/70 text-white text-[10px] font-semibold flex items-center gap-1 backdrop-blur-xs opacity-0 group-hover/img:opacity-100 transition-opacity">
                            <Eye className="w-3 h-3" />
                            <span>View Full Image</span>
                          </div>
                        </div>
                      )}

                      <div className="p-5">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                              <Building2 className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs sm:text-sm text-slate-900">
                                  {post.authorName || "College Administration"}
                                </span>
                                <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase font-mono">
                                  {post.authorRole === "college_admin" ? "Official College" : post.authorRole}
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-400">
                                {new Date(post.createdAt).toLocaleDateString("en-IN", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })} • {post.category || "General"}
                              </span>
                            </div>
                          </div>

                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
                            {post.category || "Announcement"}
                          </span>
                        </div>

                        {post.content && (
                          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line font-sans">
                            {post.content}
                          </p>
                        )}
                      </div>

                      <div className="bg-slate-50 px-5 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                        <span className="font-mono text-slate-400 text-[11px]">ID: {post._id.slice(-6)}</span>
                        <button
                          onClick={() => handleDeleteSimplePost(post._id)}
                          className="text-rose-600 hover:text-white hover:bg-rose-600 p-1.5 rounded-lg transition-all border border-rose-200 hover:border-rose-600 shadow-2xs cursor-pointer"
                          title="Delete Post"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-slate-400">
                  No campus posts published yet. Use the composer above to publish your first post!
                </div>
              )}
            </div>
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB 2: STUDENT MANAGEMENT & GRADUATION
            ═════════════════════════════════════════════ */}
        {activeTab === "students" && (
          <div className="space-y-6">
            {/* Filters Bar & Actions */}
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap gap-3 items-center justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search by name, email, roll no..."
                    value={studentFilter.search}
                    onChange={(e) => setStudentFilter({ ...studentFilter, search: e.target.value })}
                    className="pl-9 pr-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white w-72 transition"
                  />
                </div>

                <select
                  value={studentFilter.status}
                  onChange={(e) => setStudentFilter({ ...studentFilter, status: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-blue-600 focus:bg-white"
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending Approval</option>
                  <option value="approved">Verified / Approved</option>
                  <option value="rejected">Rejected</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {/* Promote to Alumni Button */}
                <button
                  type="button"
                  onClick={() => setShowGraduateModal(true)}
                  className="px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs transition flex items-center gap-1.5 shadow-2xs"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Graduate Batch to Alumni</span>
                </button>

                {/* Upload Roster Button */}
                <button
                  type="button"
                  onClick={() => {
                    setRosterResult(null);
                    setRosterInput("");
                    setRosterFile(null);
                    setShowRosterModal(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition flex items-center gap-1.5 shadow-sm shadow-blue-600/20"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Student Spreadsheet</span>
                </button>
              </div>
            </div>

            {/* Students Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-5 py-3.5 font-bold">Student Name</th>
                    <th className="px-5 py-3.5 font-bold">Enrollment / Dept</th>
                    <th className="px-5 py-3.5 font-bold">Admission Year</th>
                    <th className="px-5 py-3.5 font-bold">Status</th>
                    <th className="px-5 py-3.5 font-bold text-right">Verification Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {students.length > 0 ? (
                    students.map((st) => (
                      <tr key={st._id} className="hover:bg-slate-50/80 transition">
                        <td className="px-5 py-4">
                          <div className="font-semibold text-slate-900">{st.name}</div>
                          <div className="text-[11px] text-slate-500">{st.email}</div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-mono text-blue-600 font-bold">
                            {st.enrollmentNumber || "Not Provided"}
                          </div>
                          <div className="text-[11px] text-slate-500">{st.department || st.branch || "—"}</div>
                        </td>
                        <td className="px-5 py-4 font-medium text-slate-600">
                          {st.admissionYear || "—"}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              st.status === "approved"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : st.status === "pending"
                                ? "bg-amber-50 text-amber-700 border border-amber-200"
                                : "bg-rose-50 text-rose-700 border border-rose-200"
                            }`}
                          >
                            {st.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              disabled={st.status === "approved"}
                              onClick={() => handleStudentStatus(st._id, "approved")}
                              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition flex items-center gap-1 ${
                                st.status === "approved"
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-300 cursor-default"
                                  : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer"
                              }`}
                            >
                              {st.status === "approved" ? "✓ Approved" : "Approve"}
                            </button>
                            <button
                              disabled={st.status === "rejected"}
                              onClick={() => handleStudentStatus(st._id, "rejected")}
                              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition flex items-center gap-1 ${
                                st.status === "rejected"
                                  ? "bg-rose-50 text-rose-700 border border-rose-300 cursor-default"
                                  : "bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                              }`}
                            >
                              {st.status === "rejected" ? "✕ Rejected" : "Reject"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteStudent(st._id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition ml-1"
                              title="Delete / Remove Student Record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-slate-500 text-xs">
                        No student records match the selected filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB 3: ALUMNI MANAGEMENT & SHEET UPLOAD
            ═════════════════════════════════════════════ */}
        {activeTab === "alumni" && (
          <div className="space-y-6">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap gap-3 items-center justify-between">
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search alumni by name, company, or dept..."
                    value={alumniFilter.search}
                    onChange={(e) => setAlumniFilter({ ...alumniFilter, search: e.target.value })}
                    className="pl-9 pr-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white w-72 transition"
                  />
                </div>

                <select
                  value={alumniFilter.status}
                  onChange={(e) => setAlumniFilter({ ...alumniFilter, status: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-blue-600 focus:bg-white"
                >
                  <option value="">All Statuses</option>
                  <option value="pending">Pending Verification</option>
                  <option value="approved">Verified Alumni</option>
                  <option value="rejected">Rejected</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-slate-500 font-medium">
                  {alumni.length} alumni records
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setAlumniRosterResult(null);
                    setAlumniRosterInput("");
                    setAlumniRosterFile(null);
                    setShowAlumniRosterModal(true);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition flex items-center gap-1.5 shadow-sm shadow-blue-600/20"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Alumni Spreadsheet</span>
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="px-5 py-3.5 font-bold">Alumni Member</th>
                    <th className="px-5 py-3.5 font-bold">Passing Batch / Dept</th>
                    <th className="px-5 py-3.5 font-bold">Current Career</th>
                    <th className="px-5 py-3.5 font-bold">Status</th>
                    <th className="px-5 py-3.5 font-bold text-right">Verification Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {alumni.length > 0 ? (
                    alumni.map((al) => (
                      <tr key={al._id} className="hover:bg-slate-50/80 transition">
                        <td className="px-5 py-4">
                          <div className="font-semibold text-slate-900">{al.name}</div>
                          <div className="text-[11px] text-slate-500">{al.email}</div>
                          {(al.mobileNumber || al.phone) && (
                            <div className="text-[11px] text-blue-600 font-medium mt-0.5 flex items-center gap-1">
                              <span>📞</span>
                              <a href={`tel:${al.mobileNumber || al.phone}`} className="hover:underline">{al.mobileNumber || al.phone}</a>
                            </div>
                          )}
                          {al.linkedinUrl && (
                            <div className="mt-0.5">
                              <a
                                href={al.linkedinUrl.startsWith("http") ? al.linkedinUrl : `https://${al.linkedinUrl}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[11px] text-sky-600 hover:text-sky-800 underline inline-flex items-center gap-0.5"
                              >
                                <span>in</span> Profile ↗
                              </a>
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <span className="font-mono text-blue-600 font-bold">
                            Batch of {al.passingYear || "—"}
                          </span>
                          <div className="text-[11px] text-slate-500">{al.department || "—"}</div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-semibold text-slate-900">
                            {al.designation || "Professional"}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {al.currentCompany || "Organization"}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                              al.status === "approved"
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : al.status === "pending"
                                ? "bg-amber-50 text-amber-700 border border-amber-200"
                                : "bg-rose-50 text-rose-700 border border-rose-200"
                            }`}
                          >
                            {al.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              disabled={al.status === "approved"}
                              onClick={() => handleAlumniStatus(al._id, "approved")}
                              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition flex items-center gap-1 ${
                                al.status === "approved"
                                  ? "bg-emerald-50 text-emerald-700 border border-emerald-300 cursor-default"
                                  : "bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer"
                              }`}
                            >
                              {al.status === "approved" ? "✓ Approved" : "Approve"}
                            </button>
                            <button
                              disabled={al.status === "rejected"}
                              onClick={() => handleAlumniStatus(al._id, "rejected")}
                              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition flex items-center gap-1 ${
                                al.status === "rejected"
                                  ? "bg-rose-50 text-rose-700 border border-rose-300 cursor-default"
                                  : "bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                              }`}
                            >
                              {al.status === "rejected" ? "✕ Rejected" : "Reject"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteAlumni(al._id)}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition ml-1"
                              title="Delete / Remove Alumni Record"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-5 py-10 text-center text-slate-500 text-xs">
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
            TAB 4: CAMPUS EVENTS & MEETS
            ═════════════════════════════════════════════ */}
        {activeTab === "events" && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-serif font-bold text-lg text-slate-900">
                  Campus Events, Meets & Functions
                </h3>
                <p className="text-xs text-slate-500">
                  Publish college fests, alumni reunions, placement drives, webinars, and club activities visible to students & alumni
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleOpenSimplePost("events")}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center gap-2 shadow-sm shadow-emerald-600/20 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Quick Post (Image + Text)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowEventModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition flex items-center gap-2 shadow-sm shadow-blue-600/20 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Post Event with Details</span>
                </button>
              </div>
            </div>

            {/* Events Stream (Arranged Vertically One-by-One with Full Image Preview & Zoom Modal) */}
            {eventsLoading ? (
              <div className="py-12 text-center text-slate-500 text-xs">Loading campus events...</div>
            ) : events.length > 0 ? (
              <div className="space-y-6 max-w-3xl mx-auto w-full flex flex-col">
                {events.map((ev) => (
                  <div
                    key={ev._id}
                    className="bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col justify-between group"
                  >
                    {ev.coverImage && (
                      <div
                        onClick={() => setSelectedFullImage(getMediaUrl(ev.coverImage))}
                        className="w-full max-h-[360px] overflow-hidden bg-slate-900/5 border-b border-slate-100 flex items-center justify-center p-2 relative group/img cursor-zoom-in"
                        title="Click to view full image"
                      >
                        <img
                          src={getMediaUrl(ev.coverImage)}
                          alt={ev.title}
                          className="w-full h-auto max-h-[350px] object-contain block mx-auto rounded-xl transition-transform group-hover/img:scale-[1.02]"
                          loading="lazy"
                        />
                        <div className="absolute bottom-2.5 right-2.5 px-2 py-1 rounded-lg bg-black/70 text-white text-[10px] font-semibold flex items-center gap-1 backdrop-blur-xs opacity-0 group-hover/img:opacity-100 transition-opacity">
                          <Eye className="w-3 h-3" />
                          <span>View Full Image</span>
                        </div>
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase tracking-wider shadow-2xs">
                          {ev.category}
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          Audience: <strong className="capitalize text-slate-800">{ev.targetAudience}</strong>
                        </span>
                      </div>

                      <h4 className="font-serif font-bold text-lg sm:text-xl text-slate-900 mb-2 leading-snug">
                        {ev.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-600 mb-4 leading-relaxed whitespace-pre-line font-sans">
                        {ev.description}
                      </p>

                      <div className="space-y-2 text-xs sm:text-sm text-slate-500 border-t border-slate-100 pt-4">
                        <div className="flex items-center gap-2.5">
                          <Calendar className="w-4 h-4 text-blue-600 flex-shrink-0" />
                          <span className="font-medium text-slate-700">
                            {new Date(ev.date).toLocaleDateString("en-IN", {
                              weekday: "short",
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}{" "}
                            • {ev.time}
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          {ev.isVirtual ? (
                            <>
                              <Video className="w-4 h-4 text-sky-600 flex-shrink-0" />
                              <span className="text-sky-700 font-medium truncate">Online Event ({ev.venue})</span>
                            </>
                          ) : (
                            <>
                              <MapPin className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                              <span className="truncate font-medium text-slate-700">{ev.venue}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex items-center justify-between">
                      <span className="text-xs text-slate-500 font-medium">
                        By <strong className="text-slate-700">{ev.organizer || "College Office"}</strong>
                      </span>
                      <button
                        onClick={() => handleDeleteEvent(ev._id)}
                        className="text-rose-600 hover:text-white hover:bg-rose-600 p-2 rounded-xl transition-all border border-rose-200 hover:border-rose-600 shadow-2xs cursor-pointer"
                        title="Delete Event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
                <Calendar className="w-12 h-12 text-blue-600 mx-auto mb-3" />
                <h3 className="font-serif font-bold text-lg text-slate-900 mb-1">
                  No Campus Events Published Yet
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
                  Create campus fests, reunions, hackathons, or placement talks so your students and alumni can participate and stay connected.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenSimplePost("events")}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition inline-flex items-center gap-1.5 shadow-sm shadow-emerald-600/20 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Quick Post (Image + Text)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEventModal(true)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition inline-flex items-center gap-1.5 shadow-sm shadow-blue-600/20 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Post Event with Details</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB 5: INTERNSHIPS & JOBS (PLACEMENT & ALUMNI)
            ═════════════════════════════════════════════ */}
        {activeTab === "opportunities" && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-serif font-bold text-lg text-slate-900">
                  Placement Cell & Alumni Recruitment Portal
                </h3>
                <p className="text-xs text-slate-500">
                  Post internships, campus hiring drives, and professional job openings for your students and fresh graduates
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleOpenSimplePost("opportunities")}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center gap-2 shadow-sm shadow-emerald-600/20 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Quick Post (Image + Text)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowOppModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition flex items-center gap-2 shadow-sm shadow-blue-600/20 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Post Internship / Job Details</span>
                </button>
              </div>
            </div>

            {/* Opportunities Stream (Arranged Vertically One-by-One with Full Image Preview & Zoom Modal) */}
            {oppsLoading ? (
              <div className="py-12 text-center text-slate-500 text-xs">Loading opportunities...</div>
            ) : opportunities.length > 0 ? (
              <div className="space-y-6 max-w-3xl mx-auto w-full flex flex-col">
                {opportunities.map((opp) => (
                  <div
                    key={opp._id}
                    className="bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col justify-between group"
                  >
                    {opp.posterImage && (
                      <div
                        onClick={() => setSelectedFullImage(getMediaUrl(opp.posterImage))}
                        className="w-full max-h-[360px] overflow-hidden bg-slate-900/5 border-b border-slate-100 flex items-center justify-center p-2 relative group/img cursor-zoom-in"
                        title="Click to view full image"
                      >
                        <img
                          src={getMediaUrl(opp.posterImage)}
                          alt={opp.title}
                          className="w-full h-auto max-h-[350px] object-contain block mx-auto rounded-xl transition-transform group-hover/img:scale-[1.02]"
                          loading="lazy"
                        />
                        <div className="absolute bottom-2.5 right-2.5 px-2 py-1 rounded-lg bg-black/70 text-white text-[10px] font-semibold flex items-center gap-1 backdrop-blur-xs opacity-0 group-hover/img:opacity-100 transition-opacity">
                          <Eye className="w-3 h-3" />
                          <span>View Full Image</span>
                        </div>
                      </div>
                    )}
                    <div className="p-6">
                      <div className="flex flex-wrap items-center justify-between gap-1.5 mb-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase tracking-wider shadow-2xs">
                            {opp.type}
                          </span>
                          {opp.targetAudience === "alumni_seniors" ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                              👔 For Alumni
                            </span>
                          ) : opp.targetAudience === "students" ? (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                              🎓 For Students
                            </span>
                          ) : (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-700 border border-teal-200">
                              🌐 Open to All
                            </span>
                          )}
                          {opp.experienceRequired && (
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                              {opp.experienceRequired}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-slate-500 capitalize">
                          {opp.workMode}
                        </span>
                      </div>

                      <h4 className="font-serif font-bold text-lg sm:text-xl text-slate-900 mb-1 leading-snug">
                        {opp.title}
                      </h4>
                      <p className="text-sm font-bold text-indigo-600 mb-3">
                        {opp.company}
                      </p>

                      <p className="text-xs sm:text-sm text-slate-600 mb-4 leading-relaxed whitespace-pre-line font-sans">
                        {opp.description}
                      </p>

                      <div className="space-y-2 text-xs sm:text-sm text-slate-500 border-t border-slate-100 pt-4">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-slate-500">Compensation:</span>
                          <strong className="text-emerald-700 font-bold">{opp.stipendOrSalary}</strong>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-slate-500">Location:</span>
                          <span className="text-slate-700 font-semibold">{opp.location}</span>
                        </div>
                      </div>

                      {opp.skillsRequired && opp.skillsRequired.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3 pt-2">
                          {opp.skillsRequired.slice(0, 5).map((s, i) => (
                            <span key={i} className="text-[11px] px-2.5 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 font-medium">
                              {s}
                            </span>
                          ))}
                        </div>
                      )}

                      {(opp.applyUrl || opp.jdDocument) && (
                        <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-slate-100">
                          {opp.applyUrl && (
                            <a
                              href={opp.applyUrl.startsWith("http") ? opp.applyUrl : `https://${opp.applyUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold text-xs transition"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span>Apply / Registration Link</span>
                            </a>
                          )}
                          {opp.jdDocument && (
                            <a
                              href={getMediaUrl(opp.jdDocument)}
                              target="_blank"
                              rel="noopener noreferrer"
                              download
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold text-xs transition"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>View JD Document</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex items-center justify-between">
                      <span className="text-xs text-slate-500 font-medium">
                        Posted by: <strong className="capitalize text-slate-700">{opp.postedByRole === "college_admin" ? "Placement Cell" : "Alumni"}</strong>
                      </span>
                      <button
                        onClick={() => handleDeleteOpp(opp._id)}
                        className="text-rose-600 hover:text-white hover:bg-rose-600 p-2 rounded-xl transition-all border border-rose-200 hover:border-rose-600 shadow-2xs cursor-pointer"
                        title="Delete Post"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
                <Briefcase className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
                <h3 className="font-serif font-bold text-lg text-slate-900 mb-1">
                  No Recruitment Posts Published Yet
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
                  Post internships, campus placement openings, or alumni referral drives to help your students secure industry positions.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenSimplePost("opportunities")}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition inline-flex items-center gap-1.5 shadow-sm shadow-emerald-600/20 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Quick Post (Image + Text)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowOppModal(true)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition inline-flex items-center gap-1.5 shadow-sm shadow-blue-600/20 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Post Internship / Job Details</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB: ACADEMIC NOTICES & DATESHEETS (14-DAY EXPIRY)
            ═════════════════════════════════════════════ */}
        {activeTab === "notices" && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="font-serif font-bold text-lg text-slate-900">
                  Academic Notices & Official Circulars
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Publish academic notifications, examination schedules, and circulars for students.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleOpenSimplePost("notices")}
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition flex items-center gap-2 shadow-sm shadow-emerald-600/20 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Quick Post (Image + Text)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowNoticeModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition flex items-center gap-2 shadow-sm shadow-blue-600/20 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Publish Academic Notice</span>
                </button>
              </div>
            </div>

            {/* Notices & Posts Stream (Arranged Vertically One-by-One with Full Image Preview & Zoom Modal) */}
            {noticesLoading ? (
              <div className="py-12 text-center text-slate-500 text-xs">Loading campus notices...</div>
            ) : notices.length > 0 ? (
              <div className="space-y-6 max-w-3xl mx-auto w-full flex flex-col">
                {notices.map((n) => (
                    <div
                      key={n._id}
                      className="bg-white rounded-2xl border border-slate-200/90 hover:border-slate-300 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col justify-between group"
                    >
                      {/* Full Image Display for Notice Circulars / Flyers */}
                      {n.documentUrl && /\.(png|jpe?g|webp|gif)$/i.test(n.documentUrl) ? (
                        <div
                          onClick={() => setSelectedFullImage(getMediaUrl(n.documentUrl))}
                          className="w-full max-h-[360px] overflow-hidden bg-slate-900/5 border-b border-slate-100 flex items-center justify-center p-2 relative group/img cursor-zoom-in"
                          title="Click to view full image"
                        >
                          <img
                            src={getMediaUrl(n.documentUrl)}
                            alt={n.title}
                            className="w-full h-auto max-h-[350px] object-contain block mx-auto rounded-xl transition-transform group-hover/img:scale-[1.02]"
                            loading="lazy"
                          />
                          <div className="absolute bottom-2.5 right-2.5 px-2 py-1 rounded-lg bg-black/70 text-white text-[10px] font-semibold flex items-center gap-1 backdrop-blur-xs opacity-0 group-hover/img:opacity-100 transition-opacity">
                            <Eye className="w-3 h-3" />
                            <span>View Full Image</span>
                          </div>
                        </div>
                      ) : null}

                      <div className="p-6">
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase tracking-wider shadow-2xs">
                            {n.noticeType || "Notice"}
                          </span>
                          <span className="text-xs font-semibold text-slate-500">
                            {new Date(n.createdAt).toLocaleDateString("en-IN", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </div>

                        <h4 className="font-serif font-bold text-lg sm:text-xl text-slate-900 mb-1 leading-snug">
                          {n.title}
                        </h4>
                        <p className="text-xs font-semibold text-emerald-600 mb-2">
                          {n.department || "All Departments"}
                        </p>

                        {n.content && (
                          <p className="text-xs sm:text-sm text-slate-600 mb-4 leading-relaxed whitespace-pre-line font-sans">
                            {n.content}
                          </p>
                        )}

                        <div className="space-y-1.5 text-xs text-slate-500 border-t border-slate-100 pt-3">
                          <div className="flex items-center justify-between">
                            <span>Posted on:</span>
                            <span className="text-slate-700 font-medium">
                              {new Date(n.createdAt).toLocaleDateString("en-IN", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span>Auto-Expires:</span>
                            <span className="text-amber-800 font-medium">
                              {new Date(n.expiresAt).toLocaleDateString("en-IN", {
                                month: "short",
                                day: "numeric",
                              })}
                            </span>
                          </div>
                        </div>

                        {n.documentUrl && !/\.(png|jpe?g|webp|gif)$/i.test(n.documentUrl) && (
                          <div className="mt-4 pt-3 border-t border-slate-100">
                            <a
                              href={getMediaUrl(n.documentUrl)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold text-xs transition"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>View Datesheet / Document (PDF / File) ↗</span>
                            </a>
                          </div>
                        )}
                      </div>

                      <div className="bg-slate-50 px-6 py-3.5 border-t border-slate-200 flex items-center justify-between">
                        <span className="text-xs text-slate-500 font-mono">
                          ID: {n._id.slice(-6)}
                        </span>
                        <button
                          onClick={() => handleDeleteNotice(n._id)}
                          className="text-rose-600 hover:text-white hover:bg-rose-600 p-2 rounded-xl transition-all border border-rose-200 hover:border-rose-600 shadow-2xs cursor-pointer"
                          title="Delete Notice"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
                <Bell className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
                <h3 className="font-serif font-bold text-lg text-slate-900 mb-1">
                  No Active Academic Notices
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
                  Publish semester datesheets, exam timetables, or academic circulars. Notices auto-expire after 14 days.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleOpenSimplePost("notices")}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition inline-flex items-center gap-1.5 shadow-sm shadow-emerald-600/20 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Quick Post (Image + Text)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowNoticeModal(true)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition inline-flex items-center gap-1.5 shadow-sm shadow-blue-600/20 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Publish Academic Notice</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB 6: COLLEGE PROFILE & BRANDING
            ═════════════════════════════════════════════ */}
        {activeTab === "profile" && profileForm && (
          <form onSubmit={handleProfileSave} className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6 text-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-serif font-bold text-lg text-slate-900">College Branding, Logo & Cover Photo</h3>
                <p className="text-xs text-slate-500">Configure your college logo, campus photo, public portal details, and departments</p>
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-sm shadow-blue-600/20"
              >
                {savingProfile ? "Saving..." : "Save Changes"}
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-5">
              {/* College Logo & Cover Banner Uploaders */}
              <div className="sm:col-span-2 grid sm:grid-cols-2 gap-5 border-b border-slate-100 pb-6">
                {/* College Logo */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-2">
                    College Official Logo / Crest
                  </label>
                  {profileForm.logo ? (
                    <div className="relative w-28 h-28 rounded-2xl overflow-hidden border border-blue-200 bg-slate-50 p-1 mb-3 shadow-xs">
                      <img
                        src={getMediaUrl(profileForm.logo)}
                        alt="College Logo"
                        className="w-full h-full object-cover rounded-xl"
                      />
                      <button
                        type="button"
                        onClick={() => setProfileForm({ ...profileForm, logo: "" })}
                        className="absolute top-2 right-2 p-1 rounded-lg bg-black/70 text-white hover:bg-black text-xs"
                        title="Remove Logo"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : null}

                  <label className="cursor-pointer border-2 border-dashed border-slate-300 hover:border-blue-600 p-4 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold text-slate-700 hover:bg-blue-50/50 transition">
                    <Upload className="w-4 h-4 text-blue-600" />
                    <span>{uploadingLogo ? "Uploading Logo..." : "Upload College Logo"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Campus Cover Photo */}
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-2">
                    Campus Cover Photo / Building Banner
                  </label>
                  {profileForm.coverImage ? (
                    <div className="relative w-full h-44 sm:h-56 rounded-2xl overflow-hidden border border-blue-200 bg-slate-100 mb-3 shadow-xs">
                      <img
                        src={getMediaUrl(profileForm.coverImage)}
                        alt="Campus Cover"
                        className="w-full h-full object-cover object-center"
                      />
                      <button
                        type="button"
                        onClick={() => setProfileForm({ ...profileForm, coverImage: "" })}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-white hover:bg-black text-xs transition"
                        title="Remove Banner"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : null}

                  <label className="cursor-pointer border-2 border-dashed border-slate-300 hover:border-blue-600 p-4 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold text-slate-700 hover:bg-blue-50/50 transition">
                    <Upload className="w-4 h-4 text-blue-600" />
                    <span>{uploadingCover ? "Uploading Cover..." : "Upload Campus Photo"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 block mb-1">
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
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none text-xs transition"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  College Description
                </label>
                <textarea
                  rows={3}
                  value={profileForm.description}
                  onChange={(e) => setProfileForm({ ...profileForm, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none text-xs transition"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Official Website
                </label>
                <input
                  type="url"
                  value={profileForm.website}
                  onChange={(e) => setProfileForm({ ...profileForm, website: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none text-xs transition"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={profileForm.location}
                  onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none text-xs transition"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-700 block mb-1">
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
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none text-xs transition"
                />
                <span className="text-[11px] text-slate-500 mt-1 block">
                  Students and alumni choose their department from this list during registration.
                </span>
              </div>
            </div>
          </form>
        )}

        {/* ═════════════════════════════════════════════
            TAB 7: SETTINGS
            ═════════════════════════════════════════════ */}
        {activeTab === "settings" && (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6 text-slate-800">
            <h3 className="font-serif font-bold text-lg text-slate-900 border-b border-slate-100 pb-3">
              Institutional Security & Access Settings
            </h3>
            <div className="space-y-4 max-w-xl text-xs text-slate-700">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">Require Admin Approval for Alumni</span>
                  <span className="text-[11px] text-slate-500">Alumni registering via code must be verified by admin.</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px]">ACTIVE</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">Automatic Roster Account Provisioning</span>
                  <span className="text-[11px] text-slate-500">Auto-generate temporary passwords and approve students on spreadsheet upload.</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px]">ACTIVE</span>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-900 block">Auto-Graduation to Alumni</span>
                  <span className="text-[11px] text-slate-500">Automatically transitions passed-out students to Alumni role upon course completion.</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 font-bold text-[10px]">ENABLED</span>
              </div>
            </div>

            {/* Official Campus Email Gateway (SMTP) */}
            <div className="border-t border-slate-100 pt-6 mt-6">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold border border-blue-200">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-serif font-bold text-base text-slate-900">
                        Official Campus Email Service (Gmail / GSuite SMTP)
                      </h4>
                      <button
                        type="button"
                        onClick={() => setShowAppPassHelp(!showAppPassHelp)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-full border border-blue-200 transition cursor-pointer"
                        title="Click to see step-by-step setup guide"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>How to Connect ?</span>
                      </button>
                    </div>
                    <p className="text-xs text-slate-500">
                      Send automated login credentials and status updates directly to student & alumni Gmail inboxes.
                    </p>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded-full font-bold text-[10px] tracking-wide uppercase border ${
                    emailForm.smtpUser && emailForm.smtpPass
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-amber-50 text-amber-700 border-amber-200"
                  }`}
                >
                  {emailForm.smtpUser && emailForm.smtpPass ? "● Email Connected" : "○ Not Connected (Console Mode)"}
                </span>
              </div>

              {/* Step-by-Step Guide Accordion */}
              {showAppPassHelp && (
                <div className="mb-6 p-5 rounded-2xl bg-blue-50/70 border border-blue-200 text-xs text-slate-700 space-y-3">
                  <div className="flex items-center justify-between font-bold text-blue-900 text-sm">
                    <span className="flex items-center gap-1.5">
                      <Key className="w-4 h-4 text-blue-600" />
                      How to get your 16-character Google App Password (2 Minutes):
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowAppPassHelp(false)}
                      className="text-slate-400 hover:text-slate-700 text-xs font-bold"
                    >
                      Close ✕
                    </button>
                  </div>
                  <ol className="list-decimal list-inside space-y-1.5 leading-relaxed text-slate-600 pl-1">
                    <li>
                      Apne Google Account ke security page par jayein:{" "}
                      <a
                        href="https://myaccount.google.com/security"
                        target="_blank"
                        rel="noreferrer"
                        className="font-bold text-blue-600 underline hover:text-blue-800"
                      >
                        myaccount.google.com/security
                      </a>
                    </li>
                    <li>
                      Make sure karein ki <strong>"2-Step Verification"</strong> ON hai.
                    </li>
                    <li>
                      Security page ke top search bar me type karein: <strong>"App passwords"</strong> (ya 2-Step Verification me neeche App Passwords par click karein).
                    </li>
                    <li>
                      App name me likhein: <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono text-blue-700">CampusConnect</code> aur <strong>Create</strong> dabayein.
                    </li>
                    <li>
                      Google ek <strong>16-letter password</strong> dega (e.g. <code className="bg-white px-1.5 py-0.5 rounded border border-blue-200 font-mono text-blue-700">abcd efgh ijkl mnop</code>). Wo password aur apna email neeche enter karke Save karein!
                    </li>
                  </ol>
                </div>
              )}

              {/* Email Form */}
              <form onSubmit={handleSaveEmailSettings} className="space-y-4 max-w-2xl bg-slate-50/70 p-6 rounded-2xl border border-slate-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Official Sender Gmail ID *
                    </label>
                    <input
                      type="email"
                      value={emailForm.smtpUser}
                      onChange={(e) => setEmailForm({ ...emailForm, smtpUser: e.target.value })}
                      placeholder="e.g. placement@college.edu or official@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:outline-none transition shadow-2xs"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Google 16-Digit App Password *
                    </label>
                    <input
                      type="password"
                      value={emailForm.smtpPass}
                      onChange={(e) => setEmailForm({ ...emailForm, smtpPass: e.target.value })}
                      placeholder="16-character app password (e.g. abcd efgh ijkl mnop)"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs font-mono focus:border-blue-600 focus:outline-none transition shadow-2xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Sender Display Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={emailForm.senderName}
                    onChange={(e) => setEmailForm({ ...emailForm, senderName: e.target.value })}
                    placeholder="e.g. Institutional Administration"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:outline-none transition shadow-2xs"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={savingEmail}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition flex items-center gap-2 shadow-sm shadow-blue-600/20 disabled:opacity-50"
                  >
                    {savingEmail ? "Saving..." : "Save Email Settings"}
                  </button>
                </div>
              </form>

              {/* Test Email Section */}
              <div className="mt-5 max-w-2xl bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
                <h5 className="font-bold text-xs text-slate-900 mb-1 flex items-center gap-1.5">
                  <Send className="w-3.5 h-3.5 text-blue-600" />
                  <span>Verify Email Setup (Send Test Email)</span>
                </h5>
                <p className="text-[11px] text-slate-500 mb-3">
                  Enter an email address to send a live test message and verify that emails arrive in your Gmail inbox.
                </p>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="email"
                    value={emailForm.testEmail}
                    onChange={(e) => setEmailForm({ ...emailForm, testEmail: e.target.value })}
                    placeholder="e.g. souravk150925@gmail.com"
                    className="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={handleSendTestEmail}
                    disabled={testingEmail || !emailForm.smtpUser || !emailForm.smtpPass}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs transition flex items-center gap-1.5 shadow-2xs"
                  >
                    {testingEmail ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Sending Test Email...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Send Test Email</span>
                      </>
                    )}
                  </button>
                </div>

                {testEmailMsg && (
                  <div
                    className={`mt-3 p-3 rounded-xl text-xs font-medium border ${
                      testEmailMsg.type === "success"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-rose-50 text-rose-800 border-rose-200"
                    }`}
                  >
                    {testEmailMsg.text}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ─────────────────────────────────────────────
          STUDENT ROSTER UPLOAD MODAL (EXCEL & CSV)
      ───────────────────────────────────────────── */}
      {showRosterModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-800 relative max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold border border-blue-200">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-slate-900">
                    Import Student Roster Spreadsheet
                  </h3>
                  <p className="text-xs text-slate-500">
                    Upload Excel (.xlsx, .xls) or CSV files to auto-provision student accounts
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowRosterModal(false);
                  setRosterFile(null);
                  setRosterInput("");
                  setRosterResult(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {rosterResult ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                  <div className="flex items-center gap-2 font-bold text-sm mb-1 text-emerald-900">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>{rosterResult.addedCount} Student Accounts Successfully Provisioned!</span>
                  </div>
                  Each student has been assigned an auto-generated temporary password and an automated credentials email has been dispatched. They can sign in immediately and change their password on first login.
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Filter generated list..."
                      value={credSearch}
                      onChange={(e) => setCredSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopyCreds}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs text-slate-700 font-semibold flex items-center gap-1.5 transition border border-slate-200"
                    >
                      {copiedCreds ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-blue-600" />}
                      <span>{copiedCreds ? "Copied!" : "Copy All"}</span>
                    </button>
                    <button
                      onClick={handleDownloadRosterCSV}
                      className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 flex items-center gap-1.5 transition shadow-sm shadow-blue-600/20"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Excel/CSV</span>
                    </button>
                  </div>
                </div>

                <div className="max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-white border-b border-slate-200 text-slate-500 sticky top-0">
                      <tr>
                        <th className="p-2.5 font-bold">Email</th>
                        <th className="p-2.5 font-bold">Name</th>
                        <th className="p-2.5 font-bold">Enrollment</th>
                        <th className="p-2.5 font-bold">Temporary Password</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700 font-mono text-[11px]">
                      {rosterResult.credentials
                        ?.filter(
                          (c) =>
                            !credSearch ||
                            c.email.toLowerCase().includes(credSearch.toLowerCase()) ||
                            c.name.toLowerCase().includes(credSearch.toLowerCase()) ||
                            c.enrollmentNumber?.toLowerCase().includes(credSearch.toLowerCase())
                        )
                        .map((c, i) => (
                          <tr key={i} className="hover:bg-white/60">
                            <td className="p-2.5 text-slate-900 font-semibold">{c.email}</td>
                            <td className="p-2.5 font-sans text-slate-700">{c.name}</td>
                            <td className="p-2.5 text-blue-600">{c.enrollmentNumber || "—"}</td>
                            <td className="p-2.5 font-bold text-emerald-600">{c.tempPassword}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] text-slate-500">
                    Total student roster: {rosterResult.totalRosterCount || stats?.totalStudents || 0} students
                  </span>
                  <button
                    onClick={() => {
                      setShowRosterModal(false);
                      setRosterFile(null);
                      setRosterInput("");
                      setRosterResult(null);
                    }}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-sm shadow-blue-600/20"
                  >
                    Done & Refresh Students Table
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUploadRoster} className="space-y-4">
                <div className="flex items-center gap-2 p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs">
                  <button
                    type="button"
                    onClick={() => setRosterTab("single")}
                    className={`flex-1 py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 transition ${
                      rosterTab === "single"
                        ? "bg-white text-blue-600 shadow-xs border border-slate-200/60"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Single Student</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRosterTab("file")}
                    className={`flex-1 py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 transition ${
                      rosterTab === "file"
                        ? "bg-white text-blue-600 shadow-xs border border-slate-200/60"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Upload Excel / CSV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRosterTab("paste")}
                    className={`flex-1 py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 transition ${
                      rosterTab === "paste"
                        ? "bg-white text-blue-600 shadow-xs border border-slate-200/60"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Paste Text</span>
                  </button>
                </div>

                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800 leading-relaxed flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-blue-900 block mb-0.5">Continuous Roster Addition:</span>
                    Upload new sheets anytime when incoming batches arrive. Existing students remain safe, and newly added students will be provisioned with instant credentials.
                  </div>
                </div>

                {rosterTab === "single" && (
                  <div className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          Student Full Name <span className="text-slate-400 font-normal">(e.g. Sourav Kumar)</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={singleStudent.name}
                          onChange={(e) => setSingleStudent({ ...singleStudent, name: e.target.value })}
                          placeholder="e.g. Sourav Kumar"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:bg-white focus:border-blue-600 focus:outline-none transition"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          Student Email Address <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="email"
                          required
                          value={singleStudent.email}
                          onChange={(e) => setSingleStudent({ ...singleStudent, email: e.target.value })}
                          placeholder="e.g. souravk150925@gmail.com"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:bg-white focus:border-blue-600 focus:outline-none transition"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          Enrollment / Roll No <span className="text-slate-400 font-normal">(e.g. 2026CS101)</span>
                        </label>
                        <input
                          type="text"
                          value={singleStudent.enrollmentNumber}
                          onChange={(e) => setSingleStudent({ ...singleStudent, enrollmentNumber: e.target.value })}
                          placeholder="e.g. 2026CS101"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:bg-white focus:border-blue-600 focus:outline-none transition"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">
                          Department / Branch
                        </label>
                        <input
                          type="text"
                          value={singleStudent.department}
                          onChange={(e) => setSingleStudent({ ...singleStudent, department: e.target.value })}
                          placeholder="e.g. Computer Science & Engineering"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:bg-white focus:border-blue-600 focus:outline-none transition"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {rosterTab === "file" && (
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-2">
                      Select Student Excel Sheet (.xlsx, .xls) or CSV
                    </label>

                    <div className="p-6 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 hover:border-blue-600 transition text-center flex flex-col items-center justify-center gap-2">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-1">
                        <Upload className="w-6 h-6" />
                      </div>

                      {rosterFile ? (
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-slate-900 flex items-center justify-center gap-1.5">
                            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                            <span>{rosterFile.name}</span>
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {(rosterFile.size / 1024).toFixed(1)} KB • Ready for import
                          </p>
                          <button
                            type="button"
                            onClick={() => setRosterFile(null)}
                            className="text-[11px] text-rose-600 hover:underline mt-1 inline-block"
                          >
                            Remove file
                          </button>
                        </div>
                      ) : (
                        <>
                          <label className="cursor-pointer px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-2 transition border border-slate-200 shadow-xs">
                            <Upload className="w-3.5 h-3.5 text-blue-600" />
                            <span>Choose Spreadsheet (.xlsx, .xls, .csv)</span>
                            <input
                              type="file"
                              accept=".xlsx,.xls,.csv"
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                  setRosterFile(e.target.files[0]);
                                }
                              }}
                              className="hidden"
                            />
                          </label>
                          <p className="text-[11px] text-slate-500 mt-1">
                            Supported columns: <code className="text-blue-600 font-mono">email, name, enrollment, department</code>
                          </p>
                          <a
                            href="/sample_sheets/students_sample.xlsx"
                            download="students_sample.xlsx"
                            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold border border-emerald-200 transition"
                          >
                            <Download className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Download Sample Student Excel Template (.xlsx)</span>
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {rosterTab === "paste" && (
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Paste CSV or Student Email Lines
                    </label>
                    <textarea
                      rows={5}
                      value={rosterInput}
                      onChange={(e) => setRosterInput(e.target.value)}
                      placeholder={`Format: email, name, enrollmentNumber, department
Example:
student1@gecu.ac.in, Amit Kumar, 21CS001, Computer Science
student2@gecu.ac.in, Priya Sharma, 21IT002, Information Technology`}
                      className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono text-xs placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                    />
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setShowRosterModal(false);
                      setRosterFile(null);
                      setRosterInput("");
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={
                      rosterUploading ||
                      (rosterTab === "single"
                        ? !singleStudent.email || !singleStudent.email.includes("@")
                        : rosterTab === "file"
                        ? !rosterFile
                        : !rosterInput.trim())
                    }
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs transition flex items-center gap-2 shadow-sm shadow-blue-600/20"
                  >
                    {rosterUploading ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Processing & Provisioning...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>
                          {rosterTab === "single"
                            ? "Add Student Account"
                            : "Import & Generate Accounts"}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────
          ALUMNI ROSTER UPLOAD MODAL (EXCEL & CSV)
      ───────────────────────────────────────────── */}
      {showAlumniRosterModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-800 relative max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold border border-blue-200">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-slate-900">
                    Import Alumni Roster Spreadsheet
                  </h3>
                  <p className="text-xs text-slate-500">
                    Upload alumni spreadsheet (.xlsx, .xls, .csv) with emails and passing years
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowAlumniRosterModal(false);
                  setAlumniRosterFile(null);
                  setAlumniRosterInput("");
                  setAlumniRosterResult(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {alumniRosterResult ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs">
                  <div className="flex items-center gap-2 font-bold text-sm mb-1 text-emerald-900">
                    <Check className="w-4 h-4 text-emerald-600" />
                    <span>{alumniRosterResult.addedCount} Alumni Accounts Successfully Provisioned!</span>
                  </div>
                  Each alumni member has been activated with verified status. Credentials email notifications have been dispatched.
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      placeholder="Filter generated alumni list..."
                      value={alumniCredSearch}
                      onChange={(e) => setAlumniCredSearch(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopyAlumniCreds}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs text-slate-700 font-semibold flex items-center gap-1.5 transition border border-slate-200"
                    >
                      {copiedAlumniCreds ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-blue-600" />}
                      <span>{copiedAlumniCreds ? "Copied!" : "Copy All"}</span>
                    </button>
                    <button
                      onClick={handleDownloadAlumniCSV}
                      className="px-3.5 py-1.5 rounded-lg bg-blue-600 text-white font-bold text-xs hover:bg-blue-700 flex items-center gap-1.5 transition shadow-sm shadow-blue-600/20"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Excel/CSV</span>
                    </button>
                  </div>
                </div>

                <div className="max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-white border-b border-slate-200 text-slate-500 sticky top-0">
                      <tr>
                        <th className="p-2.5 font-bold">Email</th>
                        <th className="p-2.5 font-bold">Name</th>
                        <th className="p-2.5 font-bold">Passing Year</th>
                        <th className="p-2.5 font-bold">Temporary Password</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700 font-mono text-[11px]">
                      {alumniRosterResult.credentials
                        ?.filter(
                          (c) =>
                            !alumniCredSearch ||
                            c.email.toLowerCase().includes(alumniCredSearch.toLowerCase()) ||
                            c.name.toLowerCase().includes(alumniCredSearch.toLowerCase())
                        )
                        .map((c, i) => (
                          <tr key={i} className="hover:bg-white/60">
                            <td className="p-2.5 text-slate-900 font-semibold">{c.email}</td>
                            <td className="p-2.5 font-sans text-slate-700">{c.name}</td>
                            <td className="p-2.5 text-blue-600 font-bold">{c.passingYear || "—"}</td>
                            <td className="p-2.5 font-bold text-emerald-600">{c.tempPassword}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-[11px] text-slate-500">
                    Total alumni in roster: {alumniRosterResult.totalAlumniCount || alumni.length}
                  </span>
                  <button
                    onClick={() => {
                      setShowAlumniRosterModal(false);
                      setAlumniRosterFile(null);
                      setAlumniRosterInput("");
                      setAlumniRosterResult(null);
                    }}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-sm shadow-blue-600/20"
                  >
                    Done & Refresh Alumni Table
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUploadAlumniRoster} className="space-y-4">
                <div className="flex items-center gap-2 p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs">
                  <button
                    type="button"
                    onClick={() => setAlumniRosterTab("file")}
                    className={`flex-1 py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 transition ${
                      alumniRosterTab === "file"
                        ? "bg-white text-blue-600 shadow-xs border border-slate-200/60"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    <span>Upload Excel / CSV File</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAlumniRosterTab("paste")}
                    className={`flex-1 py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 transition ${
                      alumniRosterTab === "paste"
                        ? "bg-white text-blue-600 shadow-xs border border-slate-200/60"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Manual Paste / CSV Text</span>
                  </button>
                </div>

                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800 leading-relaxed flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-blue-900 block mb-0.5">Continuous Alumni Onboarding:</span>
                    Upload passout batches anytime. Existing alumni remain untouched, while new alumni receive automated credentials to access the alumni dashboard and mentorship portal.
                  </div>
                </div>

                {alumniRosterTab === "file" && (
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-2">
                      Select Alumni Spreadsheet (.xlsx, .xls, .csv)
                    </label>

                    <div className="p-6 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 hover:border-blue-600 transition text-center flex flex-col items-center justify-center gap-2">
                      <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-1">
                        <Upload className="w-6 h-6" />
                      </div>

                      {alumniRosterFile ? (
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-slate-900 flex items-center justify-center gap-1.5">
                            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                            <span>{alumniRosterFile.name}</span>
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {(alumniRosterFile.size / 1024).toFixed(1)} KB • Ready for alumni import
                          </p>
                          <button
                            type="button"
                            onClick={() => setAlumniRosterFile(null)}
                            className="text-[11px] text-rose-600 hover:underline mt-1 inline-block"
                          >
                            Remove file
                          </button>
                        </div>
                      ) : (
                        <>
                          <label className="cursor-pointer px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold inline-flex items-center gap-2 transition border border-slate-200 shadow-xs">
                            <Upload className="w-3.5 h-3.5 text-blue-600" />
                            <span>Choose Alumni Sheet (.xlsx, .xls, .csv)</span>
                            <input
                              type="file"
                              accept=".xlsx,.xls,.csv"
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                  setAlumniRosterFile(e.target.files[0]);
                                }
                              }}
                              className="hidden"
                            />
                          </label>
                          <p className="text-[11px] text-slate-500 mt-1">
                            Columns: <code className="text-blue-600 font-mono">email, name, passingYear, department, company, designation</code>
                          </p>
                          <a
                            href="/sample_sheets/alumni_sample.xlsx"
                            download="alumni_sample.xlsx"
                            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold border border-emerald-200 transition"
                          >
                            <Download className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Download Sample Alumni Excel Template (.xlsx)</span>
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {alumniRosterTab === "paste" && (
                  <div>
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Paste CSV or Alumni Email Lines
                    </label>
                    <textarea
                      rows={5}
                      value={alumniRosterInput}
                      onChange={(e) => setAlumniRosterInput(e.target.value)}
                      placeholder={`Format: email, name, passingYear, department, company, designation
Example:
alumni1@gmail.com, Rahul Verma, 2022, Computer Science, Google, SDE-2
alumni2@yahoo.com, Sneha Patel, 2021, Mechanical, Tata Motors, Lead Engineer`}
                      className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 font-mono text-xs placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                    />
                  </div>
                )}

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAlumniRosterModal(false);
                      setAlumniRosterFile(null);
                      setAlumniRosterInput("");
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={alumniRosterUploading || (alumniRosterTab === "file" ? !alumniRosterFile : !alumniRosterInput.trim())}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs transition flex items-center gap-2 shadow-sm shadow-blue-600/20"
                  >
                    {alumniRosterUploading ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Provisioning Alumni...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="w-3.5 h-3.5" />
                        <span>Import & Onboard Alumni</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────
          GRADUATE BATCH TO ALUMNI MODAL
      ───────────────────────────────────────────── */}
      {showGraduateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-800 relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold border border-blue-200">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-slate-900">
                    Graduate Batch to Alumni
                  </h3>
                  <p className="text-xs text-slate-500">
                    Promote passed-out students to Verified Alumni status
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGraduateModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGraduateBatch} className="space-y-4">
              <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800 leading-relaxed">
                Students whose course is complete or passing batch is reached will have their role upgraded to <strong className="text-blue-900">Alumni</strong> with verified access.
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Passout Graduation Year *
                </label>
                <input
                  type="number"
                  required
                  value={graduateYear}
                  onChange={(e) => setGraduateYear(e.target.value)}
                  placeholder="e.g. 2024, 2025, 2026"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Department / Branch (Optional)
                </label>
                <select
                  value={graduateDept}
                  onChange={(e) => setGraduateDept(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                >
                  <option value="">All Academic Departments</option>
                  {(profileForm?.departments || []).map((d, i) => (
                    <option key={i} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowGraduateModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={graduatingBatch}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs transition flex items-center gap-2 shadow-sm shadow-blue-600/20"
                >
                  {graduatingBatch ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Graduating Students...</span>
                    </>
                  ) : (
                    <>
                      <Award className="w-3.5 h-3.5" />
                      <span>Promote to Alumni</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────
          POST CAMPUS EVENT MODAL
      ───────────────────────────────────────────── */}
      {showEventModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-800 relative max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold border border-blue-200">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-slate-900">
                    Publish Campus Event / Meet
                  </h3>
                  <p className="text-xs text-slate-500">
                    Share fests, alumni meets, placement talks & hackathons
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowEventModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Event Flyer / Cover Banner Image (Optional)
                </label>
                {eventForm.coverImage ? (
                  <div className="relative rounded-xl overflow-hidden border border-slate-200 h-36 bg-slate-100 mb-2">
                    <img
                      src={getMediaUrl(eventForm.coverImage)}
                      alt="Event Cover"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setEventForm({ ...eventForm, coverImage: "" })}
                      className="absolute top-2 right-2 p-1 rounded-lg bg-black/70 text-white hover:bg-black text-xs"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer border-2 border-dashed border-slate-300 hover:border-blue-600 p-4 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold text-slate-700 hover:bg-blue-50/50 transition">
                    <Upload className="w-4 h-4 text-blue-600" />
                    <span>{eventImageUploading ? "Uploading Flyer..." : "Upload Event Banner / Poster"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleEventImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  placeholder="e.g. Annual Alumni Homecoming Meet 2026"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Event Category
                  </label>
                  <select
                    value={eventForm.category}
                    onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                  >
                    <option value="Tech Fest">Tech Fest</option>
                    <option value="Hackathon">Hackathon</option>
                    <option value="Alumni Meet">Alumni Meet</option>
                    <option value="Placement Drive">Placement Drive</option>
                    <option value="Seminar">Seminar</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Cultural">Cultural Fest</option>
                    <option value="Webinar">Webinar</option>
                    <option value="Other">Other Event</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Target Audience
                  </label>
                  <select
                    value={eventForm.targetAudience}
                    onChange={(e) => setEventForm({ ...eventForm, targetAudience: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                  >
                    <option value="all">Everyone (Students & Alumni)</option>
                    <option value="students">Students Only</option>
                    <option value="alumni">Alumni Only</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={eventForm.date}
                    onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Time
                  </label>
                  <input
                    type="text"
                    value={eventForm.time}
                    onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                    placeholder="e.g. 10:00 AM - 4:00 PM"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Venue / Location / Platform *
                </label>
                <input
                  type="text"
                  required
                  value={eventForm.venue}
                  onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                  placeholder="e.g. Main Campus Auditorium / Google Meet"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Event Description & Details *
                </label>
                <textarea
                  rows={4}
                  required
                  value={eventForm.description}
                  onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                  placeholder="Describe the schedule, key speakers, eligibility, and how to participate..."
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none transition"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowEventModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={eventSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs transition flex items-center gap-2 shadow-sm shadow-blue-600/20"
                >
                  {eventSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Publishing...</span>
                    </>
                  ) : (
                    <>
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Publish Campus Event</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────
          POST INTERNSHIP / JOB RECRUITMENT MODAL
      ───────────────────────────────────────────── */}
      {showOppModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-800 relative max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold border border-blue-200">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-slate-900">
                    Post Internship / Job Opportunity
                  </h3>
                  <p className="text-xs text-slate-500">
                    Placement cell and alumni referral recruitment drives
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowOppModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOpp} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Recruitment Flyer / Poster Image (Optional)
                </label>
                {oppForm.posterImage ? (
                  <div className="relative rounded-xl overflow-hidden border border-slate-200 h-36 bg-slate-100 mb-2">
                    <img
                      src={getMediaUrl(oppForm.posterImage)}
                      alt="Job Poster"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setOppForm({ ...oppForm, posterImage: "" })}
                      className="absolute top-2 right-2 p-1 rounded-lg bg-black/70 text-white hover:bg-black text-xs"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer border-2 border-dashed border-slate-300 hover:border-blue-600 p-4 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold text-slate-700 hover:bg-blue-50/50 transition">
                    <Upload className="w-4 h-4 text-blue-600" />
                    <span>{oppImageUploading ? "Uploading Flyer..." : "Upload Job / Drive Poster"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleOppImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Job / Internship Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={oppForm.title}
                    onChange={(e) => setOppForm({ ...oppForm, title: e.target.value })}
                    placeholder="e.g. SDE Intern / Junior Analyst"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Hiring Company / Organization *
                  </label>
                  <input
                    type="text"
                    required
                    value={oppForm.company}
                    onChange={(e) => setOppForm({ ...oppForm, company: e.target.value })}
                    placeholder="e.g. Microsoft, Infosys, Startup"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Target Audience *
                  </label>
                  <select
                    value={oppForm.targetAudience}
                    onChange={(e) => setOppForm({ ...oppForm, targetAudience: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                  >
                    <option value="students">🎓 Campus Students (Internships & Placement)</option>
                    <option value="alumni_seniors">👔 Alumni & Seniors (Experienced & Lateral)</option>
                    <option value="all">🌐 Open to All (Students & Alumni)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Experience Level / Required
                  </label>
                  <input
                    type="text"
                    value={oppForm.experienceRequired}
                    onChange={(e) => setOppForm({ ...oppForm, experienceRequired: e.target.value })}
                    placeholder="e.g. Fresher / 2026 Batch or 2-5 Years"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Employment Type
                  </label>
                  <select
                    value={oppForm.type}
                    onChange={(e) => setOppForm({ ...oppForm, type: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                  >
                    <option value="internship">Internship</option>
                    <option value="full-time">Full-Time Job</option>
                    <option value="part-time">Part-Time</option>
                    <option value="freelance">Freelance</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Work Mode
                  </label>
                  <select
                    value={oppForm.workMode}
                    onChange={(e) => setOppForm({ ...oppForm, workMode: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                  >
                    <option value="remote">Remote</option>
                    <option value="on-site">On-Site</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Stipend / Salary
                  </label>
                  <input
                    type="text"
                    value={oppForm.stipendOrSalary}
                    onChange={(e) => setOppForm({ ...oppForm, stipendOrSalary: e.target.value })}
                    placeholder="e.g. ₹25,000/mo"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Location / City
                  </label>
                  <input
                    type="text"
                    value={oppForm.location}
                    onChange={(e) => setOppForm({ ...oppForm, location: e.target.value })}
                    placeholder="e.g. Bengaluru / Remote"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Required Skills (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={oppForm.skillsRequired}
                    onChange={(e) => setOppForm({ ...oppForm, skillsRequired: e.target.value })}
                    placeholder="e.g. React, Node.js, Python, SQL"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">
                  Job Description & How to Apply *
                </label>
                <textarea
                  rows={4}
                  required
                  value={oppForm.description}
                  onChange={(e) => setOppForm({ ...oppForm, description: e.target.value })}
                  placeholder="Outline responsibilities, interview rounds, and application link or email..."
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none transition"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Application / Registration Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={oppForm.applyUrl}
                    onChange={(e) => setOppForm({ ...oppForm, applyUrl: e.target.value })}
                    placeholder="https://company.com/apply or Google Form"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:border-blue-600 focus:bg-white focus:outline-none transition"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">
                    Job Description (JD) / Document (Optional)
                  </label>
                  {oppForm.jdDocument ? (
                    <div className="flex items-center justify-between p-2 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-700">
                      <span className="truncate max-w-[160px] font-medium">📄 JD Document Attached</span>
                      <button
                        type="button"
                        onClick={() => setOppForm({ ...oppForm, jdDocument: "" })}
                        className="text-red-500 hover:text-red-700 font-bold ml-2 text-xs"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer border border-dashed border-slate-300 hover:border-blue-600 p-2.5 rounded-xl flex items-center justify-center gap-2 text-xs font-semibold text-slate-600 hover:bg-blue-50/50 transition">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span>{oppDocUploading ? "Uploading JD..." : "Upload JD (PDF / Doc)"}</span>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                        onChange={handleOppDocUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowOppModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={oppSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs transition flex items-center gap-2 shadow-sm shadow-blue-600/20"
                >
                  {oppSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Posting...</span>
                    </>
                  ) : (
                    <>
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>Publish Opportunity</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────
          MODAL: PUBLISH ACADEMIC NOTICE / DATESHEET
          ───────────────────────────────────────────── */}
      {showNoticeModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-800 relative max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold border border-blue-200">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-slate-900">
                    Publish Academic Notice
                  </h3>
                  <p className="text-xs text-slate-500">
                    Broadcast examination notifications, circulars, or departmental updates
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowNoticeModal(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNotice} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Notice Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. End-Term Examination Schedule - 2026"
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Notice Type
                  </label>
                  <select
                    value={noticeForm.noticeType}
                    onChange={(e) => setNoticeForm({ ...noticeForm, noticeType: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                  >
                    <option value="datesheet">Datesheet / Timetable</option>
                    <option value="exam">Examination Notice</option>
                    <option value="circular">Academic Circular</option>
                    <option value="timetable">Class Timetable</option>
                    <option value="notice">General Notice</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">
                    Department
                  </label>
                  <select
                    value={noticeForm.department}
                    onChange={(e) => setNoticeForm({ ...noticeForm, department: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                  >
                    <option value="All Departments">All Departments</option>
                    {(stats?.college?.departments || []).map((dept, i) => (
                      <option key={i} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Upload Document / PDF / Flyer (Optional)
                </label>
                <div className="border border-dashed border-slate-300 rounded-xl p-3 bg-slate-50 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <span className="text-slate-600 truncate max-w-[200px]">
                      {noticeForm.documentUrl ? "Document Uploaded" : "PDF or Image file (Optional)"}
                    </span>
                  </div>
                  <label className="cursor-pointer px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-100 transition shadow-2xs">
                    <span>{noticeDocUploading ? "Uploading..." : "Browse"}</span>
                    <input
                      type="file"
                      accept=".pdf,image/*"
                      onChange={handleNoticeDocUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Description / Instructions (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Instructions for students, timings, venue details..."
                  value={noticeForm.content}
                  onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowNoticeModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={noticeSubmitting || !noticeForm.title.trim()}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold transition shadow-sm shadow-blue-600/20"
                >
                  {noticeSubmitting ? "Publishing..." : "Publish Notice"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────
          MODAL: QUICK SIMPLE POST (IMAGE + TEXT, NO RIGID FIELDS)
          ───────────────────────────────────────────── */}
      {showSimplePostModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-7 shadow-2xl text-slate-800 relative max-h-[94vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-slate-100 mb-4 sm:mb-5">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold border border-blue-200 shadow-xs flex-shrink-0">
                  <Send className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-serif font-bold text-base sm:text-lg text-slate-900 leading-tight">
                    Create Campus Post (Image + Text)
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1 mt-0.5">
                    Upload flyer / photo and write message — published directly to campus members!
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSimplePostModal(false)}
                className="p-1.5 sm:p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100 cursor-pointer flex-shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSimplePost} className="space-y-4 text-xs">
              {/* Destination Selector */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1.5">
                  Publishing Destination
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
                  {[
                    { id: "overview", label: "Announcement", icon: Building2 },
                    { id: "events", label: "Campus Event", icon: Calendar },
                    { id: "opportunities", label: "Job / Drive", icon: Briefcase },
                    { id: "notices", label: "Notice", icon: Bell },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSimplePostTarget(opt.id);
                        if (opt.id === "events") setSimplePostCategory("Event");
                        else if (opt.id === "opportunities") setSimplePostCategory("Opportunity");
                        else if (opt.id === "notices") setSimplePostCategory("Notice");
                        else setSimplePostCategory("Announcement");
                      }}
                      className={`px-2 py-2 rounded-xl text-xs font-bold border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                        simplePostTarget === opt.id
                          ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      <opt.icon className="w-3.5 h-3.5 flex-shrink-0" />
                      <span className="truncate">{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Photo / Flyer Upload */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Upload Photo / Poster / Flyer
                </label>
                {simplePostImage ? (
                  <div className="relative rounded-2xl overflow-hidden border border-slate-200 max-h-[250px] sm:max-h-[350px] bg-slate-900/5 p-2 sm:p-3 flex items-center justify-center">
                    <img
                      src={getMediaUrl(simplePostImage)}
                      alt="Attached visual"
                      className="w-full h-auto max-h-[230px] sm:max-h-[330px] object-contain rounded-xl mx-auto block shadow-xs"
                    />
                    <button
                      type="button"
                      onClick={() => setSimplePostImage("")}
                      className="absolute top-2.5 right-2.5 p-1.5 bg-black/75 hover:bg-black rounded-full text-white shadow-md transition cursor-pointer"
                      title="Remove Image"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer border-2 border-dashed border-slate-300 hover:border-blue-500 p-5 rounded-2xl flex flex-col items-center justify-center gap-2 text-xs font-semibold text-slate-600 hover:bg-blue-50/40 transition">
                    <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <span>{simplePostUploading ? "Uploading visual..." : "Click to Upload Image / Poster (PNG, JPG, WEBP)"}</span>
                    <span className="text-[10px] text-slate-400 font-normal">Full quality, no cropping or aspect ratio loss</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={simplePostUploading}
                      onChange={handleSimplePostImageUpload}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              {/* Post Description / Caption */}
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Post Content / Description Text
                </label>
                <textarea
                  rows={4}
                  value={simplePostText}
                  onChange={(e) => setSimplePostText(e.target.value)}
                  placeholder="Write your campus message, event details, circular, or instructions for students & alumni..."
                  className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white resize-none text-xs leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowSimplePostModal(false)}
                  className="px-4 py-2.5 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold cursor-pointer text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={simplePostSubmitting || (!simplePostText.trim() && !simplePostImage)}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs transition shadow-sm shadow-blue-600/20 flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{simplePostSubmitting ? "Publishing..." : "Publish Post Now"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox Modal for flyers, notice circulars & photos */}
      {selectedFullImage && (
        <div
          onClick={() => setSelectedFullImage(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out"
        >
          <div onClick={(e) => e.stopPropagation()} className="relative max-w-5xl max-h-[92vh] flex flex-col items-center cursor-default">
            <button
              type="button"
              onClick={() => setSelectedFullImage(null)}
              className="absolute -top-11 right-0 sm:-right-11 p-2 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full transition cursor-pointer"
              title="Close full view"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={selectedFullImage}
              alt="Full Resolution View"
              className="max-h-[88vh] max-w-full w-auto object-contain rounded-2xl shadow-2xl border border-white/10"
            />
          </div>
        </div>
      )}

      </div>
  );
}
