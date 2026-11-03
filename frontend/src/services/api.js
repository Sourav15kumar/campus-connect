import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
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
  getAlumni: async (code, filters = {}) => {
    const query = new URLSearchParams(filters).toString();
    const res = await api.get(`/colleges/${code}/alumni?${query}`);
    return res.data;
  },
  updateAlumniStatus: async (code, alumniId, data) => {
    const res = await api.put(`/colleges/${code}/alumni/${alumniId}/status`, data);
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
  uploadProfileImage: async (formData) => {
    const res = await api.post("/profile/upload-profile", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },
  uploadCoverImage: async (formData) => {
    const res = await api.post("/profile/upload-cover", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res.data;
  },
};

export default api;
