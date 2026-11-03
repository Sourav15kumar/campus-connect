import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  GraduationCap,
  Building2,
  Lock,
  Mail,
  ArrowRight,
  AlertCircle,
  School,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { collegeAPI } from "../services/api";

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const collegeCodeParam = searchParams.get("collegeCode") || "";

  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [collegeCode, setCollegeCode] = useState(collegeCodeParam);
  const [collegeInfo, setCollegeInfo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch college branding if collegeCode is provided
  useEffect(() => {
    if (collegeCodeParam) {
      collegeAPI
        .getPublicPortal(collegeCodeParam)
        .then((data) => setCollegeInfo(data))
        .catch(() => setCollegeInfo(null));
    }
  }, [collegeCodeParam]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please provide your email address and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await login({ email, password, collegeCode });

      // Role-based routing
      if (res.role === "college_admin") {
        navigate(`/college/${res.collegeCode}/admin`);
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.message || "Invalid credentials. Please verify and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0d14] text-slate-100 flex items-center justify-center p-6 relative selection:bg-amber-400 selection:text-black">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[140px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[140px]" />
      </div>

      <div className="w-full max-w-4xl glass-panel rounded-3xl border border-white/10 overflow-hidden shadow-2xl relative z-10 grid md:grid-cols-2">
        {/* Left Side: Form */}
        <div className="p-8 sm:p-12 flex flex-col justify-between">
          <div>
            {/* Brand Logo */}
            <div
              onClick={() => navigate("/")}
              className="flex items-center gap-2 cursor-pointer mb-8"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-blue-600 p-[1px]">
                <div className="w-full h-full bg-[#0a0d14] rounded-lg flex items-center justify-center">
                  <GraduationCap className="w-4 h-4 text-amber-300" />
                </div>
              </div>
              <span className="font-serif font-bold text-lg text-white">CampusConnect</span>
            </div>

            {/* Portal Branding if College Scoped */}
            {collegeInfo ? (
              <div className="mb-6 p-4 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center gap-3">
                <School className="w-6 h-6 text-amber-300 flex-shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-white line-clamp-1">
                    {collegeInfo.name}
                  </div>
                  <div className="text-[10px] text-amber-300 font-mono">
                    Official College Portal ({collegeInfo.code})
                  </div>
                </div>
              </div>
            ) : null}

            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white mb-2">
              Welcome Back
            </h2>
            <p className="text-xs text-slate-400 mb-6">
              Sign in to access your digital campus, alumni network, and opportunities.
            </p>

            {error && (
              <div className="mb-6 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your registered email"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs focus:border-amber-400 focus:outline-none"
                  />
                </div>
              </div>

              {!collegeCodeParam && (
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1">
                    College Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={collegeCode}
                    onChange={(e) => setCollegeCode(e.target.value.toUpperCase())}
                    placeholder="e.g. IITB, BITS-PILANI"
                    className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-mono uppercase placeholder-slate-500 text-xs focus:border-amber-400 focus:outline-none"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 font-bold text-xs hover:brightness-110 transition shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
              >
                {loading ? (
                  <span>Signing In...</span>
                ) : (
                  <>
                    <span>Sign In to Campus</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="mt-8 pt-6 border-t border-white/10 text-xs text-slate-400 text-center">
            Don't have an account?{" "}
            <button
              onClick={() =>
                navigate(
                  collegeCode
                    ? `/register?collegeCode=${collegeCode}`
                    : "/register"
                )
              }
              className="text-amber-400 font-semibold hover:underline"
            >
              Register here
            </button>
          </div>
        </div>

        {/* Right Side: Showcase */}
        <div className="hidden md:flex flex-col justify-between p-12 bg-gradient-to-br from-blue-950/60 via-slate-900/60 to-[#0a0d14] border-l border-white/10 relative overflow-hidden">
          <div className="relative z-10">
            <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300 font-semibold block mb-2">
              Verified Institutional Network
            </span>
            <h3 className="text-3xl font-serif font-bold text-white mb-4">
              Your Campus Ecosystem
            </h3>
            <p className="text-slate-300 text-xs leading-relaxed">
              Connect with your campus community. Network with seniors, access job
              opportunities from successful alumni, and collaborate on real projects.
            </p>
          </div>

          <div className="space-y-3 relative z-10">
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span className="text-xs text-slate-200">
                100% Verified students and alumni profiles
              </span>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span className="text-xs text-slate-200">
                Direct recruitment & startup opportunities
              </span>
            </div>
            <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              <span className="text-xs text-slate-200">
                College-moderated campus community & notices
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}