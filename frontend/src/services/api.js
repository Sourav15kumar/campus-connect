import axios from "axios";

export const getBaseApiUrl = () => {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;
  if (typeof window !== "undefined" && window.location.hostname) {
    if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
      return "http://localhost:5000/api";
    }
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(window.location.hostname)) {
      return `http://${window.location.hostname}:5000/api`;
    }
    return "https://campus-connect-g02l.onrender.com/api";
  }
  return "https://campus-connect-g02l.onrender.com/api";
};

const api = axios.create({
  baseURL: getBaseApiUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT Bearer Token to outgoing requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Let browser set multipart/form-data boundary automatically
    if (config.data instanceof FormData) {
      if (config.headers) {
        delete config.headers["Content-Type"];
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Unified Error Response Handler
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      "An unexpected error occurred";
    return Promise.reject(new Error(message));
  }
);

// ─────────────────────────────────────────────
// AUTH APIS
// ─────────────────────────────────────────────
export const authAPI = {
  login: async (credentials) => {
    const res = await api.post("/auth/login", credentials);
    return res.data;
  },
  register: async (userData) => {
    const res = await api.post("/auth/register", userData);
    return res.data;
  },
  getMe: async () => {
    const res = await api.get("/auth/me");
    return res.data;
  },
  changePassword: async (data) => {
    const res = await api.post("/auth/change-password", data);
    return res.data;
  },
};

// ─────────────────────────────────────────────
// COLLEGE TENANT APIS
// ─────────────────────────────────────────────
export const collegeAPI = {
  registerCollege: async (data) => {
    const res = await api.post("/colleges/register", data);
    return res.data;
  },
  verifyAccess: async (data) => {
    const res = await api.post("/colleges/verify-access", data);
    return res.data;
  },
  checkCode: async (code) => {
    const res = await api.get(`/colleges/check-code/${code}`);
    return res.data;
  },
  searchColleges: async (query = "") => {
    const res = await api.get(`/colleges/search?query=${encodeURIComponent(query)}`);
    return res.data;
  },
  getPublicPortal: async (code) => {
    const res = await api.get(`/colleges/${code}/public`);
    return res.data;
  },
  getStats: async (code) => {
    const res = await api.get(`/colleges/${code}/stats`);
    return res.data;
  },
  updateProfile: async (code, data) => {
    const res = await api.put(`/colleges/${code}/profile`, data);
    return res.data;
  },
  getStudents: async (code, filters = {}) => {
    const query = new URLSearchParams(filters).toString();
    const res = await api.get(`/colleges/${code}/students?${query}`);
    return res.data;
  },
  updateStudentStatus: async (code, studentId, data) => {
    const res = await api.put(`/colleges/${code}/students/${studentId}/status`, data);
    return res.data;
  },
  deleteStudent: async (code, studentId) => {
    const res = await api.delete(`/colleges/${code}/students/${studentId}`);
    return res.data;
  },
  getAlumni: async (code, filters = {}) => {
    const query = new URLSearchParams(filters).toString();
    const res = await api.get(`/colleges/${code}/alumni?${query}`);
    return res.data;
  },
  updateAlumniStatus: async (code, alumniId, data) => {
    const res = await api.put(`/colleges/${code}/alumni/${alumniId}/status`, data);
    return res.data;
  },
  deleteAlumni: async (code, alumniId) => {
    const res = await api.delete(`/colleges/${code}/alumni/${alumniId}`);
    return res.data;
  },
  updateEmailSettings: async (code, data) => {
    const res = await api.put(`/colleges/${code}/email-settings`, data);
    return res.data;
  },
  sendTestEmail: async (code, data) => {
    const res = await api.post(`/colleges/${code}/email-settings/test`, data);
    return res.data;
  },
  getNotices: async (code) => {
    const res = await api.get(`/colleges/${code}/notices`);
    return res.data;
  },
  createNotice: async (code, data) => {
    const res = await api.post(`/colleges/${code}/notices`, data);
    return res.data;
  },
  deleteNotice: async (code, id) => {
    const res = await api.delete(`/colleges/${code}/notices/${id}`);
    return res.data;
  },
  uploadMedia: async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    const res = await api.post("/colleges/upload-media", formData);
    return res.data;
  },
  uploadRoster: async (code, rosterPayload) => {
    if (rosterPayload instanceof FormData) {
      const res = await api.post(`/colleges/${code}/roster`, rosterPayload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    }
    const res = await api.post(`/colleges/${code}/roster`, { rosterData: rosterPayload });
    return res.data;
  },
  addSingleStudent: async (code, studentData) => {
    const res = await api.post(`/colleges/${code}/students/single`, studentData);
    return res.data;
  },
  uploadAlumniRoster: async (code, rosterPayload) => {
    if (rosterPayload instanceof FormData) {
      const res = await api.post(`/colleges/${code}/alumni-roster`, rosterPayload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return res.data;
    }
    const res = await api.post(`/colleges/${code}/alumni-roster`, { rosterData: rosterPayload });
    return res.data;
  },
  graduateBatch: async (code, data) => {
    const res = await api.post(`/colleges/${code}/students/graduate-batch`, data);
    return res.data;
  },
  getEvents: async (code) => {
    const res = await api.get(`/colleges/${code}/events`);
    return res.data;
  },
  createEvent: async (code, data) => {
    const res = await api.post(`/colleges/${code}/events`, data);
    return res.data;
  },
  updateEvent: async (code, eventId, data) => {
    const res = await api.put(`/colleges/${code}/events/${eventId}`, data);
    return res.data;
  },
  deleteEvent: async (code, eventId) => {
    const res = await api.delete(`/colleges/${code}/events/${eventId}`);
    return res.data;
  },
  getOpportunities: async (code) => {
    const res = await api.get(`/colleges/${code}/opportunities`);
    return res.data;
  },
  createOpportunity: async (code, data) => {
    const res = await api.post(`/colleges/${code}/opportunities`, data);
    return res.data;
  },
  updateOpportunity: async (code, id, data) => {
    const res = await api.put(`/colleges/${code}/opportunities/${id}`, data);
    return res.data;
  },
  deleteOpportunity: async (code, id) => {
    const res = await api.delete(`/colleges/${code}/opportunities/${id}`);
    return res.data;
  },
};

// ─────────────────────────────────────────────
// USER PROFILE APIS
// ─────────────────────────────────────────────
export const profileAPI = {
  getProfile: async () => {
    const res = await api.get("/profile/me");
    return res.data;
  },
  updateProfile: async (data) => {
    const res = await api.put("/profile/update", data);
    return res.data;
  },
  uploadProfileImage: async (fileOrFormData) => {
    let formData;
    if (fileOrFormData instanceof FormData) {
      formData = fileOrFormData;
    } else {
      formData = new FormData();
      formData.append("image", fileOrFormData);
      formData.append("file", fileOrFormData);
    }
    const res = await api.post("/profile/upload-profile", formData);
    return res.data;
  },
  uploadCoverImage: async (fileOrFormData) => {
    let formData;
    if (fileOrFormData instanceof FormData) {
      formData = fileOrFormData;
    } else {
      formData = new FormData();
      formData.append("cover", fileOrFormData);
      formData.append("image", fileOrFormData);
    }
    const res = await api.post("/profile/upload-cover", formData);
    return res.data;
  },
  uploadResume: async (fileOrFormData) => {
    let formData;
    if (fileOrFormData instanceof FormData) {
      formData = fileOrFormData;
    } else {
      formData = new FormData();
      formData.append("resume", fileOrFormData);
      formData.append("file", fileOrFormData);
    }
    const res = await api.post("/profile/upload-resume", formData);
    return res.data;
  },
  getMember: async (id) => {
    const res = await api.get(`/profile/member/${id}`);
    return res.data;
  },
};

// ─────────────────────────────────────────────
// COMMUNITY POSTS APIS
// ─────────────────────────────────────────────
export const postsAPI = {
  getPosts: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await api.get(`/posts?${query}`);
    return res.data;
  },
  createPost: async (data) => {
    const res = await api.post("/posts", data);
    return res.data;
  },
  likePost: async (id) => {
    const res = await api.put(`/posts/${id}/like`);
    return res.data;
  },
  commentPost: async (id, text) => {
    const res = await api.post(`/posts/${id}/comment`, { text });
    return res.data;
  },
  deletePost: async (id) => {
    const res = await api.delete(`/posts/${id}`);
    return res.data;
  },
};

// ─────────────────────────────────────────────
// CAMPUS CONNECTIONS & DIRECTORY APIS
// ─────────────────────────────────────────────
export const connectionsAPI = {
  getNetwork: async (params = {}) => {
    const query = new URLSearchParams(params).toString();
    const res = await api.get(`/connections/network?${query}`);
    return res.data;
  },
  sendRequest: async (data) => {
    const res = await api.post("/connections/request", data);
    return res.data;
  },
  respondRequest: async (id, status) => {
    const res = await api.put(`/connections/${id}/respond`, { status });
    return res.data;
  },
  getMyConnections: async () => {
    const res = await api.get("/connections/my");
    return res.data;
  },
};

// ─────────────────────────────────────────────
// DIRECT MESSAGING & CHAT APIS
// ─────────────────────────────────────────────
export const messagesAPI = {
  getThread: async (otherUserId) => {
    const res = await api.get(`/messages/thread/${otherUserId}`);
    return res.data;
  },
  sendMessage: async (data) => {
    const res = await api.post("/messages/send", data);
    return res.data;
  },
  getConversations: async () => {
    const res = await api.get("/messages/conversations");
    return res.data;
  },
};

export default api;
