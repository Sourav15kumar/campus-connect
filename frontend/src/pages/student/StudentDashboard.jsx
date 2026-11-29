import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  Building2,
  Calendar,
  Briefcase,
  Search,
  MessageSquare,
  ThumbsUp,
  Send,
  PlusCircle,
  Sparkles,
  MapPin,
  ExternalLink,
  LogOut,
  User,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
  AlertCircle,
  X,
  Clock,
  Upload,
  FileText,
  Video,
  Image as ImageIcon,
  Check,
  Filter,
  ChevronRight,
  School,
  RefreshCw,
  Menu,
  UserCheck,
  Bell,
  Camera,
  Globe,
  Github,
  Linkedin,
  Edit3,
  Save,
  Download,
  Trash2,
  UserPlus,
  Eye,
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

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { user, college, logout, refreshUser } = useAuth();

  // Mobile drawer toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Active navigation tab: "feed" | "my_posts" | "notices" | "network" | "profile"
  const [activeTab, setActiveTab] = useState("feed");

  // Dual feed stream: "college" | "network"
  const [feedStream, setFeedStream] = useState("college");

  // Sub-filters for "From College" stream
  const [collegeFilter, setCollegeFilter] = useState("all"); // "all" | "events" | "opportunities"

  // Sub-filters for "Your Network" stream
  const [networkFilter, setNetworkFilter] = useState("all"); // "all" | "alumni" | "student"

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [collegeDetails, setCollegeDetails] = useState(college || null);
  const [campusEvents, setCampusEvents] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [networkPosts, setNetworkPosts] = useState([]);
  const [academicNotices, setAcademicNotices] = useState([]);

  // Campus Connections & Pending Requests
  const [connections, setConnections] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [sentRequests, setSentRequests] = useState([]);
  const [connectionSearch, setConnectionSearch] = useState("");

  // Campus Network (Strictly Alumni and Colleagues, excluding admins and self)
  const [networkMembers, setNetworkMembers] = useState([]);
  const [networkSearch, setNetworkSearch] = useState("");
  const [networkRoleFilter, setNetworkRoleFilter] = useState("all"); // "all" | "alumni" | "student"
  const [networkDeptFilter, setNetworkDeptFilter] = useState("all");

  // Post creation state
  const [postText, setPostText] = useState("");
  const [postCategory, setPostCategory] = useState("General");
  const [postImage, setPostImage] = useState("");
  const [postImageUploading, setPostImageUploading] = useState(false);
  const [postSubmitting, setPostSubmitting] = useState(false);
  const [commentInputs, setCommentInputs] = useState({});

  // Profile Edit State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: "",
    bio: "",
    department: "",
    branch: "",
    enrollmentNumber: "",
    admissionYear: "",
    passingYear: "",
    skills: "",
    githubUrl: "",
    linkedinUrl: "",
    portfolioUrl: "",
    internship: {
      isDoing: false,
      company: "",
      role: "",
      duration: "",
      stipend: "",
      learningDetails: "",
    },
  });

  // Modals state
  const [selectedMemberId, setSelectedMemberId] = useState(null);
  const [chatRecipientId, setChatRecipientId] = useState(null);
  const [resumeUploading, setResumeUploading] = useState(false);
  const [notification, setNotification] = useState("");
  const [error, setError] = useState("");
  const [selectedFullImage, setSelectedFullImage] = useState(null);

  // Conversations & Notifications State
  const [conversations, setConversations] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [conversationsSearch, setConversationsSearch] = useState("");
  const [conversationsFilter, setConversationsFilter] = useState("all"); // "all" | "alumni" | "student" | "unread"
  const [readNotificationIds, setReadNotificationIds] = useState(() => new Set());
  const notificationsRef = useRef(null);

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

  // Format time helper
  const formatTimeAgo = (dateStr) => {
    if (!dateStr) return "";
    const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
    if (diff < 60) return "Just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return new Date(dateStr).toLocaleDateString("en-IN", { month: "short", day: "numeric" });
  };

  // Change Password state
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

  // Load student profile & initial feeds
  const loadDashboardData = async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);
      setRefreshing(true);
      const data = await profileAPI.getProfile();

      // Enforce strict approval gate
      if (data.status === "pending" || user?.status === "pending") {
        navigate("/pending-approval");
        return;
      }

      setProfile(data);
      if (data.collegeDetails) setCollegeDetails(data.collegeDetails);
      if (data.mustChangePassword || user?.mustChangePassword) {
        setShowPasswordModal(true);
      }

      // Initialize profile form
      setProfileForm({
        name: data.name || "",
        bio: data.bio || "",
        department: data.department || "",
        branch: data.branch || "",
        enrollmentNumber: data.enrollmentNumber || "",
        admissionYear: data.admissionYear || "",
        passingYear: data.passingYear || "",
        skills: Array.isArray(data.skills) ? data.skills.join(", ") : data.skills || "",
        githubUrl: data.githubUrl || "",
        linkedinUrl: data.linkedinUrl || "",
        portfolioUrl: data.portfolioUrl || "",
        internship: {
          isDoing: Boolean(data.internship?.isDoing),
          company: data.internship?.company || "",
          role: data.internship?.role || "",
          duration: data.internship?.duration || "",
          stipend: data.internship?.stipend || "",
          learningDetails: data.internship?.learningDetails || "",
        },
      });

      const code = data.collegeCode || user?.collegeCode;
      if (code) {
        const [evs, opps, posts, network, portal, notices, convs, connsData] = await Promise.all([
          collegeAPI.getEvents(code).catch(() => []),
          collegeAPI.getOpportunities(code).catch(() => []),
          postsAPI.getPosts({ collegeCode: code }).catch(() => []),
          connectionsAPI.getNetwork().catch(() => []),
          collegeAPI.getPublicPortal(code).catch(() => null),
          collegeAPI.getNotices(code).catch(() => []),
          messagesAPI.getConversations().catch(() => []),
          connectionsAPI.getMyConnections().catch(() => ({ connections: [], pendingRequests: [], sentRequests: [] })),
        ]);
        setCampusEvents(evs || []);
        setOpportunities(opps || []);
        setNetworkPosts(posts || []);
        setConversations(convs || []);

        // Filter network strictly to alumni & student peers (excluding self and admins)
        const myId = String(data._id || user?._id);
        const validMembers = (network || []).filter(
          (m) =>
            (m.role === "alumni" || m.role === "student") &&
            String(m._id) !== myId
        );
        setNetworkMembers(validMembers);
        setAcademicNotices(notices || []);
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
        setNotification("Feed refreshed!");
        setTimeout(() => setNotification(""), 2000);
      }
    } catch (err) {
      console.error("Failed to load student dashboard:", err);
      if (!isSilent) setError("Failed to load student workspace.");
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
    const interval = setInterval(fetchUpdates, 6000);
    return () => clearInterval(interval);
  }, []);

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
      const myId = String(profile?._id || user?._id);
      const validMembers = (network || []).filter(
        (m) =>
          (m.role === "alumni" || m.role === "student") &&
          String(m._id) !== myId
      );
      setNetworkMembers(validMembers);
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

  // Handle Avatar photo upload
  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarUploading(true);
    try {
      const res = await profileAPI.uploadProfileImage(file);
      setProfile((prev) => ({ ...prev, profileImage: res.profileImage }));
      if (refreshUser) refreshUser();
      setNotification("Profile photo updated successfully!");
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      alert("Failed to upload avatar: " + (err.response?.data?.message || err.message));
    } finally {
      setAvatarUploading(false);
    }
  };

  // Handle Cover banner photo upload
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
      alert("Failed to upload cover banner: " + (err.response?.data?.message || err.message));
    } finally {
      setCoverUploading(false);
    }
  };

  // Handle saving Profile & Internship updates
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await profileAPI.updateProfile({
        ...profileForm,
        skills: profileForm.skills.split(",").map((s) => s.trim()).filter(Boolean),
      });
      setProfile(res.user);
      setIsEditingProfile(false);
      setNotification("Profile & internship details updated successfully!");
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      alert("Failed to save profile: " + (err.response?.data?.message || err.message));
    } finally {
      setSavingProfile(false);
    }
  };

  // Handle post image file upload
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

  // Submit community post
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
      // Place newest post on top
      setNetworkPosts([newPost, ...networkPosts]);
      setPostText("");
      setPostImage("");
      setPostCategory("General");
      setNotification("Post published to Campus Community Feed!");
      setTimeout(() => setNotification(""), 3500);
    } catch (err) {
      alert(err.message || "Failed to create post");
    } finally {
      setPostSubmitting(false);
    }
  };

  // Delete own post
  const handleDeletePost = async (postId) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      await postsAPI.deletePost(postId);
      setNetworkPosts((prev) => prev.filter((p) => p._id !== postId));
      setNotification("Post removed successfully.");
      setTimeout(() => setNotification(""), 3000);
    } catch (err) {
      alert("Failed to delete post: " + (err.response?.data?.message || err.message));
    }
  };

  // Like post with instant responsive state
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

  // Comment on post
  const handleAddComment = async (postId) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    try {
      const updatedPost = await postsAPI.commentPost(postId, text);
      setNetworkPosts(networkPosts.map((p) => (p._id === postId ? updatedPost : p)));
      setCommentInputs({ ...commentInputs, [postId]: "" });
    } catch (err) {
      alert("Failed to add comment: " + err.message);
    }
  };

  // Resume upload
  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      alert("Please upload a PDF document for your resume.");
      return;
    }
    setResumeUploading(true);
    try {
      const res = await profileAPI.uploadResume(file);
      setProfile((prev) => ({ ...prev, resume: res.resume }));
      setNotification("Resume uploaded successfully! Verified for alumni mentors & placement cell.");
      setTimeout(() => setNotification(""), 4000);
    } catch (err) {
      alert(err.message || "Failed to upload resume");
    } finally {
      setResumeUploading(false);
    }
  };

  // Handle password change
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (passwordForm.newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setPasswordSubmitting(true);
    try {
      await authAPI.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordSuccess("Password changed successfully!");
      setTimeout(() => {
        setShowPasswordModal(false);
        setPasswordSuccess("");
      }, 1500);
    } catch (err) {
      setPasswordError(err.message || "Failed to change password");
    } finally {
      setPasswordSubmitting(false);
    }
  };

  const myUserId = String(profile?._id || user?._id || "");

  // Student's own posts list
  const myPosts = networkPosts.filter((p) => {
    const authorId = p.authorId?._id || p.authorId;
    return (
      String(authorId) === myUserId ||
      (user?.name && p.authorName === user?.name) ||
      (user?.role === "college_admin" && p.authorRole === "college_admin")
    );
  });

  // Filter network members (Alumni & Colleagues)
  const filteredNetwork = networkMembers.filter((m) => {
    const matchesSearch =
      !networkSearch ||
      m.name?.toLowerCase().includes(networkSearch.toLowerCase()) ||
      m.currentCompany?.toLowerCase().includes(networkSearch.toLowerCase()) ||
      m.designation?.toLowerCase().includes(networkSearch.toLowerCase()) ||
      m.department?.toLowerCase().includes(networkSearch.toLowerCase()) ||
      (m.skills || []).some((s) => s.toLowerCase().includes(networkSearch.toLowerCase()));

    const matchesRole =
      networkRoleFilter === "all"
        ? true
        : networkRoleFilter === "connected"
        ? m.connectionStatus === "accepted"
        : m.role === networkRoleFilter;

    const matchesDept =
      networkDeptFilter === "all" || m.department === networkDeptFilter;

    return matchesSearch && matchesRole && matchesDept;
  });

  // Filter Accepted Connections (for dedicated My Connections tab)
  const acceptedConnections = networkMembers.filter((m) => m.connectionStatus === "accepted");
  const filteredConnections = acceptedConnections.filter((m) => {
    if (!connectionSearch.trim()) return true;
    const q = connectionSearch.toLowerCase();
    return (
      m.name?.toLowerCase().includes(q) ||
      m.currentCompany?.toLowerCase().includes(q) ||
      m.designation?.toLowerCase().includes(q) ||
      m.department?.toLowerCase().includes(q) ||
      (m.skills || []).some((s) => s.toLowerCase().includes(q))
    );
  });

  // Filtered Community Posts by networkFilter: "all" | "alumni" | "student"
  const filteredPosts = networkPosts.filter((post) => {
    if (networkFilter === "all") return true;
    if (networkFilter === "alumni") return post.authorRole === "alumni";
    if (networkFilter === "student") return post.authorRole === "student";
    return true;
  });

  // Network counts (exactly matched, no admin/self counting)
  const alumniMembers = networkMembers.filter((m) => m.role === "alumni");
  const studentMembers = networkMembers.filter((m) => m.role === "student");
  const alumniCount = alumniMembers.length;
  const studentCount = studentMembers.length;
  const totalNetworkCount = alumniCount + studentCount;

  // Unread messages count
  const unreadMessagesCount = conversations.reduce(
    (acc, c) => acc + (c.unreadCount || 0),
    0
  );

  // Filtered Conversations
  const filteredConversations = conversations.filter((c) => {
    const matchesSearch =
      !conversationsSearch ||
      c.user?.name?.toLowerCase().includes(conversationsSearch.toLowerCase()) ||
      c.user?.currentCompany?.toLowerCase().includes(conversationsSearch.toLowerCase()) ||
      c.lastMessage?.toLowerCase().includes(conversationsSearch.toLowerCase());

    const matchesFilter =
      conversationsFilter === "all" ||
      (conversationsFilter === "unread" && (c.unreadCount || 0) > 0) ||
      (conversationsFilter === "alumni" && c.user?.role === "alumni") ||
      (conversationsFilter === "student" && c.user?.role === "student");

    return matchesSearch && matchesFilter;
  });

  // Dynamic Notification updates: Unread messages, recent community posts, and official notices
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

  const noticeNotifications = academicNotices.slice(0, 3).map((n) => ({
    id: `notice-${n._id}`,
    type: "notice",
    title: `Notice: ${n.title}`,
    subtitle: n.department || "Official College Board",
    time: n.createdAt,
    action: () => {
      setActiveTab("notices");
      setShowNotifications(false);
    },
  }));

  const allNotifications = [
    ...messageNotifications,
    ...postNotifications,
    ...noticeNotifications,
  ].sort((a, b) => new Date(b.time) - new Date(a.time));

  const unreadNotificationsCount = allNotifications.filter(
    (n) => !readNotificationIds.has(n.id)
  ).length;

  const handleMarkAllNotificationsAsRead = () => {
    const allIds = new Set(allNotifications.map((n) => n.id));
    setReadNotificationIds(allIds);
  };

  const handleNotificationClick = (n) => {
    setReadNotificationIds((prev) => new Set([...prev, n.id]));
    n.action();
  };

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
              <span className="absolute 1 top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse" />
            )}
          </button>

          {/* Circular Profile Avatar in Mobile Header */}
          <button
            onClick={() => setActiveTab("profile")}
            className="w-9 h-9 rounded-full bg-blue-600 hover:ring-2 hover:ring-blue-400 flex items-center justify-center font-bold text-white text-xs overflow-hidden cursor-pointer shadow-xs transition"
            title="My Profile & Resume"
          >
            {profile?.profileImage ? (
              <img
                src={getMediaUrl(profile.profileImage)}
                alt={profile.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <span>{profile?.name?.[0]?.toUpperCase() || "S"}</span>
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
          SIDEBAR NAVIGATION (Soft Light Blue Theme)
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
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-blue-50 text-blue-700 font-bold border border-blue-200">
                    {collegeCode?.toUpperCase()}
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

          {/* Navigation Links (With Light Blue Accents & Dedicated Messages Tab) */}
          <div className="space-y-1">
            <span className="px-3 text-[10px] uppercase tracking-wider font-bold text-slate-400 mb-2 block">
              Workspace
            </span>

            {[
              { id: "feed", label: "Campus & Network Feed", icon: LayoutDashboard },
              {
                id: "my_posts",
                label: "Your Posts",
                icon: FileText,
              },
              {
                id: "connections",
                label: "My Connections",
                icon: UserCheck,
                badge: acceptedConnections.length > 0 ? acceptedConnections.length : null,
              },
              {
                id: "messages",
                label: "Messages & Chats",
                icon: MessageSquare,
                badge: unreadMessagesCount > 0 ? unreadMessagesCount : null,
              },
              {
                id: "notices",
                label: "Academic Notices",
                icon: Bell,
              },
              {
                id: "network",
                label: "Alumni & Colleagues",
                icon: Users,
              },
              { id: "profile", label: "My Profile & Resume", icon: GraduationCap },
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
                  <div className="flex items-center gap-3">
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
        <div className="border-t border-blue-200/80 pt-4 mt-4 space-y-2">
          <div
            onClick={() => setActiveTab("profile")}
            className="flex items-center gap-3 px-2 mb-2 cursor-pointer hover:bg-blue-100/60 p-2 rounded-2xl transition border border-transparent hover:border-blue-200"
            title="Open Profile"
          >
            <div className="w-9 h-9 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-xs overflow-hidden flex-shrink-0 shadow-2xs">
              {profile?.profileImage ? (
                <img
                  src={getMediaUrl(profile.profileImage)}
                  alt={profile.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span>{profile?.name?.[0]?.toUpperCase() || user?.name?.[0]?.toUpperCase() || "S"}</span>
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-900 truncate">
                {profile?.name || user?.name}
              </div>
              <div className="text-[10px] text-slate-500 truncate">
                {profile?.department || "Student"}
              </div>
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
          MAIN CONTENT AREA (FULL WIDTH CLEAN LAYOUT)
          ───────────────────────────────────────────── */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto w-full max-w-7xl mx-auto">
        {/* Top Header Card: Vibrant Modern Gradient & Profile Avatar */}
        <div className="relative mb-6 rounded-3xl bg-gradient-to-r from-blue-700 via-indigo-600 to-violet-700 text-white p-6 sm:p-7 shadow-lg shadow-indigo-500/10 border border-white/15">
          {/* Decorative ambient gradient highlights (confined to its own layer) */}
          <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
            <div className="absolute -top-16 -right-16 w-56 h-56 bg-white/10 rounded-full blur-2xl" />
            <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-blue-400/20 rounded-full blur-2xl" />
          </div>

          <div className="relative z-10 flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
                Hi, {profile?.name || user?.name || "Student"}! <span className="inline-block">👋</span>
              </h1>
              <p className="text-xs sm:text-sm text-blue-100 mt-1 max-w-xl leading-relaxed">
                Welcome back to your workspace. Explore official notices, campus events, and connect with alumni mentors.
              </p>
            </div>

            {/* Right Controls: Notification Bell + Profile Avatar */}
            <div className="flex items-center gap-2.5 sm:gap-3 relative">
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

              {/* Notification Popover Dropdown (Responsive on Mobile & Desktop) */}
              {showNotifications && (
                <>
                  {/* Backdrop for mobile devices */}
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
                          title="Close notifications"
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
                                {n.type === "message" ? (
                                  <MessageSquare className="w-4 h-4 text-blue-600" />
                                ) : n.type === "post" ? (
                                  <LayoutDashboard className="w-4 h-4 text-indigo-600" />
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
                onClick={() => setActiveTab("profile")}
                className="relative group rounded-full overflow-hidden transition shadow-sm flex-shrink-0 focus:outline-hidden"
                title="My Profile & Resume (Click to view / edit)"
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
                      {profile?.name?.[0]?.toUpperCase() || user?.name?.[0]?.toUpperCase() || "S"}
                    </span>
                  )}
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Notifications */}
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
            TAB 1: CAMPUS FEED & COMMUNITY POSTS
            ═════════════════════════════════════════════ */}
        {activeTab === "feed" && (
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Dual Stream Tabs: From College & Your Network */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
              <div className="flex border-b border-slate-200 px-3 sm:px-6">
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

                <button
                  onClick={() => setFeedStream("network")}
                  className={`py-3.5 px-4 sm:px-6 text-xs sm:text-sm font-bold transition flex items-center gap-2 border-b-2 cursor-pointer ${
                    feedStream === "network"
                      ? "text-blue-600 border-blue-600 bg-blue-50/40"
                      : "text-slate-500 border-transparent hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <Users className={`w-4 h-4 ${feedStream === "network" ? "text-blue-600" : "text-slate-400"}`} />
                  <span>Your Network</span>
                </button>
              </div>
            </div>

            {/* ─────────────────────────────────────────
                STREAM 1: FROM COLLEGE (EVENTS & PLACEMENT DRIVES)
                ───────────────────────────────────────── */}
            {feedStream === "college" && (
              <div className="space-y-6">
                {/* Sub-Filter Controls for College */}
                <div className="flex flex-wrap items-center justify-between pb-2 border-b border-slate-200 gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setCollegeFilter("all")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                        collegeFilter === "all"
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      All College Updates
                    </button>
                    <button
                      onClick={() => setCollegeFilter("events")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                        collegeFilter === "events"
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Events & Meets</span>
                    </button>
                    <button
                      onClick={() => setCollegeFilter("opportunities")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                        collegeFilter === "opportunities"
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>Placement Drives & Careers</span>
                    </button>
                  </div>
                </div>

                {/* College Events & Meets */}
                {(collegeFilter === "all" || collegeFilter === "events") && campusEvents.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="font-serif font-bold text-sm text-blue-700 uppercase tracking-wider flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <span>Campus Events, Meets & Club Functions</span>
                    </h3>

                    <div className="grid sm:grid-cols-2 gap-4">
                      {campusEvents.map((ev) => (
                        <div
                          key={ev._id}
                          className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col justify-between group"
                        >
                          {ev.coverImage && (
                            <div
                              onClick={() => setSelectedFullImage(getMediaUrl(ev.coverImage))}
                              className="w-full max-h-[320px] overflow-hidden bg-slate-900/5 border-b border-slate-100 flex items-center justify-center p-2 relative group/img cursor-zoom-in"
                              title="Click to view full image"
                            >
                              <img
                                src={getMediaUrl(ev.coverImage)}
                                alt={ev.title}
                                className="w-full h-auto max-h-[300px] object-contain block mx-auto rounded-xl transition-transform group-hover/img:scale-[1.02]"
                                loading="lazy"
                              />
                              <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-lg bg-black/70 text-white text-[10px] font-semibold flex items-center gap-1 backdrop-blur-xs opacity-0 group-hover/img:opacity-100 transition-opacity">
                                <Eye className="w-3 h-3" />
                                <span>View Full</span>
                              </div>
                            </div>
                          )}

                          <div className="p-4 flex-1">
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200 uppercase">
                                {ev.category || "Campus Event"}
                              </span>
                              <span className="text-[11px] font-mono text-slate-500">
                                {ev.date ? new Date(ev.date).toLocaleDateString() : ""}
                              </span>
                            </div>

                            <h4 className="font-serif font-bold text-sm text-slate-900 mb-1">
                              {ev.title}
                            </h4>

                            <p className="text-xs text-slate-600 mb-3 line-clamp-3 leading-relaxed">
                              {ev.description}
                            </p>

                            <div className="space-y-1 text-xs text-slate-500 border-t border-slate-100 pt-2.5">
                              {ev.time && (
                                <div className="flex items-center justify-between">
                                  <span>Time:</span>
                                  <strong className="text-slate-800">{ev.time}</strong>
                                </div>
                              )}
                              {ev.location && (
                                <div className="flex items-center justify-between">
                                  <span>Venue:</span>
                                  <span className="text-slate-700">{ev.location}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="bg-slate-50 px-4 py-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                            <span className="text-slate-500">
                              Organizer: <strong className="text-slate-700">{ev.organizer || "Student Council"}</strong>
                            </span>
                            {ev.registrationLink && (
                              <a
                                href={ev.registrationLink}
                                target="_blank"
                                rel="noreferrer"
                                className="text-blue-600 hover:underline font-semibold"
                              >
                                Register Now →
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* College Placement Drives */}
                {(collegeFilter === "all" || collegeFilter === "opportunities") && opportunities.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="font-serif font-bold text-sm text-blue-700 uppercase tracking-wider flex items-center gap-2">
                      <Briefcase className="w-4 h-4 text-blue-600" />
                      <span>Placement Recruitment Drives & Internships</span>
                    </h3>

                    <div className="grid sm:grid-cols-2 gap-4">
                      {opportunities.map((opp) => (
                        <div
                          key={opp._id}
                          className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col justify-between group"
                        >
                          {opp.posterImage && (
                            <div
                              onClick={() => setSelectedFullImage(getMediaUrl(opp.posterImage))}
                              className="w-full max-h-[320px] overflow-hidden bg-slate-900/5 border-b border-slate-100 flex items-center justify-center p-2 relative group/img cursor-zoom-in"
                              title="Click to view full image"
                            >
                              <img
                                src={getMediaUrl(opp.posterImage)}
                                alt={opp.title}
                                className="w-full h-auto max-h-[300px] object-contain block mx-auto rounded-xl transition-transform group-hover/img:scale-[1.02]"
                                loading="lazy"
                              />
                              <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-lg bg-black/70 text-white text-[10px] font-semibold flex items-center gap-1 backdrop-blur-xs opacity-0 group-hover/img:opacity-100 transition-opacity">
                                <Eye className="w-3 h-3" />
                                <span>View Full</span>
                              </div>
                            </div>
                          )}

                          <div className="p-4 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2">
                              <div className="flex items-center gap-1.5">
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                                  {opp.type}
                                </span>
                                {opp.targetAudience === "alumni_seniors" ? (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                                    👔 Senior Referral
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                    🎓 Student Drive
                                  </span>
                                )}
                              </div>
                              <span className="text-[11px] font-medium text-slate-500 capitalize">
                                {opp.workMode}
                              </span>
                            </div>

                            <h4 className="font-serif font-bold text-sm text-slate-900 mb-0.5">
                              {opp.title}
                            </h4>
                            <p className="text-xs font-semibold text-blue-600 mb-2">
                              {opp.company}
                            </p>

                            <p className="text-xs text-slate-600 mb-3 line-clamp-3 leading-relaxed">
                              {opp.description}
                            </p>

                            <div className="space-y-1 text-xs text-slate-500 border-t border-slate-100 pt-2.5">
                              <div className="flex items-center justify-between">
                                <span>Compensation:</span>
                                <strong className="text-slate-800">{opp.stipendOrSalary}</strong>
                              </div>
                              <div className="flex items-center justify-between">
                                <span>Location:</span>
                                <span className="text-slate-700">{opp.location}</span>
                              </div>
                            </div>

                            {opp.skillsRequired && opp.skillsRequired.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-2.5">
                                {opp.skillsRequired.slice(0, 3).map((s, i) => (
                                  <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                                    {s}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <div className="bg-slate-50 px-4 py-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                            <span className="text-slate-500">
                              Posted by: <strong className="capitalize text-slate-700">{opp.postedByRole === "college_admin" ? "Placement Cell" : "Alumni Referral"}</strong>
                            </span>
                            {opp.applyUrl && (
                              <a
                                href={opp.applyUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-blue-600 hover:underline font-semibold"
                              >
                                Apply Link →
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {campusEvents.length === 0 && opportunities.length === 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
                    <Building2 className="w-12 h-12 text-blue-600 mx-auto mb-3" />
                    <h3 className="font-serif font-bold text-lg text-slate-900 mb-1">
                      No College Updates Yet
                    </h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      Events and recruitment drives published by your college administration will appear right here.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* ─────────────────────────────────────────
                STREAM 2: YOUR NETWORK (ALUMNI & STUDENTS)
                ───────────────────────────────────────── */}
            {feedStream === "network" && (
              <div className="space-y-6">
                {/* LinkedIn-Style "Start a post" Card */}
                <form
                  onSubmit={handleCreatePost}
                  className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200 text-blue-600 font-bold flex items-center justify-center overflow-hidden text-sm flex-shrink-0 shadow-2xs">
                      {profile?.profileImage ? (
                        <img
                          src={getMediaUrl(profile.profileImage)}
                          alt={profile.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>{profile?.name?.[0]?.toUpperCase() || "S"}</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <span className="text-xs font-bold text-slate-800 block">
                        Start a post to your network
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Share an update, project, or ask alumni mentors for guidance
                      </span>
                    </div>
                  </div>

                  <textarea
                    rows={3}
                    value={postText}
                    onChange={(e) => setPostText(e.target.value)}
                    placeholder="Share what you're working on, ask for interview advice, or collaborate with classmates..."
                    className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white resize-none transition"
                  />

                  {/* Image Preview if uploaded */}
                  {postImage && (
                    <div className="relative rounded-xl overflow-hidden border border-slate-200 h-44 bg-slate-100">
                      <img
                        src={getMediaUrl(postImage)}
                        alt="Post upload"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => setPostImage("")}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 text-white hover:bg-black transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                      <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 transition">
                        <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                        <span>{postImageUploading ? "Uploading..." : "Photo"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePostImageUpload}
                          className="hidden"
                        />
                      </label>

                      <select
                        value={postCategory}
                        onChange={(e) => setPostCategory(e.target.value)}
                        className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold focus:outline-none focus:border-blue-600 focus:bg-white"
                      >
                        <option value="General">General Discussion</option>
                        <option value="Placement Prep">Placement Prep</option>
                        <option value="Tech & Projects">Tech & Projects</option>
                        <option value="Internship Experience">Internship Experience</option>
                        <option value="Alumni Question">Alumni Question</option>
                        <option value="Campus Life">Campus Life</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={postSubmitting || (!postText.trim() && !postImage)}
                      className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-xs shadow-blue-600/20"
                    >
                      {postSubmitting ? (
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      <span>Post</span>
                    </button>
                  </div>
                </form>

                {/* Sub-Filters for Network Posts */}
                <div className="flex flex-wrap items-center justify-between pb-2 border-b border-slate-200 gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setNetworkFilter("all")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                        networkFilter === "all"
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      All Network Posts ({networkPosts.length})
                    </button>
                    <button
                      onClick={() => setNetworkFilter("alumni")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                        networkFilter === "alumni"
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>Alumni Posts ({networkPosts.filter((p) => p.authorRole === "alumni").length})</span>
                    </button>
                    <button
                      onClick={() => setNetworkFilter("student")}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                        networkFilter === "student"
                          ? "bg-blue-600 text-white shadow-xs"
                          : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Student Colleagues ({networkPosts.filter((p) => p.authorRole === "student").length})</span>
                    </button>
                  </div>
                </div>

                {/* Stream of Network Posts with DIRECT NORMAL COMMENT SECTION */}
                {filteredPosts.length > 0 ? (
                  <div className="space-y-5">
                    {filteredPosts.map((post) => {
                      const isLiked = (post.likes || []).some(
                        (uid) => String(uid?._id || uid) === myUserId
                      );
                      const isMyPost =
                        String(post.authorId?._id || post.authorId) === myUserId ||
                        (user?.name && post.authorName === user?.name) ||
                        user?.role === "college_admin" ||
                        user?.role === "super_admin";

                      return (
                        <div
                          key={post._id}
                          className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden"
                        >
                          <div className="p-4 sm:p-5">
                            {/* Author Header */}
                            <div className="flex items-center justify-between mb-3 gap-2">
                              <div className="flex items-center gap-3">
                                <div
                                  onClick={() => post.authorId && setSelectedMemberId(post.authorId._id || post.authorId)}
                                  className="w-10 h-10 rounded-full bg-blue-50 border border-blue-200 text-blue-600 font-bold flex items-center justify-center overflow-hidden cursor-pointer text-xs flex-shrink-0 shadow-2xs"
                                >
                                  {post.authorRole === "college_admin" ? (
                                    <img
                                      src="/colleges/dtc-logo.png"
                                      alt="College Logo"
                                      className="w-full h-full object-contain p-1 bg-white"
                                      onError={(e) => {
                                        e.currentTarget.onerror = null;
                                        e.currentTarget.src = "/colleges/dtc-logo.png";
                                      }}
                                    />
                                  ) : post.authorImage ? (
                                    <img
                                      src={getMediaUrl(post.authorImage)}
                                      alt={post.authorName}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <span>{post.authorName?.[0]?.toUpperCase() || "U"}</span>
                                  )}
                                </div>

                                <div>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span
                                      onClick={() => post.authorId && setSelectedMemberId(post.authorId._id || post.authorId)}
                                      className="font-serif font-bold text-slate-900 text-sm hover:text-blue-600 cursor-pointer transition"
                                    >
                                      {post.authorName}
                                    </span>
                                    {post.authorRole === "college_admin" ? (
                                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1 shadow-2xs">
                                        <Building2 className="w-3 h-3 text-amber-600" />
                                        <span>Official College</span>
                                      </span>
                                    ) : post.authorRole === "alumni" ? (
                                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap bg-blue-50 text-blue-700 border border-blue-200">
                                        Alumni
                                      </span>
                                    ) : (
                                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap bg-indigo-50 text-indigo-700 border border-indigo-200">
                                        Student
                                      </span>
                                    )}
                                  </div>
                                  <p className="text-[11px] text-slate-500">
                                    {post.authorRole === "college_admin"
                                      ? "Official Campus Administration"
                                      : post.authorRole === "alumni"
                                      ? `${post.authorCompany ? `@ ${post.authorCompany}` : "Graduate Alumni"}`
                                      : `${post.authorDepartment || "Department Colleague"}`}{" "}
                                    •{" "}
                                    {new Date(post.createdAt).toLocaleDateString("en-IN", {
                                      month: "short",
                                      day: "numeric",
                                    })}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg">
                                  {post.category || "General"}
                                </span>
                                {isMyPost && (
                                  <button
                                    onClick={() => handleDeletePost(post._id)}
                                    className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                                    title="Delete post"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Content */}
                            <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap mb-3">
                              {post.content}
                            </p>

                            {/* Attached Image */}
                            {post.image && (
                              <div
                                onClick={() => setSelectedFullImage(getMediaUrl(post.image))}
                                className="rounded-2xl overflow-hidden border border-slate-200 max-h-[360px] bg-slate-900/5 my-3 flex items-center justify-center p-2 relative group/img cursor-zoom-in"
                                title="Click to view full image"
                              >
                                <img
                                  src={getMediaUrl(post.image)}
                                  alt="Post visual"
                                  className="w-full h-auto max-h-[340px] object-contain block mx-auto rounded-xl transition-transform group-hover/img:scale-[1.02]"
                                  loading="lazy"
                                />
                                <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-black/70 text-white text-[10px] font-semibold flex items-center gap-1 backdrop-blur-xs opacity-0 group-hover/img:opacity-100 transition-opacity">
                                  <Eye className="w-3 h-3" />
                                  <span>View Full</span>
                                </div>
                              </div>
                            )}

                            {/* Action Footer */}
                            <div className="flex items-center gap-4 pt-3 border-t border-slate-100 text-xs text-slate-500 mb-3">
                              <button
                                onClick={() => handleLikePost(post._id)}
                                className={`flex items-center gap-1.5 font-semibold transition ${
                                  isLiked ? "text-blue-600 font-bold" : "hover:text-slate-900"
                                }`}
                              >
                                <ThumbsUp className={`w-4 h-4 ${isLiked ? "fill-blue-600 text-blue-600" : ""}`} />
                                <span>{post.likesCount !== undefined ? post.likesCount : (post.likes?.length || 0)} Likes</span>
                              </button>

                              <div className="flex items-center gap-1.5 font-semibold text-slate-500">
                                <MessageSquare className="w-4 h-4 text-slate-400" />
                                <span>{post.comments?.length || 0} Comments</span>
                              </div>
                            </div>

                            {/* DIRECT NORMAL COMMENT SECTION */}
                            <div className="pt-2 border-t border-slate-100 space-y-3">
                              {post.comments?.length > 0 && (
                                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                                  {post.comments.map((c, i) => (
                                    <div key={i} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                                      <span className="font-bold text-slate-900 block text-[11px]">{c.authorName}</span>
                                      <p className="text-slate-700 mt-0.5">{c.text}</p>
                                    </div>
                                  ))}
                                </div>
                              )}

                              <div className="flex items-center gap-2">
                                <input
                                  type="text"
                                  placeholder="Write a comment..."
                                  value={commentInputs[post._id] || ""}
                                  onChange={(e) =>
                                    setCommentInputs({ ...commentInputs, [post._id]: e.target.value })
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === "Enter") handleAddComment(post._id);
                                  }}
                                  className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                                />
                                <button
                                  onClick={() => handleAddComment(post._id)}
                                  disabled={!commentInputs[post._id]?.trim()}
                                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-bold text-xs shadow-xs"
                                >
                                  Reply
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-slate-200 p-10 sm:p-12 text-center shadow-xs">
                    <Users className="w-12 h-12 text-blue-600 mx-auto mb-3" />
                    <h3 className="font-serif font-bold text-lg text-slate-900 mb-1">
                      No Posts in this Stream
                    </h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      Be the first to share an update, question, or project with your network above!
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}



        {/* ═════════════════════════════════════════════
            TAB 2: YOUR POSTS (DEDICATED FULL TAB)
            ═════════════════════════════════════════════ */}
        {activeTab === "my_posts" && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif font-bold text-xl text-slate-900">
                  Your Published Posts & Activity
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Manage and review updates, projects, and queries you have shared with your college network.
                </p>
              </div>

              <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                {myPosts.length} {myPosts.length === 1 ? "Post" : "Posts"}
              </span>
            </div>

            {/* Quick Composer inside Your Posts */}
            <form
              onSubmit={handleCreatePost}
              className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs space-y-4"
            >
              <textarea
                rows={2}
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                placeholder="Publish a new update, project, or question to your network..."
                className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white resize-none transition"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold border border-slate-200 transition">
                    <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                    <span>{postImageUploading ? "Uploading..." : "Photo"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePostImageUpload}
                      className="hidden"
                    />
                  </label>

                  <select
                    value={postCategory}
                    onChange={(e) => setPostCategory(e.target.value)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold focus:outline-none focus:border-blue-600 focus:bg-white"
                  >
                    <option value="General">General Discussion</option>
                    <option value="Placement Prep">Placement Prep</option>
                    <option value="Tech & Projects">Tech & Projects</option>
                    <option value="Internship Experience">Internship Experience</option>
                    <option value="Alumni Question">Alumni Question</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={postSubmitting || (!postText.trim() && !postImage)}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Publish</span>
                </button>
              </div>
            </form>

            {/* List of Student's Own Posts */}
            {myPosts.length > 0 ? (
              <div className="space-y-4">
                {myPosts.map((post) => {
                  const isLiked = (post.likes || []).some(
                    (uid) => String(uid?._id || uid) === myUserId
                  );
                  return (
                    <div
                      key={post._id}
                      className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden p-5"
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg">
                          {post.category || "General"}
                        </span>

                        <div className="flex items-center gap-3">
                          <span className="text-[11px] text-slate-400">
                            {new Date(post.createdAt).toLocaleDateString("en-IN", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                          <button
                            onClick={() => handleDeletePost(post._id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                            title="Delete this post"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <p className="text-xs text-slate-800 leading-relaxed whitespace-pre-wrap mb-3">
                        {post.content}
                      </p>

                      {post.image && (
                        <div
                          onClick={() => setSelectedFullImage(getMediaUrl(post.image))}
                          className="rounded-2xl overflow-hidden border border-slate-200 max-h-[360px] bg-slate-900/5 my-3 flex items-center justify-center p-2 relative group/img cursor-zoom-in"
                          title="Click to view full image"
                        >
                          <img
                            src={getMediaUrl(post.image)}
                            alt="Post visual"
                            className="w-full h-auto max-h-[340px] object-contain block mx-auto rounded-xl transition-transform group-hover/img:scale-[1.02]"
                            loading="lazy"
                          />
                          <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-black/70 text-white text-[10px] font-semibold flex items-center gap-1 backdrop-blur-xs opacity-0 group-hover/img:opacity-100 transition-opacity">
                            <Eye className="w-3 h-3" />
                            <span>View Full</span>
                          </div>
                        </div>
                      )}

                      {/* Working Like & Comments on Student's own post */}
                      <div className="flex items-center gap-4 pt-3 border-t border-slate-100 text-xs text-slate-500 mb-3">
                        <button
                          onClick={() => handleLikePost(post._id)}
                          className={`flex items-center gap-1.5 font-semibold transition ${
                            isLiked ? "text-blue-600 font-bold" : "hover:text-slate-900"
                          }`}
                        >
                          <ThumbsUp className={`w-4 h-4 ${isLiked ? "fill-blue-600 text-blue-600" : ""}`} />
                          <span>{post.likesCount !== undefined ? post.likesCount : (post.likes?.length || 0)} Likes</span>
                        </button>

                        <div className="flex items-center gap-1.5 font-semibold text-slate-500">
                          <MessageSquare className="w-4 h-4 text-slate-400" />
                          <span>{post.comments?.length || 0} Comments</span>
                        </div>
                      </div>

                      {/* Direct Comment Section on Student's own post */}
                      <div className="pt-2 border-t border-slate-100 space-y-3">
                        {post.comments?.length > 0 && (
                          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                            {post.comments.map((c, i) => (
                              <div key={i} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs">
                                <span className="font-bold text-slate-900 block text-[11px]">{c.authorName}</span>
                                <p className="text-slate-700 mt-0.5">{c.text}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Reply to comments on your post..."
                            value={commentInputs[post._id] || ""}
                            onChange={(e) =>
                              setCommentInputs({ ...commentInputs, [post._id]: e.target.value })
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") handleAddComment(post._id);
                            }}
                            className="flex-1 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                          />
                          <button
                            onClick={() => handleAddComment(post._id)}
                            disabled={!commentInputs[post._id]?.trim()}
                            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-bold text-xs shadow-xs"
                          >
                            Reply
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
                <FileText className="w-12 h-12 text-blue-600 mx-auto mb-3" />
                <h3 className="font-serif font-bold text-lg text-slate-900 mb-1">
                  You haven't posted anything yet
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Publish a question, project, or general update using the composer above to share with your college network!
                </p>
              </div>
            )}
          </div>
        )}



        {/* ═════════════════════════════════════════════
            TAB: MY CONNECTIONS (ACCEPTED NETWORK)
            ═════════════════════════════════════════════ */}
        {activeTab === "connections" && (
          <div className="max-w-6xl mx-auto space-y-6">
            <div className="bg-white p-6 sm:p-7 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif font-bold text-xl sm:text-2xl text-slate-900 flex items-center gap-2">
                    <UserCheck className="w-6 h-6 text-blue-600" />
                    <span>My Connections</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    All verified alumni mentors and student colleagues who have accepted your connection requests.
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
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredConnections.map((m) => (
                  <div
                    key={m._id}
                    className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs hover:border-blue-300 hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center font-bold text-sm overflow-hidden flex-shrink-0 shadow-2xs aspect-square">
                          {m.profileImage ? (
                            <img
                              src={getMediaUrl(m.profileImage)}
                              alt={m.name}
                              className="w-full h-full object-cover aspect-square"
                            />
                          ) : (
                            <span>{m.name?.[0]?.toUpperCase() || "U"}</span>
                          )}
                        </div>

                        <span className="whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <Check className="w-3 h-3 text-emerald-600" />
                          <span>Connected</span>
                        </span>
                      </div>

                      <h3 className="font-serif font-bold text-base text-slate-900 truncate">
                        {m.name}
                      </h3>

                      <p className="text-xs font-semibold text-blue-600 truncate mt-0.5">
                        {m.role === "alumni"
                          ? `${m.designation || "Graduate Alumni"} ${
                              m.currentCompany ? `@ ${m.currentCompany}` : ""
                            }`
                          : `Student Colleague • ${m.department || "Peer"}`}
                      </p>

                      <p className="text-[11px] text-slate-400 mt-1">
                        {m.role === "alumni"
                          ? `Class of ${m.passingYear || "Alumni"}`
                          : `Admission Year ${m.admissionYear || "Active"}`}
                      </p>

                      {m.bio && (
                        <p className="text-xs text-slate-600 mt-2.5 line-clamp-2 leading-relaxed">
                          {m.bio}
                        </p>
                      )}

                      {(m.skills || []).length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-3">
                          {m.skills.slice(0, 3).map((skill, sIdx) => (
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
                        onClick={() => setSelectedMemberId(m._id)}
                        className="px-3.5 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition border border-slate-200 cursor-pointer"
                      >
                        Profile
                      </button>

                      <button
                        onClick={() => setChatRecipientId(m._id)}
                        className="px-4 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-xs cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Message</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center shadow-xs">
                <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="font-serif font-bold text-base text-slate-900 mb-1">
                  {connectionSearch.trim() ? "No matching connections found" : "No connections yet"}
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mb-5">
                  {connectionSearch.trim()
                    ? "Try adjusting your search query."
                    : "Send connection requests to alumni mentors and student colleagues. Once they accept, they will show up here!"}
                </p>
                {!connectionSearch.trim() && (
                  <button
                    onClick={() => setActiveTab("network")}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs cursor-pointer inline-flex items-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Browse Campus Directory</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* ═════════════════════════════════════════════
            TAB 3: ACADEMIC NOTICES & DATESHEETS (CLEAN HEADING + PDF DOWNLOAD ONLY)
            ═════════════════════════════════════════════ */}
        {activeTab === "notices" && (
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Clean, Elegant Academic Board Heading */}
            <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif font-bold text-2xl text-slate-900">
                  Academic Notices
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Official circulars, academic notifications, and examination notices published by college administration.
                </p>
              </div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                {academicNotices.length} {academicNotices.length === 1 ? "Notice" : "Notices"}
              </span>
            </div>

            {/* Notice Cards: Title & PDF Document Download only */}
            {academicNotices.length > 0 ? (
              <div className="grid md:grid-cols-2 gap-4">
                {academicNotices.map((n) => (
                  <div
                    key={n._id}
                    className="bg-white rounded-2xl border border-slate-200 hover:border-slate-300 shadow-xs hover:shadow-md transition p-5 sm:p-6 flex flex-col justify-between group"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase">
                          {n.noticeType || "Notice"}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(n.createdAt).toLocaleDateString("en-IN", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      </div>

                      <h3 className="font-serif font-bold text-lg text-slate-900 mb-1">
                        {n.title}
                      </h3>
                      <p className="text-xs font-semibold text-emerald-600 mb-3">
                        {n.department || "All Departments"}
                      </p>

                      {n.content && (
                        <p className="text-xs text-slate-600 mb-4 leading-relaxed whitespace-pre-wrap">
                          {n.content}
                        </p>
                      )}
                    </div>

                    {/* Notice Image / Document Display */}
                    {n.documentUrl && /\.(png|jpe?g|webp|gif)$/i.test(n.documentUrl) ? (
                      <div
                        onClick={() => setSelectedFullImage(getMediaUrl(n.documentUrl))}
                        className="w-full max-h-[320px] overflow-hidden bg-slate-900/5 border border-slate-200 rounded-xl flex items-center justify-center p-2 my-2 relative group/img cursor-zoom-in"
                        title="Click to view full image"
                      >
                        <img
                          src={getMediaUrl(n.documentUrl)}
                          alt={n.title}
                          className="w-full h-auto max-h-[300px] object-contain block mx-auto rounded-lg transition-transform group-hover/img:scale-[1.02]"
                          loading="lazy"
                        />
                        <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-lg bg-black/70 text-white text-[10px] font-semibold flex items-center gap-1 backdrop-blur-xs opacity-0 group-hover/img:opacity-100 transition-opacity">
                          <Eye className="w-3 h-3" />
                          <span>View Full</span>
                        </div>
                      </div>
                    ) : n.documentUrl ? (
                      <a
                        href={getMediaUrl(n.documentUrl)}
                        target="_blank"
                        rel="noreferrer"
                        download
                        className="w-full mt-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-xs shadow-emerald-600/20"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download / View Notice Document (PDF)</span>
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
                <Bell className="w-12 h-12 text-blue-600 mx-auto mb-3" />
                <h3 className="font-serif font-bold text-lg text-slate-900 mb-1">
                  No Academic Notices Published Yet
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  When your college administration uploads official academic circulars or notices, they will appear right here for download.
                </p>
              </div>
            )}
          </div>
        )}



        {/* ═════════════════════════════════════════════
            TAB: CAMPUS MESSAGES & RECENT CHATS
            ═════════════════════════════════════════════ */}
        {activeTab === "messages" && (
          <div className="space-y-6 w-full">
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif font-bold text-xl text-slate-900 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-blue-600" />
                  <span>Campus Messages & Recent Conversations</span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Direct encrypted communications with alumni mentors and classmates, sorted with the most recent messages first.
                </p>
              </div>

              {/* Search & Filter */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-60">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={conversationsSearch}
                    onChange={(e) => setConversationsSearch(e.target.value)}
                    placeholder="Search by name, company..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                  />
                </div>

                <select
                  value={conversationsFilter}
                  onChange={(e) => setConversationsFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-600"
                >
                  <option value="all">All Chats</option>
                  <option value="unread">Unread Chats</option>
                  <option value="alumni">Alumni Mentors</option>
                  <option value="student">Student Peers</option>
                </select>
              </div>
            </div>

            {/* Conversation List */}
            {filteredConversations.length > 0 ? (
              <div className="space-y-3">
                {filteredConversations.map((c) => {
                  const hasUnread = (c.unreadCount || 0) > 0;
                  return (
                    <div
                      key={c.user._id}
                      onClick={() => setChatRecipientId(c.user._id)}
                      className={`p-4 sm:p-5 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-4 group ${
                        hasUnread
                          ? "bg-blue-50/70 border-blue-300 hover:border-blue-500 shadow-xs"
                          : "bg-white border-slate-200 hover:border-blue-300 hover:bg-slate-50/70 shadow-xs"
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <div className="relative flex-shrink-0">
                          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center font-bold text-blue-600 overflow-hidden text-sm">
                            {c.user.profileImage ? (
                              <img
                                src={getMediaUrl(c.user.profileImage)}
                                alt={c.user.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition"
                              />
                            ) : (
                              <span>{c.user.name?.[0]?.toUpperCase() || "U"}</span>
                            )}
                          </div>
                          <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap mb-0.5">
                            <h3 className="font-serif font-bold text-sm text-slate-900 group-hover:text-blue-600 transition truncate">
                              {c.user.name}
                            </h3>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap ${
                                c.user.role === "alumni"
                                  ? "bg-blue-50 text-blue-700 border border-blue-200"
                                  : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                              }`}
                            >
                              {c.user.role === "alumni" ? "Alumni" : "Student"}
                            </span>
                            {c.user.currentCompany && (
                              <span className="text-[11px] text-slate-500 font-medium truncate">
                                @ {c.user.currentCompany}
                              </span>
                            )}
                          </div>

                          <p
                            className={`text-xs truncate ${
                              hasUnread ? "font-bold text-slate-900" : "text-slate-500"
                            }`}
                          >
                            {c.lastMessage}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1.5 flex-shrink-0 text-right">
                        <span className="text-[11px] text-slate-400 font-mono">
                          {formatTimeAgo(c.lastMessageAt)}
                        </span>
                        {hasUnread && (
                          <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white font-bold text-[10px] shadow-xs">
                            {c.unreadCount} new
                          </span>
                        )}
                        <span className="text-[11px] font-semibold text-blue-600 opacity-0 group-hover:opacity-100 transition flex items-center gap-1">
                          Chat →
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
                <MessageSquare className="w-12 h-12 text-blue-600 mx-auto mb-3" />
                <h3 className="font-serif font-bold text-lg text-slate-900 mb-1">
                  No Conversations Yet
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mb-5">
                  Reach out to alumni mentors for interview guidance, career advice, and referrals.
                </p>
                <button
                  onClick={() => setActiveTab("network")}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition shadow-xs shadow-blue-600/20"
                >
                  Browse Campus Network Directory →
                </button>
              </div>
            )}
          </div>
        )}



        {/* ═════════════════════════════════════════════
            TAB 4: CAMPUS NETWORK (ALUMNI & COLLEAGUES)
            ═════════════════════════════════════════════ */}
        {activeTab === "network" && (
          <div className="space-y-6 w-full">
            <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-serif font-bold text-xl text-slate-900">
                  Campus Network Directory
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Connect with verified alumni mentors for career guidance, and interact with fellow campus colleagues.
                </p>
              </div>

              {/* Search & Role Filter with Correct Synchronized Counts */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-60">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search by name, company, skills..."
                    value={networkSearch}
                    onChange={(e) => setNetworkSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                  />
                </div>

                <select
                  value={networkRoleFilter}
                  onChange={(e) => setNetworkRoleFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-blue-600 font-semibold"
                >
                  <option value="all">Everyone in Network</option>
                  <option value="connected">My Connections (Accepted)</option>
                  <option value="alumni">Alumni Mentors</option>
                  <option value="student">Student Colleagues</option>
                </select>

                <select
                  value={networkDeptFilter}
                  onChange={(e) => setNetworkDeptFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-blue-600 font-semibold"
                >
                  <option value="all">All Departments</option>
                  {(collegeDetails?.departments || []).map((d, i) => (
                    <option key={i} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Incoming Pending Connection Requests Banner */}
            {pendingRequests.length > 0 && (
              <div className="bg-gradient-to-r from-blue-50/90 via-sky-50/70 to-indigo-50/80 p-5 rounded-3xl border border-blue-200 shadow-xs">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-serif font-bold text-sm text-slate-900 flex items-center gap-2">
                    <UserPlus className="w-4 h-4 text-blue-600" />
                    <span>Incoming Connection Requests</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white font-mono">
                      {pendingRequests.length}
                    </span>
                  </h3>
                  <span className="text-[11px] text-slate-500 hidden sm:inline">
                    Accept to unlock direct mentorship and messaging
                  </span>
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
                                : `Student • ${sender.department || "Colleague"}`}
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

            {/* Network Cards Grid */}
            {filteredNetwork.length > 0 ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredNetwork.map((m) => {
                  const isConnected = m.connectionStatus === "accepted";
                  const isPending = m.connectionStatus === "pending";
                  const isIncomingPending = m.connectionStatus === "incoming_pending";

                  return (
                    <div
                      key={m._id}
                      className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:border-blue-300 transition overflow-hidden flex flex-col justify-between"
                    >
                      <div className="p-5">
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 font-bold flex items-center justify-center overflow-hidden flex-shrink-0 shadow-2xs">
                            {m.profileImage ? (
                              <img
                                src={getMediaUrl(m.profileImage)}
                                alt={m.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-base">{m.name?.[0]?.toUpperCase()}</span>
                            )}
                          </div>

                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              m.role === "alumni"
                                ? "bg-blue-50 text-blue-700 border border-blue-200"
                                : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                            }`}
                          >
                            {m.role === "alumni"
                              ? `Class of ${m.passingYear || "Alumni"}`
                              : `Batch ${m.admissionYear || "Colleague"}`}
                          </span>
                        </div>

                        <h3
                          onClick={() => setSelectedMemberId(m._id)}
                          className="font-serif font-bold text-base text-slate-900 hover:text-blue-600 cursor-pointer transition truncate"
                        >
                          {m.name}
                        </h3>
                        <p className="text-xs font-semibold text-blue-600 mt-0.5 truncate">
                          {m.role === "alumni"
                            ? `${m.designation || "Graduate"} ${m.currentCompany ? `@ ${m.currentCompany}` : ""}`
                            : `Student Colleague • ${m.department || "General"}`}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {m.department || "Campus Department"}
                        </p>

                        {m.bio && (
                          <p className="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
                            {m.bio}
                          </p>
                        )}

                        {m.skills && m.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-3">
                            {m.skills.slice(0, 3).map((s, i) => (
                              <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700 font-medium">
                                {s}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="bg-slate-50 p-3 sm:p-4 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                        <button
                          onClick={() => setSelectedMemberId(m._id)}
                          className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 font-semibold text-xs transition shadow-2xs cursor-pointer"
                        >
                          Profile
                        </button>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          {/* Direct Message (4 intro messages before reply, unlimited after reply) */}
                          <button
                            onClick={() => setChatRecipientId(m._id)}
                            className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold text-xs flex items-center gap-1.5 transition shadow-2xs cursor-pointer"
                            title="Direct Message (Up to 4 messages before reply, unlimited after reply)"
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
                                onClick={() => handleRespondConnection(m.connectionId, "accepted")}
                                className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition shadow-xs flex items-center gap-1 cursor-pointer"
                                title="Accept Connection"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Accept</span>
                              </button>
                              <button
                                onClick={() => handleRespondConnection(m.connectionId, "rejected")}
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
                              onClick={() => handleSendConnection(m._id)}
                              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1 transition shadow-xs cursor-pointer"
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
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
                <Users className="w-12 h-12 text-blue-600 mx-auto mb-3" />
                <h3 className="font-serif font-bold text-lg text-slate-900 mb-1">
                  No Members Found
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Try adjusting your search query, role filter, or department filter.
                </p>
              </div>
            )}
          </div>
        )}



        {/* ═════════════════════════════════════════════
            TAB 5: STUDENT PROFILE & RESUME (+ PASSWORD CHANGE)
            ═════════════════════════════════════════════ */}
        {activeTab === "profile" && (
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Profile Header Card with Cover Banner & Avatar Upload */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
              {/* Cover Banner */}
              <div className="relative h-36 sm:h-48 w-full bg-slate-100 overflow-hidden">
                {profile?.coverImage ? (
                  <img
                    src={getMediaUrl(profile.coverImage)}
                    alt="Cover Banner"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-800" />
                )}

                <label className="absolute bottom-3 right-3 z-10 cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-black/70 hover:bg-black/90 text-white text-xs font-semibold backdrop-blur-md transition shadow-md">
                  <Camera className="w-3.5 h-3.5 text-blue-300" />
                  <span>{coverUploading ? "Uploading..." : "Change Cover"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onClick={(e) => {
                      e.target.value = null;
                    }}
                    onChange={handleCoverUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Avatar & User Details */}
              <div className="p-6 sm:p-8 relative">
                <div className="flex flex-wrap items-end justify-between gap-4 -mt-16 sm:-mt-20 mb-4">
                  <div className="relative">
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-white border-4 border-white shadow-xl flex items-center justify-center overflow-hidden text-3xl font-serif font-bold text-blue-600">
                      {profile?.profileImage ? (
                        <img
                          src={getMediaUrl(profile.profileImage)}
                          alt={profile.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span>{profile?.name?.[0]?.toUpperCase() || "S"}</span>
                      )}
                    </div>

                    <label
                      className="absolute bottom-0 right-0 z-10 p-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white cursor-pointer shadow-md transition"
                      title="Change Avatar Photo"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        onClick={(e) => {
                          e.target.value = null;
                        }}
                        onChange={handleAvatarUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <button
                    onClick={() => setIsEditingProfile(!isEditingProfile)}
                    className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs transition border border-blue-200 flex items-center gap-2 shadow-2xs"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{isEditingProfile ? "Cancel Editing" : "Edit Profile Details"}</span>
                  </button>
                </div>

                <div>
                  <h2 className="font-serif font-bold text-2xl text-slate-900">
                    {profile?.name || user?.name}
                  </h2>

                  <p className="text-xs text-slate-500 font-mono mt-1">
                    {profile?.email || user?.email} • {collegeDetails?.name} ({collegeCode.toUpperCase()})
                  </p>

                  {profile?.bio && (
                    <p className="text-xs text-slate-700 mt-3 leading-relaxed max-w-2xl">
                      {profile.bio}
                    </p>
                  )}

                  {/* Skills tags */}
                  {profile?.skills && profile.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {profile.skills.map((s, i) => (
                        <span key={i} className="text-[10px] px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 font-medium">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Profile Editing Form */}
            {isEditingProfile ? (
              <form onSubmit={handleSaveProfile} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6 text-xs text-slate-800">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <h3 className="font-serif font-bold text-base text-slate-900">
                    Edit Student Profile & Internship
                  </h3>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-xs shadow-blue-600/20"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingProfile ? "Saving..." : "Save Changes"}</span>
                  </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Department</label>
                    <input
                      type="text"
                      value={profileForm.department}
                      onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
                      className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Branch / Specialization</label>
                    <input
                      type="text"
                      value={profileForm.branch}
                      onChange={(e) => setProfileForm({ ...profileForm, branch: e.target.value })}
                      placeholder="e.g. AI / Machine Learning"
                      className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Enrollment Number</label>
                    <input
                      type="text"
                      value={profileForm.enrollmentNumber}
                      onChange={(e) => setProfileForm({ ...profileForm, enrollmentNumber: e.target.value })}
                      className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600 font-mono"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Admission Year</label>
                    <input
                      type="number"
                      value={profileForm.admissionYear}
                      onChange={(e) => setProfileForm({ ...profileForm, admissionYear: e.target.value })}
                      placeholder="e.g. 2023"
                      className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Expected Passing Year</label>
                    <input
                      type="number"
                      value={profileForm.passingYear}
                      onChange={(e) => setProfileForm({ ...profileForm, passingYear: e.target.value })}
                      placeholder="e.g. 2027"
                      className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Bio / About Me</label>
                  <textarea
                    rows={3}
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    placeholder="Tell your college network and alumni mentors about yourself..."
                    className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600 resize-none"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Skills (Comma-separated)</label>
                  <input
                    type="text"
                    value={profileForm.skills}
                    onChange={(e) => setProfileForm({ ...profileForm, skills: e.target.value })}
                    placeholder="e.g. React, Node.js, Python, Data Structures, UI/UX"
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                  />
                </div>

                {/* Internship & Industrial Training Details */}
                <div className="p-5 rounded-2xl bg-blue-50/50 border border-blue-200 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-serif font-bold text-sm text-slate-900 flex items-center gap-2">
                        <Briefcase className="w-4 h-4 text-blue-600" />
                        <span>Internship & Industrial Training Details</span>
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Help alumni mentors see what you are learning and refer you for future opportunities
                      </p>
                    </div>

                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={profileForm.internship.isDoing}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            internship: {
                              ...profileForm.internship,
                              isDoing: e.target.checked,
                            },
                          })
                        }
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 w-4 h-4"
                      />
                      <span className="text-xs font-bold text-slate-800">Currently Doing Internship?</span>
                    </label>
                  </div>

                  {profileForm.internship.isDoing && (
                    <div className="space-y-3 pt-2 border-t border-blue-100">
                      <div className="grid sm:grid-cols-2 gap-3">
                        <div>
                          <label className="font-semibold text-slate-700 block mb-1">Company / Organization *</label>
                          <input
                            type="text"
                            placeholder="e.g. Microsoft, Razorpay, or Tech Startup"
                            value={profileForm.internship.company}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                internship: { ...profileForm.internship, company: e.target.value },
                              })
                            }
                            className="w-full p-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                          />
                        </div>

                        <div>
                          <label className="font-semibold text-slate-700 block mb-1">Role / Profile *</label>
                          <input
                            type="text"
                            placeholder="e.g. Frontend Developer Intern, ML Intern"
                            value={profileForm.internship.role}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                internship: { ...profileForm.internship, role: e.target.value },
                              })
                            }
                            className="w-full p-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                          />
                        </div>

                        <div>
                          <label className="font-semibold text-slate-700 block mb-1">Duration</label>
                          <input
                            type="text"
                            placeholder="e.g. 6 Months (Jan 2026 - Jun 2026)"
                            value={profileForm.internship.duration}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                internship: { ...profileForm.internship, duration: e.target.value },
                              })
                            }
                            className="w-full p-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                          />
                        </div>

                        <div>
                          <label className="font-semibold text-slate-700 block mb-1">Stipend / Compensation</label>
                          <input
                            type="text"
                            placeholder="e.g. ₹25,000 / month, or Unpaid"
                            value={profileForm.internship.stipend}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                internship: { ...profileForm.internship, stipend: e.target.value },
                              })
                            }
                            className="w-full p-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">
                          What are you learning / Tech Stack & Real Projects?
                        </label>
                        <textarea
                          rows={3}
                          placeholder="Detail the technologies, libraries, architectures, and projects you are learning during this internship so alumni mentors can review your skill progress..."
                          value={profileForm.internship.learningDetails}
                          onChange={(e) =>
                            setProfileForm({
                              ...profileForm,
                              internship: { ...profileForm.internship, learningDetails: e.target.value },
                            })
                          }
                          className="w-full p-2.5 rounded-xl bg-white border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600 resize-none"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Professional Links */}
                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1 flex items-center gap-1">
                      <Github className="w-3.5 h-3.5" />
                      <span>GitHub URL</span>
                    </label>
                    <input
                      type="url"
                      placeholder="https://github.com/..."
                      value={profileForm.githubUrl}
                      onChange={(e) => setProfileForm({ ...profileForm, githubUrl: e.target.value })}
                      className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1 flex items-center gap-1">
                      <Linkedin className="w-3.5 h-3.5 text-blue-600" />
                      <span>LinkedIn URL</span>
                    </label>
                    <input
                      type="url"
                      placeholder="https://linkedin.com/in/..."
                      value={profileForm.linkedinUrl}
                      onChange={(e) => setProfileForm({ ...profileForm, linkedinUrl: e.target.value })}
                      className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1 flex items-center gap-1">
                      <Globe className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Portfolio Website</span>
                    </label>
                    <input
                      type="url"
                      placeholder="https://myportfolio.com"
                      value={profileForm.portfolioUrl}
                      onChange={(e) => setProfileForm({ ...profileForm, portfolioUrl: e.target.value })}
                      className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold transition shadow-xs shadow-blue-600/20"
                  >
                    {savingProfile ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            ) : null}

            {/* Read-Only Credentials & Internship Info Cards */}
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs space-y-6 text-slate-800">
              {/* Academic Enrollment Info */}
              <div>
                <h3 className="font-serif font-bold text-base text-slate-900 mb-3">
                  Academic Enrollment Credentials
                </h3>
                <div className="grid sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] text-slate-500 block">College Tenant:</span>
                    <strong className="text-slate-900">{collegeDetails?.name} ({collegeCode.toUpperCase()})</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] text-slate-500 block">Department / Branch:</span>
                    <strong className="text-slate-900">{profile?.department || "General"} {profile?.branch ? `(${profile.branch})` : ""}</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] text-slate-500 block">Enrollment Number:</span>
                    <strong className="text-blue-600 font-mono font-bold">{profile?.enrollmentNumber || "Institutional Roster"}</strong>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[11px] text-slate-500 block">Admission / Passing Batch:</span>
                    <strong className="text-slate-900">
                      {profile?.admissionYear ? `Class of ${Number(profile.admissionYear) + 4}` : "Active Student"}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Internship & Industrial Training Card */}
              {profile?.internship?.isDoing && (
                <div className="p-5 rounded-2xl bg-blue-50/40 border border-blue-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 uppercase tracking-wider">
                      Active Internship / Training
                    </span>
                    {profile.internship.stipend && (
                      <span className="text-xs font-semibold text-slate-700">
                        {profile.internship.stipend}
                      </span>
                    )}
                  </div>

                  <div>
                    <h4 className="font-serif font-bold text-base text-slate-900">
                      {profile.internship.role || "Intern"}
                    </h4>
                    <p className="text-xs font-semibold text-blue-600">
                      @ {profile.internship.company} {profile.internship.duration ? `• ${profile.internship.duration}` : ""}
                    </p>
                  </div>

                  {profile.internship.learningDetails && (
                    <div className="pt-2 border-t border-blue-100 text-xs text-slate-700">
                      <strong className="text-slate-900 block mb-1">Key Learnings & Tech Stack:</strong>
                      <p className="leading-relaxed whitespace-pre-wrap">{profile.internship.learningDetails}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Resume Document Upload Section */}
              <div className="border-t border-slate-100 pt-6">
                <h3 className="font-serif font-bold text-base text-slate-900 mb-1">
                  Institutional Resume / CV Document
                </h3>
                <p className="text-xs text-slate-500 mb-4">
                  Upload your latest PDF resume. Verified alumni and campus placement cells can review it when referring you to hiring drives.
                </p>

                <div className="p-6 rounded-2xl bg-slate-50 border-2 border-dashed border-slate-300 hover:border-blue-600 transition text-center flex flex-col items-center justify-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center font-bold">
                    <FileText className="w-6 h-6" />
                  </div>

                  {profile?.resume ? (
                    <div className="space-y-2">
                      <p className="text-xs font-bold text-emerald-700 flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>Verified Resume Uploaded</span>
                      </p>
                      <div className="flex flex-wrap items-center justify-center gap-3">
                        <a
                          href={getMediaUrl(profile.resume)}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-xs shadow-blue-600/20"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>View Current PDF</span>
                        </a>

                        <label className="cursor-pointer px-4 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs border border-slate-200 transition shadow-2xs">
                          <span>{resumeUploading ? "Uploading..." : "Replace File"}</span>
                          <input
                            type="file"
                            accept="application/pdf"
                            onChange={handleResumeUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="cursor-pointer px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs inline-flex items-center gap-2 transition shadow-xs shadow-blue-600/20">
                        <Upload className="w-4 h-4" />
                        <span>{resumeUploading ? "Uploading..." : "Upload Resume (.pdf)"}</span>
                        <input
                          type="file"
                          accept="application/pdf"
                          onChange={handleResumeUpload}
                          className="hidden"
                        />
                      </label>
                      <p className="text-[11px] text-slate-400 mt-2">
                        Supported format: PDF only • Max size: 5MB
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Password Management inside Profile section */}
              <div className="border-t border-slate-100 pt-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center font-bold">
                    <KeyRound className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Student Account Password</h4>
                    <p className="text-[11px] text-slate-500">
                      Change your account login password anytime here.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowPasswordModal(true)}
                  className="px-4 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs border border-blue-200 transition"
                >
                  Change Password
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ─────────────────────────────────────────────
          MODAL: PROFILE VIEWER
          ───────────────────────────────────────────── */}
      {selectedMemberId && (
        <ProfileViewModal
          memberId={selectedMemberId}
          onClose={() => setSelectedMemberId(null)}
          onOpenChat={(id) => {
            setSelectedMemberId(null);
            setChatRecipientId(id);
          }}
          onConnectionChange={() => {
            connectionsAPI.getNetwork().then((list) => {
              const myId = String(profile?._id || user?._id || "");
              const valid = (list || []).filter(
                (m) =>
                  (m.role === "alumni" || m.role === "student") &&
                  String(m._id) !== myId
              );
              setNetworkMembers(valid);
            });
          }}
        />
      )}

      {/* ─────────────────────────────────────────────
          MODAL: DIRECT CHAT WITH 4-INTRO LIMIT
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

      {/* ─────────────────────────────────────────────
          MODAL: CHANGE PASSWORD
          ───────────────────────────────────────────── */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-800 relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center font-bold">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-serif font-bold text-lg text-slate-900">
                    Change Password
                  </h3>
                  <p className="text-xs text-slate-500">
                    Set a secure personal password
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPasswordModal(false)}
                className="p-2 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {passwordError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{passwordError}</span>
              </div>
            )}

            {passwordSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{passwordSuccess}</span>
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Current / Temporary Password *
                </label>
                <input
                  type="password"
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  New Password (min 6 characters) *
                </label>
                <input
                  type="password"
                  required
                  value={passwordForm.newPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, newPassword: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">
                  Confirm New Password *
                </label>
                <input
                  type="password"
                  required
                  value={passwordForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={passwordSubmitting}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold transition shadow-xs shadow-blue-600/20"
                >
                  {passwordSubmitting ? "Changing..." : "Change Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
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
