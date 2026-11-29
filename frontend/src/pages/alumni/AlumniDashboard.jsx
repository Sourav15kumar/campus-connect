import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Briefcase,
  GraduationCap,
  Building2,
  Users,
  Linkedin,
  MessageSquare,
  Send,
  ThumbsUp,
  ShieldCheck,
  PlusCircle,
  ExternalLink,
  LogOut,
  Calendar,
  Sparkles,
  BookOpen,
  Search,
  Upload,
  FileText,
  MapPin,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  X,
  KeyRound,
  UserPlus,
  Clock,
  Check,
  Filter,
  ChevronRight,
  School,
  RefreshCw,
  Menu,
  Bell,
  Trash2,
  Share2,
  UserCheck,
  Eye,
  Globe,
  Phone,
  Mail,
  Award,
  Settings,
  IndianRupee,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  profileAPI,
  collegeAPI,
  authAPI,
  postsAPI,
  connectionsAPI,
  messagesAPI,
} from "../../services/api";
import { getMediaUrl } from "../../utils/media";
import ChatModal from "../../components/ChatModal";
import ProfileViewModal from "../../components/ProfileViewModal";

export default function AlumniDashboard() {
  const navigate = useNavigate();
  const { user, college, logout, refreshUser } = useAuth();

  // Navigation State
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("feed");
  // Streamlined Tabs: "feed" | "seniors" | "mentorship" | "jobs" | "messages" | "settings"
  const [jobFilter, setJobFilter] = useState("all"); // "all" | "alumni_seniors" | "students"

  // Feed Streams & Filters
  const [feedStream, setFeedStream] = useState("network"); // "network" | "college"
  const [collegeFeedFilter, setCollegeFeedFilter] = useState("all"); // "all" | "opportunities" | "notices" | "events"

  // Data State
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [collegeDetails, setCollegeDetails] = useState(college || null);
  const [campusEvents, setCampusEvents] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [networkPosts, setNetworkPosts] = useState([]);
  const [networkMembers, setNetworkMembers] = useState([]);
  const [academicNotices, setAcademicNotices] = useState([]);

  // Connections Data
  const [connections, setConnections] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [connectionSearch, setConnectionSearch] = useState("");

  // Direct Messaging / Conversations
  const [conversations, setConversations] = useState([]);
  const [conversationsSearch, setConversationsSearch] = useState("");

  // Directory Searches
  const [seniorSearch, setSeniorSearch] = useState("");
  const [studentSearch, setStudentSearch] = useState("");

  // Post Creation State
  const [postText, setPostText] = useState("");
  const [postCategory, setPostCategory] = useState("Mentorship");
  const [postImage, setPostImage] = useState("");
  const [postImageUploading, setPostImageUploading] = useState(false);
  const [postSubmitting, setPostSubmitting] = useState(false);
  const [commentInputs, setCommentInputs] = useState({});
  const [expandedComments, setExpandedComments] = useState({});

  // Job / On-Campus Drive Creation Modal State
  const [showJobModal, setShowJobModal] = useState(false);
  const [jobSubmitting, setJobSubmitting] = useState(false);
  const [jobForm, setJobForm] = useState({
    title: "",
    company: "",
    type: "full_time",
    workMode: "remote",
    location: "Remote",
    stipendOrSalary: "",
    duration: "Permanent",
    description: "",
    skillsRequired: "",
    targetAudience: "alumni_seniors", // "alumni_seniors" | "students" | "all"
    experienceRequired: "2-5 Years",
    eligibilityCriteria: "Open to alumni, senior professionals, and graduating candidates.",
    applyUrl: "",
    referralNotes: "",
    isCampusHiringReferral: true,
  });

  // Profile Edit State
  const [savingProfile, setSavingProfile] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: "",
    passingYear: "",
    branch: "",
    department: "",
    currentCompany: "",
    designation: "",
    linkedinUrl: "",
    mobileNumber: "",
    bio: "",
    skills: "",
    githubUrl: "",
    portfolioUrl: "",
  });

  // Modals & UI helpers
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [chatRecipientId, setChatRecipientId] = useState(null);
  const [notification, setNotification] = useState("");
  const [error, setError] = useState("");
  const [selectedFullImage, setSelectedFullImage] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState(() => new Set());
  const notificationsRef = useRef(null);

  // Change Password State
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordSubmitting, setPasswordSubmitting] = useState(false);

  const collegeCode = profile?.collegeCode || user?.collegeCode || "";
  const myUserId = String(profile?._id || user?._id || "");
  const myPassingYear = Number(profile?.passingYear || user?.passingYear || 2026);

  // Close notifications on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notificationsRef.current && !notificationsRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    if (showNotifications) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showNotifications]);

  // Main Dashboard Data Loader
  const loadDashboardData = async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      setRefreshing(true);
      const data = await profileAPI.getProfile();

      if (data.status === "pending" || user?.status === "pending") {
        navigate("/pending-approval");
        return;
      }

      setProfile(data);
      if (data.collegeDetails) setCollegeDetails(data.collegeDetails);
      if (data.mustChangePassword || user?.mustChangePassword) {
        setShowPasswordModal(true);
      }

      setProfileForm({
        name: data.name || "",
        passingYear: data.passingYear ? String(data.passingYear) : "",
        branch: data.branch || data.department || "",
        department: data.department || data.branch || "",
        currentCompany: data.currentCompany || "",
        designation: data.designation || "",
        linkedinUrl: data.linkedinUrl || "",
        mobileNumber: data.mobileNumber || data.phone || "",
        bio: data.bio || "",
        skills: Array.isArray(data.skills) ? data.skills.join(", ") : "",
        githubUrl: data.githubUrl || "",
        portfolioUrl: data.portfolioUrl || "",
      });

      const code = data.collegeCode || user?.collegeCode;
      if (code) {
        const [evs, opps, posts, network, portal, connsData, convs, notices] =
          await Promise.all([
            collegeAPI.getEvents(code).catch(() => []),
            collegeAPI.getOpportunities(code).catch(() => []),
            postsAPI.getPosts({ collegeCode: code }).catch(() => []),
            connectionsAPI.getNetwork().catch(() => []),
            collegeAPI.getPublicPortal(code).catch(() => null),
            connectionsAPI.getMyConnections().catch(() => ({ connections: [], pendingRequests: [], sentRequests: [] })),
            messagesAPI.getConversations().catch(() => []),
            collegeAPI.getNotices(code).catch(() => []),
          ]);

        setCampusEvents(evs || []);
        setOpportunities(opps || []);
        setNetworkPosts(posts || []);
        setConversations(convs || []);
        setAcademicNotices(notices || []);

        const myId = String(data._id || user?._id);
        const validMembers = (network || []).filter(
          (m) => String(m._id) !== myId
        );
        setNetworkMembers(validMembers);

        if (connsData) {
          setConnections(connsData.connections || []);
          setPendingRequests(connsData.pendingRequests || []);
          setSentRequests(connsData.sentRequests || []);
        }

        if (portal && !data.collegeDetails) {
          setCollegeDetails(portal);
        }
      }
      if (isSilent) {
        setNotification("Dashboard data refreshed!");
        setTimeout(() => setNotification(""), 2000);
      }
    } catch (err) {
      console.error("Failed to load alumni dashboard:", err);
      if (!isSilent) setError("Failed to load alumni dashboard data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [user]);

  // Periodic polling for incoming messages and connection requests
  useEffect(() => {
    const fetchUpdates = async () => {
      try {
        const [convs, connsData] = await Promise.all([
          messagesAPI.getConversations().catch(() => []),
          connectionsAPI.getMyConnections().catch(() => null),
        ]);
        if (convs) setConversations(convs);
        if (connsData) {
          setConnections(connsData.connections || []);
          setPendingRequests(connsData.pendingRequests || []);
          setSentRequests(connsData.sentRequests || []);
        }
      } catch (err) {
        // silent
      }
    };
    const interval = setInterval(fetchUpdates, 8000);
    return () => clearInterval(interval);
  }, []);

  const formatTimeAgo = (dateStr) => {
    if (!dateStr) return "";
    const diff = (new Date() - new Date(dateStr)) / 1000;
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  // Avatar & Cover Uploads
  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    try {
      const res = await profileAPI.uploadProfileImage(file);
      setProfile((prev) => ({ ...prev, profileImage: res.profileImage }));
      if (refreshUser) refreshUser();
      setNotification("Profile avatar updated successfully!");
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      alert("Failed to upload avatar: " + (err.response?.data?.message || err.message));
    } finally {
      setAvatarUploading(false);
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverUploading(true);
    try {
      const res = await profileAPI.uploadCoverImage(file);
      setProfile((prev) => ({ ...prev, coverImage: res.coverImage }));
      if (refreshUser) refreshUser();
      setNotification("Cover banner updated successfully!");
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      alert("Failed to upload banner: " + (err.response?.data?.message || err.message));
    } finally {
      setCoverUploading(false);
    }
  };

  // Profile Save
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setError("");
    try {
      const payload = {
        name: profileForm.name.trim(),
        passingYear: profileForm.passingYear ? Number(profileForm.passingYear) : undefined,
        branch: profileForm.branch.trim(),
        department: profileForm.department.trim() || profileForm.branch.trim(),
        currentCompany: profileForm.currentCompany.trim(),
        designation: profileForm.designation.trim(),
        linkedinUrl: profileForm.linkedinUrl.trim(),
        mobileNumber: profileForm.mobileNumber.trim(),
        phone: profileForm.mobileNumber.trim(),
        bio: profileForm.bio.trim(),
        skills: profileForm.skills,
        githubUrl: profileForm.githubUrl.trim(),
        portfolioUrl: profileForm.portfolioUrl.trim(),
      };

      const res = await profileAPI.updateProfile(payload);
      setProfile((prev) => ({ ...prev, ...res.user }));
      if (refreshUser) refreshUser();
      setNotification("Alumni profile details & contact saved in database!");
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to update profile");
    } finally {
      setSavingProfile(false);
    }
  };

  // Community Post Handlers
  const handlePostImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPostImageUploading(true);
    try {
      const res = await collegeAPI.uploadMedia(file);
      setPostImage(res.url);
    } catch (err) {
      alert("Failed to upload image: " + err.message);
    } finally {
      setPostImageUploading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!postText.trim() && !postImage) return;

    setPostSubmitting(true);
    try {
      const newPost = await postsAPI.createPost({
        content: postText.trim() || "",
        image: postImage,
        category: postCategory,
      });
      setNetworkPosts([newPost, ...networkPosts]);
      setPostText("");
      setPostImage("");
      setPostCategory("Mentorship");
      setNotification("Post shared with campus community!");
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      alert(err.message || "Failed to create post");
    } finally {
      setPostSubmitting(false);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      await postsAPI.deletePost(postId);
      setNetworkPosts((prev) => prev.filter((p) => p._id !== postId));
      setNotification("Post removed.");
      setTimeout(() => setNotification(""), 3000);
    } catch (err) {
      alert("Failed to delete post: " + (err.response?.data?.message || err.message));
    }
  };

  const handleLikePost = async (id) => {
    try {
      const res = await postsAPI.likePost(id);
      setNetworkPosts((prev) =>
        prev.map((p) => {
          if (p._id !== id) return p;
          let updatedLikes = res.likes;
          if (!updatedLikes) {
            const currentLikes = p.likes || [];
            const hasLiked = currentLikes.some(
              (uid) => String(uid?._id || uid) === myUserId
            );
            updatedLikes = hasLiked
              ? currentLikes.filter((uid) => String(uid?._id || uid) !== myUserId)
              : [...currentLikes, myUserId];
          }
          return {
            ...p,
            likes: updatedLikes,
            likesCount:
              res.likesCount !== undefined ? res.likesCount : updatedLikes.length,
          };
        })
      );
    } catch (err) {
      console.error("Like error:", err);
    }
  };

  const handleAddComment = async (postId) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;
    try {
      const res = await postsAPI.commentPost(postId, text);
      setNetworkPosts((prev) =>
        prev.map((p) => (p._id === postId ? { ...p, comments: res.comments } : p))
      );
      setCommentInputs((prev) => ({ ...prev, [postId]: "" }));
      setExpandedComments((prev) => ({ ...prev, [postId]: true }));
    } catch (err) {
      alert("Failed to comment: " + (err.response?.data?.message || err.message));
    }
  };

  // Connection Request Actions
  const handleSendConnection = async (recipientId) => {
    try {
      await connectionsAPI.sendRequest({
        recipientId,
        message: "Hi, I'd like to connect on Campus Connect!",
      });
      setNetworkMembers((prev) =>
        prev.map((m) =>
          m._id === recipientId ? { ...m, connectionStatus: "pending" } : m
        )
      );
      const connsData = await connectionsAPI.getMyConnections();
      setSentRequests(connsData.sentRequests || []);
      setNotification("Connection request sent successfully!");
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      alert(err.response?.data?.message || err.message || "Failed to send connection request");
    }
  };

  const handleRespondConnection = async (connectionId, status) => {
    try {
      await connectionsAPI.respondRequest(connectionId, status);
      const [connsData, network] = await Promise.all([
        connectionsAPI.getMyConnections(),
        connectionsAPI.getNetwork(),
      ]);
      setConnections(connsData.connections || []);
      setPendingRequests(connsData.pendingRequests || []);
      setSentRequests(connsData.sentRequests || []);
      setNetworkMembers(network || []);
      setNotification(
        status === "accepted"
          ? "Connection accepted! Direct messaging unlocked."
          : "Connection request ignored."
      );
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      alert(err.message || "Failed to respond to connection request");
    }
  };

  // On-Campus Drive Posting & College Mail Notification
  const handleCreateJob = async (e) => {
    e.preventDefault();
    if (!jobForm.title.trim() || !jobForm.company.trim() || !jobForm.description.trim()) {
      alert("Please fill in Job Title, Company Name, and Description.");
      return;
    }

    setJobSubmitting(true);
    try {
      const code = collegeCode;
      const res = await collegeAPI.createOpportunity(code, {
        title: jobForm.title.trim(),
        company: jobForm.company.trim(),
        type: jobForm.type,
        workMode: jobForm.workMode,
        location: jobForm.location.trim() || "Remote",
        stipendOrSalary: jobForm.stipendOrSalary.trim() || "Competitive / Stipend",
        duration: jobForm.duration.trim() || "Permanent",
        description: jobForm.description.trim(),
        skillsRequired: jobForm.skillsRequired,
        targetAudience: jobForm.targetAudience || "alumni_seniors",
        experienceRequired: jobForm.experienceRequired || "",
        eligibilityCriteria: jobForm.eligibilityCriteria.trim(),
        applyUrl: jobForm.applyUrl.trim(),
        referralNotes: jobForm.referralNotes.trim(),
        isCampusHiringReferral: Boolean(jobForm.isCampusHiringReferral),
      });

      setOpportunities([res.opportunity, ...opportunities]);
      setShowJobModal(false);
      setJobForm({
        title: "",
        company: "",
        type: "full_time",
        workMode: "remote",
        location: "Remote",
        stipendOrSalary: "",
        duration: "Permanent",
        description: "",
        skillsRequired: "",
        targetAudience: "alumni_seniors",
        experienceRequired: "2-5 Years",
        eligibilityCriteria: "Open to alumni, senior professionals, and graduating candidates.",
        applyUrl: "",
        referralNotes: "",
        isCampusHiringReferral: true,
      });
      setNotification("🎉 Opportunity published! An email notification has been dispatched to College Administration.");
      setTimeout(() => setNotification(""), 4500);
    } catch (err) {
      alert("Failed to post opportunity: " + (err.response?.data?.message || err.message));
    } finally {
      setJobSubmitting(false);
    }
  };

  const handleDeleteOpportunity = async (oppId) => {
    if (!window.confirm("Are you sure you want to remove this opportunity?")) return;
    try {
      await collegeAPI.deleteOpportunity(collegeCode, oppId);
      setOpportunities((prev) => prev.filter((o) => o._id !== oppId));
      setNotification("Opportunity removed.");
      setTimeout(() => setNotification(""), 3000);
    } catch (err) {
      alert("Failed to delete opportunity: " + (err.response?.data?.message || err.message));
    }
  };

  // Password Change
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters.");
      return;
    }

    setPasswordSubmitting(true);
    try {
      await authAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordSuccess("Password updated successfully!");
      setTimeout(() => {
        setShowPasswordModal(false);
        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
        setPasswordSuccess("");
      }, 1500);
    } catch (err) {
      setPasswordError(err.response?.data?.message || err.message || "Failed to update password");
    } finally {
      setPasswordSubmitting(false);
    }
  };

  // Dynamic Notifications
  const connectionRequestNotifications = pendingRequests.map((req) => ({
    id: `req-${req._id}`,
    type: "request",
    title: `${req.requesterId?.name || "Campus Member"} wants to connect`,
    subtitle: req.message || "Wants to connect with you on Campus Connect",
    time: req.createdAt,
    avatar: req.requesterId?.profileImage,
    role: req.requesterId?.role,
    action: () => {
      setActiveTab("mentorship");
      setShowNotifications(false);
    },
  }));

  const messageNotifications = conversations
    .filter((c) => (c.unreadCount || 0) > 0)
    .map((c) => ({
      id: `msg-${c.user._id}-${c.lastMessageAt}`,
      type: "message",
      title: `${c.user.name} sent you a message`,
      subtitle: c.lastMessage,
      time: c.lastMessageAt,
      avatar: c.user.profileImage,
      role: c.user.role,
      action: () => {
        setChatRecipientId(c.user._id);
        setShowNotifications(false);
      },
    }));

  const postNotifications = networkPosts.slice(0, 4).map((p) => ({
    id: `post-${p._id}`,
    type: "post",
    title: `${p.authorName} posted in community`,
    subtitle: p.content,
    time: p.createdAt,
    avatar: p.authorImage,
    role: p.authorRole,
    action: () => {
      setActiveTab("feed");
      setFeedStream("network");
      setShowNotifications(false);
    },
  }));

  const eventNotifications = campusEvents.slice(0, 3).map((ev) => ({
    id: `event-${ev._id}`,
    type: "event",
    title: `Campus Event: ${ev.title}`,
    subtitle: `${ev.venue || "Campus"} • ${new Date(ev.date).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}`,
    time: ev.createdAt,
    action: () => {
      setActiveTab("feed");
      setFeedStream("college");
      setShowNotifications(false);
    },
  }));

  const allNotifications = [
    ...connectionRequestNotifications,
    ...messageNotifications,
    ...postNotifications,
    ...eventNotifications,
  ].sort((a, b) => new Date(b.time) - new Date(a.time));

  const unreadNotificationsCount = allNotifications.filter(
    (n) => !readNotificationIds.has(n.id)
  ).length;

  const unreadMessagesCount = conversations.reduce(
    (acc, curr) => acc + (curr.unreadCount || 0),
    0
  );

  const handleMarkAllNotificationsAsRead = () => {
    const allIds = new Set(allNotifications.map((n) => n.id));
    setReadNotificationIds(allIds);
  };

  const handleNotificationClick = (n) => {
    setReadNotificationIds((prev) => new Set([...prev, n.id]));
    n.action();
  };

  // Filter Senior Alumni (fellow alumni mentors)
  const seniorAlumniMembers = networkMembers.filter((m) => {
    if (m.role !== "alumni") return false;
    if (seniorSearch.trim()) {
      const q = seniorSearch.toLowerCase();
      const matchName = m.name?.toLowerCase().includes(q);
      const matchCompany = m.currentCompany?.toLowerCase().includes(q);
      const matchDesig = m.designation?.toLowerCase().includes(q);
      const matchDept = m.department?.toLowerCase().includes(q) || m.branch?.toLowerCase().includes(q);
      if (!matchName && !matchCompany && !matchDesig && !matchDept) return false;
    }
    return true;
  });

  // Filter Students (junior students seeking mentorship)
  const studentJuniorMembers = networkMembers.filter((m) => {
    if (m.role !== "student") return false;
    if (studentSearch.trim()) {
      const q = studentSearch.toLowerCase();
      const matchName = m.name?.toLowerCase().includes(q);
      const matchDept = m.department?.toLowerCase().includes(q) || m.branch?.toLowerCase().includes(q);
      const matchSkills = (m.skills || []).some((s) => s.toLowerCase().includes(q));
      if (!matchName && !matchDept && !matchSkills) return false;
    }
    return true;
  });

  // Filter Accepted Connections (both Senior Alumni and Student Mentees)
  const acceptedConnections = networkMembers.filter((m) => m.connectionStatus === "accepted");
  const filteredConnections = acceptedConnections.filter((m) => {
    if (!connectionSearch.trim()) return true;
    const q = connectionSearch.toLowerCase();
    return (
      m.name?.toLowerCase().includes(q) ||
      m.currentCompany?.toLowerCase().includes(q) ||
      m.designation?.toLowerCase().includes(q) ||
      m.department?.toLowerCase().includes(q) ||
      m.branch?.toLowerCase().includes(q) ||
      (m.skills || []).some((s) => s.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col md:flex-row font-sans selection:bg-blue-600 selection:text-white">
      {/* ─────────────────────────────────────────────
          MOBILE TOP NAVBAR (< md screens)
          ───────────────────────────────────────────── */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-40 shadow-xs">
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
              {collegeDetails?.logo ? (
                <img
                  src={getMediaUrl(collegeDetails.logo)}
                  alt={collegeDetails.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Building2 className="w-4 h-4 text-blue-600" />
              )}
            </div>
            <span className="font-serif font-bold text-sm text-slate-900 truncate max-w-[170px]">
              {collegeDetails?.name || "Campus Connect"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Notification Bell in Mobile Header */}
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl text-slate-600 hover:text-blue-600 hover:bg-slate-100 transition"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse" />
            )}
          </button>

          {/* Clean Profile Avatar in Mobile Header */}
          <button
            onClick={() => setActiveTab("settings")}
            className="w-9 h-9 rounded-full bg-blue-600 hover:ring-2 hover:ring-blue-400 flex items-center justify-center font-bold text-white text-xs overflow-hidden cursor-pointer shadow-xs transition aspect-square"
            title="Settings & Profile"
          >
            {profile?.profileImage ? (
              <img
                src={getMediaUrl(profile.profileImage)}
                alt={profile.name}
                className="w-full h-full object-cover aspect-square"
              />
            ) : (
              <span>{profile?.name?.[0]?.toUpperCase() || "A"}</span>
            )}
          </button>
        </div>
      </div>

      {/* ─────────────────────────────────────────────
          MOBILE DRAWER OVERLAY
          ───────────────────────────────────────────── */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 md:hidden transition-opacity"
        />
      )}

      {/* ─────────────────────────────────────────────
          SIDEBAR NAVIGATION (Matching Soft Light Blue Theme)
          ───────────────────────────────────────────── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-blue-50/90 via-sky-50/50 to-blue-50/80 border-r border-blue-200/80 text-slate-700 flex flex-col justify-between p-4 transform transition-transform duration-300 ease-in-out md:static md:translate-x-0 md:w-64 md:h-screen md:sticky md:top-0 flex-shrink-0 backdrop-blur-md shadow-xs ${
          mobileMenuOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <div>
          {/* Header Brand */}
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-blue-100 md:border-none md:pb-0 md:mb-5">
            <div
              onClick={() => {
                navigate(`/college/${collegeCode}`);
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/80 border border-blue-200/90 cursor-pointer hover:border-blue-400 hover:shadow-xs transition w-full group backdrop-blur-xs"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center font-bold text-blue-600 overflow-hidden shadow-2xs group-hover:scale-105 transition flex-shrink-0">
                {collegeDetails?.logo ? (
                  <img
                    src={getMediaUrl(collegeDetails.logo)}
                    alt={collegeDetails.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Building2 className="w-5 h-5 text-blue-600" />
                )}
              </div>
              <div className="min-w-0">
                <div className="font-serif font-bold text-sm text-slate-900 truncate">
                  {collegeDetails?.name || "Campus Connect"}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-blue-100 text-blue-800 font-bold border border-blue-200">
                    ALUMNI • {collegeCode?.toUpperCase()}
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

          {/* Streamlined Core Navigation */}
          <div className="space-y-1">
            <span className="px-3 text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-2 block">
              Alumni Workspace
            </span>

            {[
              { id: "feed", label: "Campus & Network Feed", icon: Sparkles },
              {
                id: "connections",
                label: "My Connections",
                icon: UserCheck,
                badge: acceptedConnections.length > 0 ? acceptedConnections.length : null,
              },
              {
                id: "seniors",
                label: "Senior Alumni",
                icon: Award,
              },
              {
                id: "mentorship",
                label: "Student Mentorship",
                icon: GraduationCap,
              },
              {
                id: "jobs",
                label: "Jobs & Career Alerts",
                icon: Briefcase,
              },
              {
                id: "messages",
                label: "Messages & Chats",
                icon: MessageSquare,
                badge: unreadMessagesCount > 0 ? unreadMessagesCount : null,
              },
              { id: "settings", label: "Settings & Profile", icon: Settings },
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
                      ? "bg-blue-600 text-white font-bold shadow-md shadow-blue-600/25"
                      : "text-slate-700 hover:text-blue-700 hover:bg-blue-100/70"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge !== null && item.badge !== undefined && (
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-blue-100 text-blue-700 border border-blue-200"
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
        <div className="border-t border-blue-200/80 pt-3 mt-3 space-y-2">
          <div
            onClick={() => setActiveTab("settings")}
            className="flex items-center gap-3 px-2 mb-1.5 cursor-pointer hover:bg-blue-100/60 p-2 rounded-2xl transition border border-transparent hover:border-blue-200"
            title="Open Settings & Profile"
          >
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-xs overflow-hidden flex-shrink-0 shadow-2xs aspect-square">
              {profile?.profileImage ? (
                <img
                  src={getMediaUrl(profile.profileImage)}
                  alt={profile.name}
                  className="w-full h-full object-cover aspect-square"
                />
              ) : (
                <span>{profile?.name?.[0]?.toUpperCase() || user?.name?.[0]?.toUpperCase() || "A"}</span>
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 truncate">
                {profile?.name || user?.name}
              </div>
              <div className="text-[10px] text-slate-500 truncate">
                {profile?.designation ? `${profile.designation}` : "Verified Alumnus"}
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="w-full flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs text-rose-600 hover:bg-rose-50 transition font-medium"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* ─────────────────────────────────────────────
          MAIN CONTENT AREA (MATCHING STUDENT DASHBOARD)
          ───────────────────────────────────────────── */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto w-full max-w-7xl mx-auto">
        {/* Top Header Card: Matching Student Dashboard with Perfectly Proportioned Avatar */}
        <div className="relative mb-6 rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-600 to-violet-700 text-white p-6 sm:p-7 shadow-lg shadow-indigo-500/10 border border-white/15">
          <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
            <div className="absolute -top-16 -right-16 w-56 h-56 bg-white/10 rounded-full blur-2xl" />
            <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-blue-400/20 rounded-full blur-2xl" />
          </div>

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
                Hi, {profile?.name || user?.name || "Alumnus"}! <span className="inline-block">👋</span>
              </h1>
              <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-xl leading-relaxed">
                Welcome to your Alumni Mentorship & Professional Portal. Connect with senior alumni, mentor students, and share job requirements directly with college.
              </p>
            </div>

            {/* Right Controls: Notification Bell + Balanced Profile Avatar */}
            <div className="flex items-center gap-2.5 relative">
              {/* Notification Bell Button */}
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2.5 sm:p-3 rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 hover:bg-white/25 text-white transition shadow-sm"
                title="Campus Notifications"
              >
                <Bell className="w-5 h-5 text-white" />
                {unreadNotificationsCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 border-2 border-indigo-900 rounded-full text-[10px] font-bold text-white flex items-center justify-center animate-pulse">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              {/* Notification Popover Dropdown */}
              {showNotifications && (
                <>
                  <div
                    onClick={() => setShowNotifications(false)}
                    className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 sm:hidden"
                  />
                  <div
                    ref={notificationsRef}
                    className="fixed inset-x-3 top-20 sm:top-16 sm:absolute sm:inset-auto sm:right-0 w-auto sm:w-96 bg-white border border-slate-200 rounded-3xl shadow-2xl p-4 sm:p-5 text-slate-800 z-50 animate-in fade-in zoom-in-95 duration-150"
                  >
                    <div className="flex items-center justify-between pb-3 mb-2.5 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                          <Bell className="w-4 h-4" />
                        </div>
                        <h4 className="font-serif font-bold text-sm text-slate-900">
                          Notifications
                        </h4>
                        {unreadNotificationsCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            {unreadNotificationsCount} new
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {unreadNotificationsCount > 0 && (
                          <button
                            onClick={handleMarkAllNotificationsAsRead}
                            className="text-[11px] font-semibold text-blue-600 hover:text-blue-800 transition px-2 py-1 rounded-lg hover:bg-blue-50"
                          >
                            Mark all read
                          </button>
                        )}
                        <button
                          onClick={() => setShowNotifications(false)}
                          className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
                          title="Close"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="max-h-[60vh] sm:max-h-80 overflow-y-auto space-y-2 pr-1">
                      {allNotifications.length > 0 ? (
                        allNotifications.map((n) => {
                          const isRead = readNotificationIds.has(n.id);
                          return (
                            <div
                              key={n.id}
                              onClick={() => handleNotificationClick(n)}
                              className={`p-3 rounded-2xl border transition cursor-pointer flex items-start gap-3 ${
                                isRead
                                  ? "bg-slate-50/70 border-slate-150 hover:bg-slate-100/80"
                                  : "bg-blue-50/80 border-blue-200 hover:bg-blue-100/80 shadow-2xs"
                              }`}
                            >
                              <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center flex-shrink-0 text-blue-600 font-bold overflow-hidden shadow-2xs">
                                {n.type === "request" ? (
                                  <UserPlus className="w-4 h-4 text-emerald-600" />
                                ) : n.type === "message" ? (
                                  <MessageSquare className="w-4 h-4 text-blue-600" />
                                ) : n.type === "post" ? (
                                  <Sparkles className="w-4 h-4 text-indigo-600" />
                                ) : (
                                  <Bell className="w-4 h-4 text-amber-600" />
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <h5 className="font-bold text-xs text-slate-900 truncate">
                                    {n.title}
                                  </h5>
                                  <span className="text-[10px] text-slate-400 font-mono flex-shrink-0">
                                    {formatTimeAgo(n.time)}
                                  </span>
                                </div>
                                <p className="text-[11px] text-slate-600 line-clamp-2 mt-0.5">
                                  {n.subtitle}
                                </p>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="py-10 text-center text-xs text-slate-400">
                          <Sparkles className="w-7 h-7 text-blue-400 mx-auto mb-2" />
                          <span className="font-medium text-slate-600 block">All caught up!</span>
                          <span className="text-[11px] text-slate-400">No new alerts at this time.</span>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* CLEAN CIRCULAR PROFILE AVATAR (NO STATUS RING, NO GREEN DOT) */}
              <button
                onClick={() => setActiveTab("settings")}
                className="relative group rounded-full overflow-hidden transition shadow-sm flex-shrink-0 focus:outline-hidden"
                title="Settings & Profile"
              >
                <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/20 backdrop-blur-md border border-white/40 flex items-center justify-center font-bold text-white overflow-hidden transition aspect-square hover:border-white shadow-xs">
                  {profile?.profileImage ? (
                    <img
                      src={getMediaUrl(profile.profileImage)}
                      alt={profile.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition aspect-square"
                    />
                  ) : (
                    <span className="text-sm font-bold text-white">
                      {profile?.name?.[0]?.toUpperCase() || user?.name?.[0]?.toUpperCase() || "A"}
                    </span>
                  )}
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Global Notifications / Alerts */}
        {notification && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-3 shadow-xs animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <span className="font-medium">{notification}</span>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-center gap-3 shadow-xs animate-in fade-in">
            <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB 1: CAMPUS FEED & COMMUNITY POSTS
            ═════════════════════════════════════════════ */}
        {activeTab === "feed" && (
          <div className="space-y-6">
            {/* Dual Stream Tabs: From College vs Your Network */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
              <div className="flex border-b border-slate-200 px-3 sm:px-6">
                <button
                  onClick={() => setFeedStream("network")}
                  className={`py-3.5 px-4 sm:px-6 text-xs sm:text-sm font-bold transition flex items-center gap-2 border-b-2 cursor-pointer ${
                    feedStream === "network"
                      ? "text-blue-600 border-blue-600 bg-blue-50/40"
                      : "text-slate-500 border-transparent hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Sparkles className={`w-4 h-4 ${feedStream === "network" ? "text-blue-600" : "text-slate-400"}`} />
                  <span>Your Network</span>
                </button>

                <button
                  onClick={() => setFeedStream("college")}
                  className={`py-3.5 px-4 sm:px-6 text-xs sm:text-sm font-bold transition flex items-center gap-2 border-b-2 cursor-pointer ${
                    feedStream === "college"
                      ? "text-blue-600 border-blue-600 bg-blue-50/40"
                      : "text-slate-500 border-transparent hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Building2 className={`w-4 h-4 ${feedStream === "college" ? "text-blue-600" : "text-slate-400"}`} />
                  <span>From College</span>
                </button>
              </div>
            </div>

            {feedStream === "network" ? (
              <div className="space-y-6">
                {/* Post Creation Box */}
                <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0 overflow-hidden aspect-square">
                      {profile?.profileImage ? (
                        <img
                          src={getMediaUrl(profile.profileImage)}
                          alt={profile.name}
                          className="w-full h-full object-cover aspect-square"
                        />
                      ) : (
                        <span>{profile?.name?.[0]?.toUpperCase() || "A"}</span>
                      )}
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-sm text-slate-900">
                        Share advice, career updates, or guidance
                      </h4>
                      <p className="text-[11px] text-slate-400">
                        Visible to all verified students and alumni in your college network
                      </p>
                    </div>
                  </div>

                  <form onSubmit={handleCreatePost}>
                    <textarea
                      rows={3}
                      value={postText}
                      onChange={(e) => setPostText(e.target.value)}
                      placeholder="What career insights, industry trends, or mentorship tips would you like to share today?"
                      className="w-full p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition resize-none"
                    />

                    {postImage && (
                      <div className="relative mt-2 rounded-2xl overflow-hidden border border-slate-200 max-h-48 w-fit">
                        <img
                          src={getMediaUrl(postImage)}
                          alt="Post Preview"
                          className="object-cover max-h-48"
                        />
                        <button
                          type="button"
                          onClick={() => setPostImage("")}
                          className="absolute top-2 right-2 p-1 bg-black/60 hover:bg-black/80 rounded-full text-white"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 mt-3 pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <select
                          value={postCategory}
                          onChange={(e) => setPostCategory(e.target.value)}
                          className="text-xs bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 font-medium text-slate-700 outline-none focus:border-blue-600"
                        >
                          <option value="Mentorship">Mentorship</option>
                          <option value="Hiring & Referral">Hiring & Referral</option>
                          <option value="Career Advice">Career Advice</option>
                          <option value="General">General</option>
                        </select>

                        <label className="cursor-pointer text-xs font-semibold text-slate-600 hover:text-blue-600 flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-slate-100 transition">
                          <ImageIcon className="w-4 h-4 text-blue-600" />
                          <span>{postImageUploading ? "Uploading..." : "Add Photo"}</span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={postImageUploading}
                            onChange={handlePostImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>

                      <button
                        type="submit"
                        disabled={postSubmitting || (!postText.trim() && !postImage)}
                        className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs transition shadow-xs flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{postSubmitting ? "Sharing..." : "Post to Community"}</span>
                      </button>
                    </div>
                  </form>
                </div>

                {/* Posts Feed */}
                {networkPosts.length > 0 ? (
                  <div className="space-y-4">
                    {networkPosts.map((post) => {
                      const hasLiked = (post.likes || []).some(
                        (uid) => String(uid?._id || uid) === myUserId
                      );
                      const isAuthor =
                        String(post.authorId?._id || post.authorId) === myUserId;
                      const commentsExpanded = Boolean(expandedComments[post._id]);

                      return (
                        <div
                          key={post._id}
                          className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs hover:shadow-xs transition"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs overflow-hidden flex-shrink-0 aspect-square">
                                {post.authorImage ? (
                                  <img
                                    src={getMediaUrl(post.authorImage)}
                                    alt={post.authorName}
                                    className="w-full h-full object-cover aspect-square"
                                  />
                                ) : (
                                  <span>{post.authorName?.[0]?.toUpperCase() || "C"}</span>
                                )}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-serif font-bold text-sm text-slate-900">
                                    {post.authorName}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase font-mono">
                                    {post.authorRole === "college_admin"
                                      ? "Official College"
                                      : post.authorRole === "alumni"
                                      ? "Alumnus"
                                      : "Student"}
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-400">
                                  {formatTimeAgo(post.createdAt)} • {post.category || "General"}
                                </div>
                              </div>
                            </div>

                            {isAuthor && (
                              <button
                                onClick={() => handleDeletePost(post._id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                                title="Delete Post"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>

                          <p className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line mb-3">
                            {post.content}
                          </p>

                          {post.image && (
                            <div
                              onClick={() => setSelectedFullImage(getMediaUrl(post.image))}
                              className="mb-4 rounded-2xl overflow-hidden border border-slate-200 bg-slate-900/5 max-h-[360px] flex items-center justify-center p-2 relative group/img cursor-zoom-in"
                              title="Click to view full image"
                            >
                              <img
                                src={getMediaUrl(post.image)}
                                alt="Post media"
                                className="w-full h-auto max-h-[340px] object-contain block mx-auto rounded-xl transition-transform group-hover/img:scale-[1.02]"
                                loading="lazy"
                              />
                              <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-black/70 text-white text-[10px] font-semibold flex items-center gap-1 backdrop-blur-xs opacity-0 group-hover/img:opacity-100 transition-opacity">
                                <Eye className="w-3 h-3" />
                                <span>View Full</span>
                              </div>
                            </div>
                          )}

                          <div className="flex items-center gap-6 pt-3 border-t border-slate-100 text-xs text-slate-600 font-semibold">
                            <button
                              onClick={() => handleLikePost(post._id)}
                              className={`flex items-center gap-1.5 transition ${
                                hasLiked ? "text-blue-600 font-bold" : "hover:text-blue-600"
                              }`}
                            >
                              <ThumbsUp className={`w-4 h-4 ${hasLiked ? "fill-blue-600" : ""}`} />
                              <span>{post.likesCount || (post.likes || []).length || 0} Likes</span>
                            </button>

                            <button
                              onClick={() =>
                                setExpandedComments((prev) => ({
                                  ...prev,
                                  [post._id]: !prev[post._id],
                                }))
                              }
                              className="flex items-center gap-1.5 hover:text-blue-600 transition"
                            >
                              <MessageSquare className="w-4 h-4" />
                              <span>{(post.comments || []).length} Comments</span>
                            </button>
                          </div>

                          {commentsExpanded && (
                            <div className="mt-4 pt-3 border-t border-slate-100 space-y-3">
                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={commentInputs[post._id] || ""}
                                  onChange={(e) =>
                                    setCommentInputs((prev) => ({
                                      ...prev,
                                      [post._id]: e.target.value,
                                    }))
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") handleAddComment(post._id);
                                  }}
                                  placeholder="Write a constructive comment..."
                                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none transition"
                                />
                                <button
                                  type="button"
                                  onClick={() => handleAddComment(post._id)}
                                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-xs"
                                >
                                  Comment
                                </button>
                              </div>

                              {(post.comments || []).length > 0 && (
                                <div className="space-y-2 pt-2">
                                  {post.comments.map((c, i) => (
                                    <div
                                      key={i}
                                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                                    >
                                      <div className="flex items-center justify-between font-bold text-slate-900 mb-0.5">
                                        <span>{c.authorName || "Member"}</span>
                                        <span className="text-[10px] text-slate-400 font-normal">
                                          {formatTimeAgo(c.createdAt)}
                                        </span>
                                      </div>
                                      <p className="text-slate-700">{c.text}</p>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-white p-10 rounded-3xl border border-slate-200 text-center">
                    <Sparkles className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                    <h4 className="font-serif font-bold text-sm text-slate-900">
                      No network posts yet
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      Be the first to share an update, advice, or referral opportunity with campus students!
                    </p>
                  </div>
                )}
              </div>
            ) : (
              /* College Feed Stream (Jobs, Notices & Events) */
              <div className="space-y-6">
                {/* Sub-Filter Controls */}
                {/* Sub-Filter Controls (Academic Notices Completely Removed for Alumni) */}
                <div className="flex flex-wrap items-center gap-2 pb-1 border-b border-slate-200">
                  <button
                    onClick={() => setCollegeFeedFilter("all")}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                      collegeFeedFilter === "all"
                        ? "bg-blue-600 text-white shadow-xs"
                        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    All College Updates
                  </button>
                  <button
                    onClick={() => setCollegeFeedFilter("opportunities")}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      collegeFeedFilter === "opportunities"
                        ? "bg-blue-600 text-white shadow-xs"
                        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Career Opportunities & Alerts</span>
                  </button>
                  <button
                    onClick={() => setCollegeFeedFilter("events")}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                      collegeFeedFilter === "events"
                        ? "bg-blue-600 text-white shadow-xs"
                        : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Campus Events & Reunions</span>
                  </button>
                </div>

                {/* 1. Career Opportunities & Alerts in Feed (Arranged Vertically One-by-One with Full Image) */}
                {(collegeFeedFilter === "all" || collegeFeedFilter === "opportunities") && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-serif font-bold text-sm text-slate-900 flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-blue-600" />
                        <span>Jobs & Career Opportunities</span>
                      </h4>
                      <button
                        onClick={() => setActiveTab("jobs")}
                        className="text-xs font-bold text-blue-600 hover:text-blue-800 transition flex items-center gap-1 cursor-pointer"
                      >
                        <span>Open Jobs Board</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {opportunities.length > 0 ? (
                      <div className="space-y-4 flex flex-col">
                        {opportunities.slice(0, 6).map((opp) => {
                          const isForAlumni = opp.targetAudience === "alumni_seniors";
                          return (
                            <div
                              key={opp._id}
                              className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-slate-300 shadow-xs hover:shadow-md transition flex flex-col justify-between group"
                            >
                              <div>
                                <div className="flex flex-wrap items-center gap-1.5 mb-2">
                                  {isForAlumni ? (
                                    <span className="whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 inline-flex items-center gap-1">
                                      <Award className="w-3 h-3 text-purple-600" />
                                      <span>For Alumni & Seniors</span>
                                    </span>
                                  ) : (
                                    <span className="whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 inline-flex items-center gap-1">
                                      <GraduationCap className="w-3 h-3 text-blue-600" />
                                      <span>For Campus Students</span>
                                    </span>
                                  )}
                                  {opp.experienceRequired && (
                                    <span className="whitespace-nowrap px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1">
                                      <Clock className="w-3 h-3 text-amber-600" />
                                      <span>Exp: {opp.experienceRequired}</span>
                                    </span>
                                  )}
                                  <span className="whitespace-nowrap px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600 capitalize">
                                    {opp.workMode || "Remote"}
                                  </span>
                                </div>

                                <h4 className="font-serif font-bold text-base text-slate-900 mt-1">
                                  {opp.title}
                                </h4>
                                <div className="text-xs text-slate-600 font-semibold mt-0.5 flex items-center gap-1.5">
                                  <Building2 className="w-3.5 h-3.5 text-blue-600" />
                                  <span>{opp.company}</span>
                                  <span className="text-slate-300">•</span>
                                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                  <span>{opp.location || "Remote"}</span>
                                </div>

                                {opp.stipendOrSalary && (
                                  <div className="text-xs font-mono font-bold text-emerald-700 mt-2 bg-emerald-50 px-2.5 py-1 rounded-lg w-fit border border-emerald-200 inline-flex items-center gap-1">
                                    <IndianRupee className="w-3 h-3 text-emerald-600" />
                                    <span>{opp.stipendOrSalary}</span>
                                  </div>
                                )}

                                {/* Poster Image Display with Click-to-Zoom */}
                                {opp.posterImage && (
                                  <div
                                    onClick={() => setSelectedFullImage(getMediaUrl(opp.posterImage))}
                                    className="my-3 rounded-2xl overflow-hidden border border-slate-200 bg-slate-900/5 max-h-[340px] flex items-center justify-center p-2 relative group/img cursor-zoom-in"
                                    title="Click to view full image"
                                  >
                                    <img
                                      src={getMediaUrl(opp.posterImage)}
                                      alt={opp.title}
                                      className="w-full h-auto max-h-[320px] object-contain block mx-auto rounded-xl transition-transform group-hover/img:scale-[1.02]"
                                      loading="lazy"
                                    />
                                    <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-black/70 text-white text-[10px] font-semibold flex items-center gap-1 backdrop-blur-xs opacity-0 group-hover/img:opacity-100 transition-opacity">
                                      <Eye className="w-3 h-3" />
                                      <span>View Full</span>
                                    </div>
                                  </div>
                                )}

                                <p className="text-xs text-slate-600 mt-2.5 line-clamp-3 leading-relaxed whitespace-pre-line">
                                  {opp.description}
                                </p>
                              </div>

                              <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                                <span className="text-[10px] text-slate-400">
                                  {formatTimeAgo(opp.createdAt)}
                                </span>
                                {opp.applyUrl ? (
                                  <a
                                    href={opp.applyUrl.startsWith("http") ? opp.applyUrl : `https://${opp.applyUrl}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
                                  >
                                    <span>Apply Now</span>
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                ) : (
                                  <span className="text-xs font-bold text-blue-600">
                                    Campus Referral
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center text-xs text-slate-400">
                        No career opportunities currently listed.
                      </div>
                    )}
                  </div>
                )}

                {/* 2. Campus Events in Feed (Arranged Vertically One-by-One with Full Image) */}
                {(collegeFeedFilter === "all" || collegeFeedFilter === "events") && campusEvents.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-serif font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <span>Campus Events & Reunions</span>
                    </h4>
                    <div className="space-y-4 flex flex-col">
                      {campusEvents.map((ev) => (
                        <div
                          key={ev._id}
                          className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-slate-300 shadow-xs hover:shadow-md transition group"
                        >
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase font-mono">
                              {ev.category || "EVENT"}
                            </span>
                            <span className="text-[11px] text-slate-500 font-semibold">
                              📅 {new Date(ev.date).toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}
                            </span>
                          </div>

                          <h4 className="font-serif font-bold text-base text-slate-900 mt-1">
                            {ev.title}
                          </h4>

                          {/* Event Cover Image with Click-to-Zoom */}
                          {ev.coverImage && (
                            <div
                              onClick={() => setSelectedFullImage(getMediaUrl(ev.coverImage))}
                              className="my-3 rounded-2xl overflow-hidden border border-slate-200 bg-slate-900/5 max-h-[340px] flex items-center justify-center p-2 relative group/img cursor-zoom-in"
                              title="Click to view full image"
                            >
                              <img
                                src={getMediaUrl(ev.coverImage)}
                                alt={ev.title}
                                className="w-full h-auto max-h-[320px] object-contain block mx-auto rounded-xl transition-transform group-hover/img:scale-[1.02]"
                                loading="lazy"
                              />
                              <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-black/70 text-white text-[10px] font-semibold flex items-center gap-1 backdrop-blur-xs opacity-0 group-hover/img:opacity-100 transition-opacity">
                                <Eye className="w-3 h-3" />
                                <span>View Full</span>
                              </div>
                            </div>
                          )}

                          <p className="text-xs text-slate-600 mt-2 leading-relaxed whitespace-pre-line">
                            {ev.description}
                          </p>

                          <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 font-semibold flex items-center justify-between">
                            <span>📍 Venue: {ev.venue || "Campus"}</span>
                            {ev.virtualLink && (
                              <a
                                href={ev.virtualLink.startsWith("http") ? ev.virtualLink : `https://${ev.virtualLink}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-blue-600 hover:underline flex items-center gap-1 font-bold text-xs"
                              >
                                <span>Join Online Meeting</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Official College Broadcasts / Posts in Feed (Vertically One-by-One with Full Image) */}
                {networkPosts.filter((p) => p.authorRole === "college_admin").length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-serif font-bold text-sm text-slate-900 flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-blue-600" />
                      <span>Official College Announcements & Posts</span>
                    </h4>
                    <div className="space-y-4 flex flex-col">
                      {networkPosts
                        .filter((p) => p.authorRole === "college_admin")
                        .map((post) => (
                          <div
                            key={post._id}
                            className="bg-white p-5 rounded-3xl border border-blue-200 shadow-2xs hover:shadow-xs transition"
                          >
                            <div className="flex items-center gap-3 mb-3">
                              <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs">
                                <Building2 className="w-5 h-5 text-white" />
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-serif font-bold text-sm text-slate-900">
                                    {post.authorName || "College Administration"}
                                  </span>
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase font-mono">
                                    Official College
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-400">
                                  {formatTimeAgo(post.createdAt)} • {post.category || "Announcement"}
                                </div>
                              </div>
                            </div>

                            <p className="text-xs sm:text-sm text-slate-800 leading-relaxed whitespace-pre-line mb-3">
                              {post.content}
                            </p>

                            {post.image && (
                              <div
                                onClick={() => setSelectedFullImage(getMediaUrl(post.image))}
                                className="mb-4 rounded-2xl overflow-hidden border border-slate-200 bg-slate-900/5 max-h-[360px] flex items-center justify-center p-2 relative group/img cursor-zoom-in"
                                title="Click to view full image"
                              >
                                <img
                                  src={getMediaUrl(post.image)}
                                  alt="College Announcement media"
                                  className="w-full h-auto max-h-[340px] object-contain block mx-auto rounded-xl transition-transform group-hover/img:scale-[1.02]"
                                  loading="lazy"
                                />
                                <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-black/70 text-white text-[10px] font-semibold flex items-center gap-1 backdrop-blur-xs opacity-0 group-hover/img:opacity-100 transition-opacity">
                                  <Eye className="w-3 h-3" />
                                  <span>View Full</span>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB: MY CONNECTIONS (ACCEPTED NETWORK)
            ═════════════════════════════════════════════ */}
        {activeTab === "connections" && (
          <div className="space-y-6">
            <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif font-bold text-xl sm:text-2xl text-slate-900 flex items-center gap-2">
                    <UserCheck className="w-6 h-6 text-blue-600" />
                    <span>My Connections</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    All fellow alumni and student mentees who have accepted your connection requests.
                  </p>
                </div>
                <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1.5 font-mono">
                  <Check className="w-3.5 h-3.5 text-blue-600" />
                  <span>{acceptedConnections.length} Connected</span>
                </span>
              </div>

              {/* Search Bar for Connections */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={connectionSearch}
                  onChange={(e) => setConnectionSearch(e.target.value)}
                  placeholder="Search connections by name, company, designation, department, or skills..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none transition"
                />
              </div>
            </div>

            {filteredConnections.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredConnections.map((member) => (
                  <div
                    key={member._id}
                    className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs hover:shadow-md hover:border-blue-300 transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm overflow-hidden flex-shrink-0 shadow-2xs aspect-square">
                          {member.profileImage ? (
                            <img
                              src={getMediaUrl(member.profileImage)}
                              alt={member.name}
                              className="w-full h-full object-cover aspect-square"
                            />
                          ) : (
                            <span>{member.name?.[0]?.toUpperCase() || "U"}</span>
                          )}
                        </div>

                        <span className="whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span>Connected</span>
                        </span>
                      </div>

                      <h4 className="font-serif font-bold text-sm text-slate-900 truncate">
                        {member.name}
                      </h4>

                      <div className="text-xs text-slate-600 font-medium mt-0.5 truncate">
                        {member.role === "alumni"
                          ? member.designation && member.currentCompany
                            ? `${member.designation} at ${member.currentCompany}`
                            : member.currentCompany || member.department || "Senior Professional"
                          : `Student Mentee • ${member.department || member.branch || "Campus Junior"}`}
                      </div>

                      <div className="text-[11px] text-blue-600 font-semibold mt-1">
                        {member.role === "alumni"
                          ? `Class of ${member.passingYear || "Alumni"}`
                          : `Admission Year ${member.admissionYear || "Junior"}`}
                      </div>

                      {member.bio && (
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-2 leading-relaxed">
                          {member.bio}
                        </p>
                      )}

                      {(member.skills || []).length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2.5">
                          {member.skills.slice(0, 3).map((skill, sIdx) => (
                            <span
                              key={sIdx}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                      <button
                        onClick={() => setSelectedMemberId(member._id)}
                        className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition border border-slate-200 cursor-pointer"
                      >
                        Profile
                      </button>

                      <button
                        onClick={() => setChatRecipientId(member._id)}
                        className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Message</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center shadow-xs">
                <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h4 className="font-serif font-bold text-sm text-slate-900">
                  {connectionSearch.trim() ? "No matching connections found" : "No connections yet"}
                </h4>
                <p className="text-xs text-slate-500 mt-1 mb-5 max-w-sm mx-auto">
                  {connectionSearch.trim()
                    ? "Try adjusting your search query."
                    : "Connect with senior alumni or student juniors looking for mentorship. Accepted connections will appear right here!"}
                </p>
                {!connectionSearch.trim() && (
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      onClick={() => setActiveTab("seniors")}
                      className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Browse Senior Alumni</span>
                    </button>
                    <button
                      onClick={() => setActiveTab("mentorship")}
                      className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>Browse Student Juniors</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB 2: SENIOR ALUMNI DIRECTORY
            ═════════════════════════════════════════════ */}
        {activeTab === "seniors" && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div>
                <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
                  <Award className="w-5 h-5 text-blue-600" /> Senior Alumni Mentors Network
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Connect with fellow alumni mentors from senior batches for peer guidance, industry insights, and career growth.
                </p>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={seniorSearch}
                  onChange={(e) => setSeniorSearch(e.target.value)}
                  placeholder="Search senior alumni by name, company, designation, or branch..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none transition"
                />
              </div>
            </div>

            {/* Incoming Connection Requests Banner for Alumni */}
            {pendingRequests.length > 0 && (
              <div className="bg-gradient-to-r from-blue-50/90 via-sky-50/70 to-indigo-50/80 p-5 rounded-3xl border border-blue-200 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-serif font-bold text-sm text-slate-900 flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-blue-600" />
                    <span>Incoming Connection Requests</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white font-mono">
                      {pendingRequests.length}
                    </span>
                  </h4>
                  <span className="text-[11px] text-slate-500">Accept requests to unlock direct chat</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {pendingRequests.map((req) => {
                    const sender = req.requesterId;
                    if (!sender) return null;
                    return (
                      <div
                        key={req._id}
                        className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0 overflow-hidden aspect-square">
                            {sender.profileImage ? (
                              <img
                                src={getMediaUrl(sender.profileImage)}
                                alt={sender.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span>{sender.name?.[0]?.toUpperCase() || "U"}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <h5 className="font-bold text-xs text-slate-900 truncate">
                              {sender.name}
                            </h5>
                            <p className="text-[10px] text-slate-500 truncate">
                              {sender.role === "alumni"
                                ? `${sender.designation || "Alumnus"} ${sender.currentCompany ? `@ ${sender.currentCompany}` : ""}`
                                : `Student • ${sender.department || "Junior"}`}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            onClick={() => handleRespondConnection(req._id, "accepted")}
                            className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1 cursor-pointer"
                            title="Accept Connection"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Accept</span>
                          </button>
                          <button
                            onClick={() => handleRespondConnection(req._id, "rejected")}
                            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition cursor-pointer"
                            title="Ignore Request"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {seniorAlumniMembers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {seniorAlumniMembers.map((member) => {
                  const isConnected = member.connectionStatus === "accepted";
                  const isPending = member.connectionStatus === "pending";
                  const isIncomingPending = member.connectionStatus === "incoming_pending";

                  return (
                    <div
                      key={member._id}
                      className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs hover:shadow-md transition flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm overflow-hidden flex-shrink-0 shadow-2xs aspect-square">
                            {member.profileImage ? (
                              <img
                                src={getMediaUrl(member.profileImage)}
                                alt={member.name}
                                className="w-full h-full object-cover aspect-square"
                              />
                            ) : (
                              <span>{member.name?.[0]?.toUpperCase() || "A"}</span>
                            )}
                          </div>

                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono bg-indigo-50 text-indigo-700 border border-indigo-200">
                            Batch of {member.passingYear || "Alumnus"}
                          </span>
                        </div>

                        <h4 className="font-serif font-bold text-sm text-slate-900 truncate">
                          {member.name}
                        </h4>

                        <div className="text-xs text-slate-600 font-medium mt-0.5 truncate">
                          {member.designation && member.currentCompany
                            ? `${member.designation} at ${member.currentCompany}`
                            : member.currentCompany || member.department || "Senior Professional"}
                        </div>

                        {member.bio && (
                          <p className="text-[11px] text-slate-500 line-clamp-2 mt-2 leading-relaxed">
                            {member.bio}
                          </p>
                        )}
                      </div>

                      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                        <button
                          onClick={() => setSelectedMemberId(member._id)}
                          className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition border border-slate-200 cursor-pointer"
                        >
                          Profile
                        </button>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            onClick={() => setChatRecipientId(member._id)}
                            className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs flex items-center gap-1.5 transition shadow-2xs cursor-pointer"
                            title="Direct Message"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                            <span>Message</span>
                          </button>

                          {isConnected ? (
                            <span className="px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Connected</span>
                            </span>
                          ) : isIncomingPending ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleRespondConnection(member.connectionId, "accepted")}
                                className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1 cursor-pointer"
                                title="Accept Connection"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Accept</span>
                              </button>
                              <button
                                onClick={() => handleRespondConnection(member.connectionId, "rejected")}
                                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition cursor-pointer"
                                title="Ignore Request"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : isPending ? (
                            <span className="px-2.5 py-1.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              <span>Pending</span>
                            </span>
                          ) : (
                            <button
                              onClick={() => handleSendConnection(member._id)}
                              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1 cursor-pointer"
                            >
                              <UserPlus className="w-3.5 h-3.5" />
                              <span>Connect</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center">
                <Award className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <h4 className="font-serif font-bold text-sm text-slate-900">
                  No senior alumni found
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Try adjusting your search query.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB 3: STUDENT MENTORSHIP
            ═════════════════════════════════════════════ */}
        {activeTab === "mentorship" && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div>
                <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-blue-600" /> Student Juniors & Mentorship
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Browse enrolled college students, offer career guidance, resume feedback, and connect with prospective candidates.
                </p>
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  placeholder="Search students by name, department, or technical skills..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none transition"
                />
              </div>
            </div>

            {/* Incoming Connection Requests Banner in Mentorship Tab */}
            {pendingRequests.length > 0 && (
              <div className="bg-gradient-to-r from-blue-50 via-indigo-50 to-purple-50 p-5 rounded-3xl border border-blue-200 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <UserPlus className="w-5 h-5 text-blue-600" />
                    <h4 className="font-serif font-bold text-sm text-slate-900">
                      Incoming Connection Requests ({pendingRequests.length})
                    </h4>
                  </div>
                  <span className="text-[11px] font-medium text-slate-500">
                    Accept to unlock direct mentorship & 1-on-1 messaging
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {pendingRequests.map((req) => {
                    const sender = req.sender || {};
                    return (
                      <div
                        key={req._id}
                        className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center justify-center overflow-hidden flex-shrink-0">
                            {sender.profileImage ? (
                              <img
                                src={getMediaUrl(sender.profileImage)}
                                alt={sender.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span>{sender.name?.[0]?.toUpperCase() || "U"}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <h5 className="font-bold text-xs text-slate-900 truncate">
                              {sender.name}
                            </h5>
                            <p className="text-[10px] text-slate-500 truncate">
                              {sender.role === "alumni"
                                ? `${sender.designation || "Alumnus"} ${sender.currentCompany ? `@ ${sender.currentCompany}` : ""}`
                                : `Student • ${sender.department || "Junior"}`}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            onClick={() => handleRespondConnection(req._id, "accepted")}
                            className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1 cursor-pointer"
                            title="Accept Connection"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Accept</span>
                          </button>
                          <button
                            onClick={() => handleRespondConnection(req._id, "rejected")}
                            className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition cursor-pointer"
                            title="Ignore Request"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {studentJuniorMembers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {studentJuniorMembers.map((member) => {
                  const isConnected = member.connectionStatus === "accepted";
                  const isPending = member.connectionStatus === "pending";
                  const isIncomingPending = member.connectionStatus === "incoming_pending";

                  return (
                    <div
                      key={member._id}
                      className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs hover:shadow-md transition flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm overflow-hidden flex-shrink-0 shadow-2xs aspect-square">
                            {member.profileImage ? (
                              <img
                                src={getMediaUrl(member.profileImage)}
                                alt={member.name}
                                className="w-full h-full object-cover aspect-square"
                              />
                            ) : (
                              <span>{member.name?.[0]?.toUpperCase() || "S"}</span>
                            )}
                          </div>

                          <span className="whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono bg-blue-50 text-blue-700 border border-blue-200">
                            <GraduationCap className="w-3 h-3 text-blue-600" />
                            <span>Student Junior</span>
                          </span>
                        </div>

                        <h4 className="font-serif font-bold text-sm text-slate-900 truncate">
                          {member.name}
                        </h4>

                        <div className="text-xs text-slate-600 font-medium mt-0.5 truncate">
                          {member.department || member.branch || "Campus Student"}
                        </div>

                        {(member.skills || []).length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2.5">
                            {member.skills.slice(0, 3).map((skill, sIdx) => (
                              <span
                                key={sIdx}
                                className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[10px] font-medium"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                        <button
                          onClick={() => setSelectedMemberId(member._id)}
                          className="px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition border border-slate-200 cursor-pointer"
                        >
                          View Student Profile
                        </button>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          <button
                            onClick={() => setChatRecipientId(member._id)}
                            className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs flex items-center gap-1.5 transition shadow-2xs cursor-pointer"
                            title="Direct Message"
                          >
                            <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                            <span>Message</span>
                          </button>

                          {isConnected ? (
                            <span className="px-2.5 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Connected</span>
                            </span>
                          ) : isIncomingPending ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleRespondConnection(member.connectionId, "accepted")}
                                className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1 cursor-pointer"
                                title="Accept Connection"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Accept</span>
                              </button>
                              <button
                                onClick={() => handleRespondConnection(member.connectionId, "rejected")}
                                className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition cursor-pointer"
                                title="Ignore Request"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : isPending ? (
                            <span className="px-2.5 py-1.5 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              <span>Request Sent</span>
                            </span>
                          ) : (
                            <button
                              onClick={() => handleSendConnection(member._id)}
                              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1 cursor-pointer"
                            >
                              <UserPlus className="w-3.5 h-3.5" />
                              <span>Mentor / Connect</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center">
                <GraduationCap className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <h4 className="font-serif font-bold text-sm text-slate-900">
                  No students found
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Try adjusting your search criteria.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB 4: MESSAGES & CHATS
            ═════════════════════════════════════════════ */}
        {activeTab === "messages" && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-blue-600" /> Messages & Mentorship Chats
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Direct communication with students and senior alumni in your institution.
                  </p>
                </div>

                {unreadMessagesCount > 0 && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-600 border border-rose-200">
                    {unreadMessagesCount} unread message{unreadMessagesCount > 1 ? "s" : ""}
                  </span>
                )}
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={conversationsSearch}
                  onChange={(e) => setConversationsSearch(e.target.value)}
                  placeholder="Search conversations by name..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none transition"
                />
              </div>
            </div>

            {conversations.length > 0 ? (
              <div className="space-y-2">
                {conversations
                  .filter((c) =>
                    conversationsSearch.trim()
                      ? c.user?.name?.toLowerCase().includes(conversationsSearch.toLowerCase())
                      : true
                  )
                  .map((c) => (
                    <div
                      key={c.user?._id}
                      onClick={() => setChatRecipientId(c.user?._id)}
                      className="bg-white p-4 rounded-2xl border border-slate-200 hover:border-blue-300 hover:shadow-xs transition cursor-pointer flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm overflow-hidden flex-shrink-0 aspect-square">
                          {c.user?.profileImage ? (
                            <img
                              src={getMediaUrl(c.user.profileImage)}
                              alt={c.user.name}
                              className="w-full h-full object-cover aspect-square"
                            />
                          ) : (
                            <span>{c.user?.name?.[0]?.toUpperCase() || "U"}</span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-serif font-bold text-sm text-slate-900 truncate">
                              {c.user?.name}
                            </h4>
                            <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-slate-100 text-slate-600 uppercase font-semibold">
                              {c.user?.role === "alumni" ? "Alumnus" : "Student"}
                            </span>
                          </div>

                          <p className="text-xs text-slate-600 truncate mt-0.5">
                            {c.lastMessage || "No messages yet"}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        <span className="text-[10px] font-mono text-slate-400">
                          {formatTimeAgo(c.lastMessageAt)}
                        </span>

                        {c.unreadCount > 0 && (
                          <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                            {c.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center">
                <MessageSquare className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                <h4 className="font-serif font-bold text-sm text-slate-900">
                  No active conversations yet
                </h4>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  Connect with students or senior alumni to initiate direct conversations.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB 4: JOBS & CAREER ALERTS (ALUMNI SENIORS & STUDENTS)
            ═════════════════════════════════════════════ */}
        {activeTab === "jobs" && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-blue-600" /> Jobs & Career Alerts
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Share & explore job openings for senior alumni (lateral roles) and student campus placement drives. College administration is notified via email.
                </p>
              </div>

              <button
                onClick={() => setShowJobModal(true)}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-xs flex items-center gap-2 self-start sm:self-auto cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Post Opportunity / Job Alert</span>
              </button>
            </div>

            {/* Sub-Filters: All vs For Alumni & Seniors vs For Students */}
            <div className="bg-white rounded-2xl border border-slate-200 p-2 shadow-2xs flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setJobFilter("all")}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                    jobFilter === "all"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>All Opportunities</span>
                </button>

                <button
                  onClick={() => setJobFilter("alumni_seniors")}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                    jobFilter === "alumni_seniors"
                      ? "bg-purple-600 text-white shadow-xs"
                      : "bg-purple-50/70 text-purple-700 hover:bg-purple-100/70"
                  }`}
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>For Alumni & Seniors</span>
                </button>

                <button
                  onClick={() => setJobFilter("students")}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                    jobFilter === "students"
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-blue-50/70 text-blue-700 hover:bg-blue-100/70"
                  }`}
                >
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>For Campus Students</span>
                </button>
              </div>

              <div className="text-[11px] text-slate-400 px-2 hidden sm:block">
                Showing {
                  jobFilter === "alumni_seniors"
                    ? "Senior Lateral Roles"
                    : jobFilter === "students"
                    ? "Student Placement Drives"
                    : "All Active Postings"
                }
              </div>
            </div>

            {/* Email dispatch alert banner */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50/90 via-sky-50/70 to-indigo-50/80 border border-blue-200 text-blue-900 text-xs flex items-center gap-3">
              <Mail className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <span>
                <strong>Official Placement & Career Integration:</strong> Opportunities posted here connect students with campus drives and assist fellow alumni with senior lateral referrals. College administration is also alerted via email.
              </span>
            </div>

            {(() => {
              const filteredList = opportunities.filter((opp) => {
                if (jobFilter === "alumni_seniors") return opp.targetAudience === "alumni_seniors";
                if (jobFilter === "students") return opp.targetAudience === "students" || !opp.targetAudience;
                return true;
              });

              if (filteredList.length === 0) {
                return (
                  <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center shadow-xs">
                    <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <h4 className="font-serif font-bold text-base text-slate-900">
                      No opportunities found in this category
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 mb-5 max-w-md mx-auto">
                      {jobFilter === "alumni_seniors"
                        ? "No senior or lateral job openings have been posted yet. Be the first to share an opportunity for your alumni network!"
                        : jobFilter === "students"
                        ? "No student campus drives or internships found under this filter."
                        : "No career opportunities or job alerts posted yet."}
                    </p>
                    <button
                      onClick={() => setShowJobModal(true)}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs cursor-pointer inline-flex items-center gap-2"
                    >
                      <PlusCircle className="w-4 h-4" />
                      <span>Post First Career Opportunity</span>
                    </button>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredList.map((opp) => {
                    const isMine = String(opp.postedBy?._id || opp.postedBy) === myUserId;
                    const isForAlumni = opp.targetAudience === "alumni_seniors";
                    const isForStudents = opp.targetAudience === "students";

                    return (
                      <div
                        key={opp._id}
                        className={`bg-white p-5 rounded-3xl border shadow-2xs hover:shadow-md transition flex flex-col justify-between ${
                          isForAlumni
                            ? "border-purple-200/90 hover:border-purple-300"
                            : "border-slate-200 hover:border-blue-300"
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3 mb-2.5">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {/* Audience Tag */}
                              {isForAlumni ? (
                                <span className="whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-purple-50 text-purple-700 border border-purple-200 inline-flex items-center gap-1">
                                  <Award className="w-3 h-3 text-purple-600" />
                                  <span>For Alumni & Seniors</span>
                                </span>
                              ) : isForStudents ? (
                                <span className="whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-blue-50 text-blue-700 border border-blue-200 inline-flex items-center gap-1">
                                  <GraduationCap className="w-3 h-3 text-blue-600" />
                                  <span>For Campus Students</span>
                                </span>
                              ) : (
                                <span className="whitespace-nowrap px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-teal-50 text-teal-700 border border-teal-200 inline-flex items-center gap-1">
                                  <Globe className="w-3 h-3 text-teal-600" />
                                  <span>Open to All</span>
                                </span>
                              )}

                              {/* Experience Badge */}
                              {opp.experienceRequired && (
                                <span className="whitespace-nowrap px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1">
                                  <Clock className="w-3 h-3 text-amber-600" />
                                  <span>Exp: {opp.experienceRequired}</span>
                                </span>
                              )}

                              {/* Work Mode */}
                              <span className="whitespace-nowrap px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600 capitalize">
                                {opp.workMode || "Remote"}
                              </span>
                            </div>

                            {isMine && (
                              <button
                                onClick={() => handleDeleteOpportunity(opp._id)}
                                className="text-slate-400 hover:text-rose-600 p-1 transition rounded-lg hover:bg-rose-50"
                                title="Delete Opportunity"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>

                          <h4 className="font-serif font-bold text-base text-slate-900 mt-1">
                            {opp.title}
                          </h4>

                          <div className="text-xs text-slate-600 font-semibold mt-1 flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-blue-600" />
                            <span>{opp.company}</span>
                            <span className="text-slate-300">•</span>
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>{opp.location || "Remote"}</span>
                          </div>

                          {opp.stipendOrSalary && (
                            <div className="text-xs font-mono font-bold text-emerald-700 mt-2.5 bg-emerald-50 px-2.5 py-1 rounded-lg w-fit border border-emerald-200 inline-flex items-center gap-1">
                              <IndianRupee className="w-3 h-3 text-emerald-600" />
                              <span>{opp.stipendOrSalary}</span>
                            </div>
                          )}

                          <p className="text-xs text-slate-700 mt-3 leading-relaxed line-clamp-3">
                            {opp.description}
                          </p>

                          {/* Skills tags if present */}
                          {opp.skillsRequired && opp.skillsRequired.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-3">
                              {(Array.isArray(opp.skillsRequired)
                                ? opp.skillsRequired
                                : String(opp.skillsRequired).split(",")
                              ).map((skill, sIdx) => {
                                const clean = String(skill).trim();
                                if (!clean) return null;
                                return (
                                  <span
                                    key={sIdx}
                                    className="text-[10px] px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-medium"
                                  >
                                    {clean}
                                  </span>
                                );
                              })}
                            </div>
                          )}

                          {opp.referralNotes && (
                            <div className={`mt-3 p-2.5 rounded-xl text-xs border ${
                              isForAlumni
                                ? "bg-purple-50/70 border-purple-200 text-purple-900"
                                : "bg-blue-50/70 border-blue-200 text-blue-900"
                            }`}>
                              <span className="font-bold">
                                {isForAlumni ? "Referral & Contact Notes: " : "Coordination Notes: "}
                              </span>
                              {opp.referralNotes}
                            </div>
                          )}
                        </div>

                        <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-slate-400">
                            Posted {formatTimeAgo(opp.createdAt)}
                          </span>

                          {opp.applyUrl ? (
                            <a
                              href={opp.applyUrl.startsWith("http") ? opp.applyUrl : `https://${opp.applyUrl}`}
                              target="_blank"
                              rel="noreferrer"
                              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1.5"
                            >
                              <span>Apply Link</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          ) : (
                            <span className="text-xs font-semibold text-blue-600">
                              Managed via Campus Portal
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB 6: SETTINGS & MY PROFILE
            ═════════════════════════════════════════════ */}
        {activeTab === "settings" && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div>
                <h3 className="font-serif font-bold text-base text-slate-900 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-blue-600" /> Account Settings & Profile
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Update your contact phone, professional role, LinkedIn profile, and credentials.
                </p>
              </div>

              <button
                onClick={() => setShowPasswordModal(true)}
                className="px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition border border-slate-200 flex items-center gap-1.5"
              >
                <KeyRound className="w-4 h-4 text-blue-600" />
                <span>Change Password</span>
              </button>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs">
              {/* Cover & Avatar */}
              <div className="relative mb-8">
                <div className="relative h-44 sm:h-56 rounded-2xl bg-gradient-to-r from-blue-800 via-indigo-700 to-slate-900 overflow-hidden border border-slate-200">
                  {profile?.coverImage ? (
                    <img
                      src={getMediaUrl(profile.coverImage)}
                      alt="Cover"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/40 font-serif font-bold text-lg">
                      {collegeDetails?.name || "Campus Connect Alumni Network"}
                    </div>
                  )}

                  <label className="absolute bottom-3 right-3 cursor-pointer bg-black/60 hover:bg-black/80 text-white text-xs px-3 py-1.5 rounded-xl backdrop-blur-xs flex items-center gap-1.5 transition">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{coverUploading ? "Uploading..." : "Change Banner"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={coverUploading}
                      onChange={handleCoverUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="absolute -bottom-6 left-6 flex items-end gap-3">
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white p-1 shadow-md border border-slate-200">
                    <div className="w-full h-full rounded-xl bg-blue-600 text-white flex items-center justify-center text-2xl font-bold overflow-hidden aspect-square">
                      {profile?.profileImage ? (
                        <img
                          src={getMediaUrl(profile.profileImage)}
                          alt={profile.name}
                          className="w-full h-full object-cover aspect-square"
                        />
                      ) : (
                        <span>{profile?.name?.[0]?.toUpperCase() || "A"}</span>
                      )}
                    </div>

                    <label className="absolute -bottom-1 -right-1 cursor-pointer bg-blue-600 hover:bg-blue-700 text-white p-1.5 rounded-full shadow-md transition">
                      <Upload className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        disabled={avatarUploading}
                        onChange={handleAvatarUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="mb-1 min-w-0">
                    <div className="font-serif font-bold text-base text-slate-900 truncate">
                      {profile?.name}
                    </div>
                    <div className="text-xs text-slate-500 font-mono">
                      Batch of {profile?.passingYear || "Alumni"} • {profile?.department || profile?.branch || "Graduate"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSaveProfile} className="space-y-5 pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Passing / Graduation Year *
                    </label>
                    <input
                      type="number"
                      required
                      value={profileForm.passingYear}
                      onChange={(e) => setProfileForm({ ...profileForm, passingYear: e.target.value })}
                      placeholder="e.g. 2021"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Branch / Department *
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.branch}
                      onChange={(e) =>
                        setProfileForm({
                          ...profileForm,
                          branch: e.target.value,
                          department: e.target.value,
                        })
                      }
                      placeholder="e.g. Computer Science & Engineering"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Current Company / Employer
                    </label>
                    <input
                      type="text"
                      value={profileForm.currentCompany}
                      onChange={(e) => setProfileForm({ ...profileForm, currentCompany: e.target.value })}
                      placeholder="e.g. Google, Microsoft, TCS, or Startup"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Designation / Current Role
                    </label>
                    <input
                      type="text"
                      value={profileForm.designation}
                      onChange={(e) => setProfileForm({ ...profileForm, designation: e.target.value })}
                      placeholder="e.g. Senior Software Engineer / Product Manager"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      LinkedIn Profile URL
                    </label>
                    <div className="relative">
                      <Linkedin className="w-4 h-4 text-sky-600 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="url"
                        value={profileForm.linkedinUrl}
                        onChange={(e) => setProfileForm({ ...profileForm, linkedinUrl: e.target.value })}
                        placeholder="https://linkedin.com/in/yourname"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none transition"
                      />
                    </div>
                  </div>

                  {/* MOBILE NUMBER - Shared with College Admin */}
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mobile / Phone Number <span className="text-[11px] text-blue-600 font-normal">(Accessible to your College Administration for official invitations & placements)</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={profileForm.mobileNumber}
                        onChange={(e) => setProfileForm({ ...profileForm, mobileNumber: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none transition"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Skills & Industry Expertise (Comma-separated)
                    </label>
                    <input
                      type="text"
                      value={profileForm.skills}
                      onChange={(e) => setProfileForm({ ...profileForm, skills: e.target.value })}
                      placeholder="e.g. React.js, Node.js, Cloud Architecture, System Design, Mentorship"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none transition"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mentorship Journey & Career Bio
                    </label>
                    <textarea
                      rows={4}
                      value={profileForm.bio}
                      onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                      placeholder="Share your career journey, what you do at work, and how students can approach you..."
                      className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none transition resize-none"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs transition shadow-xs flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{savingProfile ? "Saving Changes..." : "Save Profile Details"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      {/* ─────────────────────────────────────────────
          POST A JOB / CAREER ALERT MODAL
          ───────────────────────────────────────────── */}
      {showJobModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 my-8">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-base text-slate-900">
                    Post Career Opportunity & Alert
                  </h3>
                  <p className="text-xs text-slate-400">
                    Post openings for senior alumni (lateral roles) or campus students. College placement cell will also receive an email alert.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowJobModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateJob} className="space-y-4">
              {/* Target Audience Pill Selector */}
              <div className="p-3 bg-purple-50/50 border border-purple-200/80 rounded-2xl">
                <label className="block text-xs font-bold text-purple-950 mb-2">
                  Who is this opportunity / alert for? *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setJobForm({ ...jobForm, targetAudience: "alumni_seniors" })}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition flex items-center gap-2 ${
                      jobForm.targetAudience === "alumni_seniors"
                        ? "bg-purple-600 text-white border-purple-600 shadow-xs"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-purple-50/50"
                    }`}
                  >
                    <Award className="w-4 h-4 flex-shrink-0" />
                    <div>
                      <div className="text-xs font-bold leading-tight">Alumni & Seniors</div>
                      <div className={`text-[10px] leading-tight mt-0.5 ${jobForm.targetAudience === "alumni_seniors" ? "text-purple-100" : "text-slate-400"}`}>
                        Lateral & Exp. Roles
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setJobForm({ ...jobForm, targetAudience: "students" })}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition flex items-center gap-2 ${
                      jobForm.targetAudience === "students"
                        ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-blue-50/50"
                    }`}
                  >
                    <GraduationCap className="w-4 h-4 flex-shrink-0" />
                    <div>
                      <div className="text-xs font-bold leading-tight">Campus Students</div>
                      <div className={`text-[10px] leading-tight mt-0.5 ${jobForm.targetAudience === "students" ? "text-blue-100" : "text-slate-400"}`}>
                        Drives & Internships
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setJobForm({ ...jobForm, targetAudience: "all" })}
                    className={`p-2.5 rounded-xl border text-left cursor-pointer transition flex items-center gap-2 ${
                      jobForm.targetAudience === "all"
                        ? "bg-teal-600 text-white border-teal-600 shadow-xs"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-teal-50/50"
                    }`}
                  >
                    <Globe className="w-4 h-4 flex-shrink-0" />
                    <div>
                      <div className="text-xs font-bold leading-tight">Open to All</div>
                      <div className={`text-[10px] leading-tight mt-0.5 ${jobForm.targetAudience === "all" ? "text-teal-100" : "text-slate-400"}`}>
                        Entire Community
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Role / Opportunity Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={jobForm.title}
                    onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                    placeholder={jobForm.targetAudience === "alumni_seniors" ? "e.g. Senior Backend Engineer" : "e.g. Graduate Trainee / SDE Intern"}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={jobForm.company}
                    onChange={(e) => setJobForm({ ...jobForm, company: e.target.value })}
                    placeholder="e.g. Microsoft, Google, TCS"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Experience Level / Required
                  </label>
                  <input
                    type="text"
                    value={jobForm.experienceRequired}
                    onChange={(e) => setJobForm({ ...jobForm, experienceRequired: e.target.value })}
                    placeholder={jobForm.targetAudience === "alumni_seniors" ? "e.g. 2-5 Years, 5+ Years" : "e.g. Fresher / 2026 Batch"}
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Opportunity Type
                  </label>
                  <select
                    value={jobForm.type}
                    onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 outline-none"
                  >
                    <option value="full_time">Full-Time / Lateral Role</option>
                    <option value="internship">Internship Drive</option>
                    <option value="contract">Contract / Freelance</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Work Mode
                  </label>
                  <select
                    value={jobForm.workMode}
                    onChange={(e) => setJobForm({ ...jobForm, workMode: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 outline-none"
                  >
                    <option value="remote">Remote</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="on_site">On-Site</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Location
                  </label>
                  <input
                    type="text"
                    value={jobForm.location}
                    onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                    placeholder="e.g. Bengaluru, Gurugram, or Remote"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Stipend / CTC Salary
                  </label>
                  <input
                    type="text"
                    value={jobForm.stipendOrSalary}
                    onChange={(e) => setJobForm({ ...jobForm, stipendOrSalary: e.target.value })}
                    placeholder="e.g. ₹15 - 24 LPA or ₹40k/month"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Required Skills (Comma-separated)
                  </label>
                  <input
                    type="text"
                    value={jobForm.skillsRequired}
                    onChange={(e) => setJobForm({ ...jobForm, skillsRequired: e.target.value })}
                    placeholder="e.g. Python, SQL, System Design"
                    className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Description & Role Requirements *
                </label>
                <textarea
                  rows={3}
                  required
                  value={jobForm.description}
                  onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                  placeholder="Describe the opportunity, key responsibilities, and qualifications..."
                  className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {jobForm.targetAudience === "alumni_seniors"
                    ? "Referral & Contact Instructions for Alumni Peers"
                    : "Coordination Notes for College Placement Desk"}
                </label>
                <input
                  type="text"
                  value={jobForm.referralNotes}
                  onChange={(e) => setJobForm({ ...jobForm, referralNotes: e.target.value })}
                  placeholder={
                    jobForm.targetAudience === "alumni_seniors"
                      ? "e.g. Connect with me on LinkedIn or DM me your CV for an internal employee referral"
                      : "e.g. Placement cell can reach me to schedule an on-campus drive or shortlist candidates"
                  }
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  External Application Link (Optional)
                </label>
                <input
                  type="url"
                  value={jobForm.applyUrl}
                  onChange={(e) => setJobForm({ ...jobForm, applyUrl: e.target.value })}
                  placeholder="https://company.com/careers/job123"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowJobModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={jobSubmitting}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{jobSubmitting ? "Publishing & Alerting College..." : "Publish & Alert College"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────
          CHANGE PASSWORD MODAL
          ───────────────────────────────────────────── */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <KeyRound className="w-4 h-4" />
                </div>
                <h3 className="font-serif font-bold text-base text-slate-900">
                  Update Account Password
                </h3>
              </div>
              <button
                onClick={() => setShowPasswordModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {passwordError && (
              <div className="mb-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {passwordError}
              </div>
            )}

            {passwordSuccess && (
              <div className="mb-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
                {passwordSuccess}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs focus:bg-white focus:border-blue-600 outline-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={passwordSubmitting}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-xs"
                >
                  {passwordSubmitting ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────
          PROFILE VIEW MODAL
          ───────────────────────────────────────────── */}
      {selectedMemberId && (
        <ProfileViewModal
          memberId={selectedMemberId}
          onClose={() => setSelectedMemberId(null)}
          onOpenChat={(id) => {
            setSelectedMemberId(null);
            setChatRecipientId(id);
          }}
          onConnectionChange={loadDashboardData}
        />
      )}

      {/* ─────────────────────────────────────────────
          CHAT & DIRECT MESSAGING MODAL
          ───────────────────────────────────────────── */}
      {chatRecipientId && (
        <ChatModal
          otherUserId={chatRecipientId}
          onClose={() => setChatRecipientId(null)}
          onOpenProfile={(id) => {
            setChatRecipientId(null);
            setSelectedMemberId(id);
          }}
        />
      )}

      {/* Fullscreen Lightbox Modal */}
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
              alt="Full View"
              className="max-h-[88vh] max-w-full w-auto object-contain rounded-2xl shadow-2xl border border-white/10"
            />
          </div>
        </div>
      )}
    </div>
  );
}
