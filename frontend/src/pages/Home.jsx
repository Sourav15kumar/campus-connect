import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  GraduationCap,
  Lock,
  Building2,
  Search,
  ArrowRight,
  ChevronRight,
  School,
  Menu,
  X,
  ExternalLink,
  CheckCircle2,
  Users,
  Briefcase,
  KeyRound,
  AlertCircle,
} from "lucide-react";
import { collegeAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  // Search & directory state
  const [searchQuery, setSearchQuery] = useState("");
  const [colleges, setColleges] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Fast Passcode Gateway State
  const [gatewayCode, setGatewayCode] = useState("");
  const [gatewayPasscode, setGatewayPasscode] = useState("");
  const [gatewayLoading, setGatewayLoading] = useState(false);
  const [gatewayError, setGatewayError] = useState("");

  // Load real registered colleges from database
  useEffect(() => {
    const fetchColleges = async () => {
      try {
        const data = await collegeAPI.searchColleges("");
        setColleges(data || []);
      } catch (err) {
        console.error("Unable to load colleges:", err);
      }
    };
    fetchColleges();
  }, []);

  // Live College Search with real backend API
  const handleSearch = async (query) => {
    setSearchQuery(query);
    if (!query.trim()) {
      try {
        const data = await collegeAPI.searchColleges("");
        setColleges(data || []);
      } catch (err) {
        console.error("Search fetch failed:", err);
      }
      return;
    }

    setIsSearching(true);
    try {
      const results = await collegeAPI.searchColleges(query);
      setColleges(results || []);
    } catch (err) {
      console.error("Search query error:", err);
    } finally {
      setIsSearching(false);
    }
  };

  // Handle One-Time College Passcode Verification
  const handleGatewaySubmit = async (e) => {
    e.preventDefault();
    setGatewayError("");

    if (!gatewayCode.trim()) {
      setGatewayError("Please enter your College Code or select your college.");
      return;
    }

    setGatewayLoading(true);
    try {
      const res = await collegeAPI.verifyAccess({
        collegeCode: gatewayCode.trim(),
        accessPasscode: gatewayPasscode.trim(),
      });

      if (res.success && res.college?.code) {
        navigate(`/college/${res.college.code}`);
      } else {
        navigate(`/college/${gatewayCode.trim().toUpperCase()}`);
      }
    } catch (err) {
      setGatewayError(err.message || "Invalid college code or passcode. Please check with your college admin.");
    } finally {
      setGatewayLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-blue-600 selection:text-white">
      {/* Background Soft Glows (Light & Fresh) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-32 left-1/4 w-[500px] h-[500px] bg-blue-100/60 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 -right-24 w-[450px] h-[450px] bg-indigo-100/50 rounded-full blur-[130px]" />
        <div className="absolute -bottom-32 left-1/3 w-[550px] h-[550px] bg-slate-200/50 rounded-full blur-[140px]" />
      </div>

      {/* ─────────────────────────────────────────────
          TOP NAVIGATION BAR (LIGHT THEME)
      ───────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-white/90 border-b border-slate-200/80 backdrop-blur-md shadow-xs">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          
          {/* Brand Logo & Name (No "multi" tag, bespoke icon crest) */}
          <div
            onClick={() => navigate("/")}
            className="flex items-center gap-3.5 cursor-pointer group select-none"
          >
            {/* Academic Emblem */}
            <div className="relative flex items-center justify-center w-11 h-11 rounded-xl bg-blue-600 text-white shadow-md shadow-blue-600/20 ring-1 ring-blue-700/20 transition-transform duration-200 group-hover:scale-105">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-6 h-6 text-white"
              >
                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                <path d="M6 12v5c0 2 3 3 6 3s6-1 6-3v-5" />
              </svg>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white" />
            </div>

            <div>
              <span className="font-serif text-2xl font-bold tracking-tight text-slate-900 group-hover:text-blue-600 transition-colors">
                Campus Connect
              </span>
              <span className="block text-[11px] tracking-wide text-slate-500 font-medium">
                Verified Academic & Alumni Network
              </span>
            </div>
          </div>

          {/* Center Navigation Links (Desktop) */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#college-directory" className="hover:text-blue-600 transition-colors">
              College Directory
            </a>
            <a href="#how-it-works" className="hover:text-blue-600 transition-colors">
              How Access Works
            </a>
            <a href="#privacy-security" className="hover:text-blue-600 transition-colors">
              Privacy & Security
            </a>
            <a href="#institution-onboarding" className="hover:text-blue-600 transition-colors">
              For Colleges
            </a>
          </nav>

          {/* Right Action Endpoints (Desktop) */}
          <div className="hidden sm:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    if (user?.role === "college_admin") {
                      navigate(`/college/${user.collegeCode}/admin`);
                    } else {
                      navigate("/dashboard");
                    }
                  }}
                  className="px-4 py-2.5 text-sm font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-600/20 transition-colors"
                >
                  Dashboard ({user?.name ? user.name.split(" ")[0] : "Account"})
                </button>
                <button
                  onClick={logout}
                  className="px-3 py-2 text-xs text-slate-500 hover:text-slate-800 transition-colors"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <>
                {/* College Admin Dedicated Login */}
                <button
                  onClick={() => navigate("/login?role=college_admin")}
                  title="Restricted portal for verified institution administrators"
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-all border border-transparent hover:border-slate-200"
                >
                  <Lock className="w-3.5 h-3.5 text-blue-600" />
                  <span>College Admin</span>
                </button>

                {/* Student / Alumni Login */}
                <button
                  onClick={() => navigate("/login?role=student")}
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-950 rounded-xl hover:bg-slate-100 border border-slate-200 transition-colors"
                >
                  Sign In
                </button>

                {/* Register Your College */}
                <button
                  onClick={() => navigate("/college/register")}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-600/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Building2 className="w-4 h-4" />
                  <span>Register College</span>
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="sm:hidden p-2 rounded-lg text-slate-700 hover:text-slate-950 hover:bg-slate-100"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="sm:hidden border-t border-slate-200 bg-white px-6 py-5 space-y-4 shadow-lg">
            <nav className="flex flex-col space-y-3 text-sm font-medium text-slate-600 pb-4 border-b border-slate-100">
              <a
                href="#college-directory"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-blue-600"
              >
                College Directory
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-blue-600"
              >
                How Access Works
              </a>
              <a
                href="#privacy-security"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-blue-600"
              >
                Privacy & Data Security
              </a>
              <a
                href="#institution-onboarding"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:text-blue-600"
              >
                Institutional Onboarding
              </a>
            </nav>

            <div className="flex flex-col gap-2.5 pt-1">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/login?role=student");
                }}
                className="w-full py-2.5 text-center text-sm font-medium rounded-xl border border-slate-200 text-slate-800 hover:bg-slate-50"
              >
                Student / Alumni Sign In
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/login?role=college_admin");
                }}
                className="w-full py-2.5 flex items-center justify-center gap-2 text-sm font-medium rounded-xl border border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100"
              >
                <Lock className="w-4 h-4" />
                <span>College Admin Portal</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/college/register");
                }}
                className="w-full py-3 flex items-center justify-center gap-2 text-sm font-semibold rounded-xl bg-blue-600 text-white shadow-sm"
              >
                <Building2 className="w-4 h-4" />
                <span>Register Your College</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ─────────────────────────────────────────────
          HERO SECTION (CLEAN LIGHT DESIGN)
      ───────────────────────────────────────────── */}
      <section className="relative z-10 pt-14 sm:pt-20 pb-16 px-6 max-w-5xl mx-auto text-center">
        {/* Security Trust Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold tracking-wide mb-6">
          <ShieldCheck className="w-4 h-4 text-blue-600" />
          <span>Private Academic Ecosystem • Student & Alumni Community</span>
        </div>

        {/* Editorial Serif Headline */}
        <h1 className="text-4xl sm:text-6xl md:text-7xl font-serif font-bold text-slate-900 tracking-tight leading-[1.12] mb-6">
          Your Campus. Your Alumni. <br className="hidden sm:block" />
          <span className="text-blue-600">Your Future Network.</span>
        </h1>

        {/* Clear, Human Non-AI Subheadline */}
        <p className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto leading-relaxed mb-10">
          Campus Connect provides colleges with a secure, private digital workspace.
          Verified students connect directly with batch seniors, working alumni, and
          faculty mentors for jobs, internships, and institutional opportunities.
        </p>

        {/* ─────────────────────────────────────────────
            COLLEGE ACCESS GATEWAY (PASSCODE & CODE)
        ───────────────────────────────────────────── */}
        <div className="max-w-2xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xl shadow-slate-200/60 text-left mb-12">
          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-100">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-slate-900 text-lg">
                Enter Your College Campus Gateway
              </h3>
              <p className="text-xs text-slate-500">
                Enter your College Code and the Access Passcode provided by your college admin.
              </p>
            </div>
          </div>

          {gatewayError && (
            <div className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{gatewayError}</span>
            </div>
          )}

          <form onSubmit={handleGatewaySubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  College Code / ID
                </label>
                <input
                  type="text"
                  required
                  value={gatewayCode}
                  onChange={(e) => setGatewayCode(e.target.value.toUpperCase())}
                  placeholder="e.g. IITD, DU, BITS, GECU"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 font-mono text-sm uppercase focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  College Access Passcode <span className="text-slate-400 font-normal">(One-Time Key)</span>
                </label>
                <input
                  type="text"
                  value={gatewayPasscode}
                  onChange={(e) => setGatewayPasscode(e.target.value)}
                  placeholder="e.g. CAMPUS123"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 font-mono text-sm focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={gatewayLoading}
              className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-semibold text-sm transition shadow-md shadow-blue-600/20 flex items-center justify-center gap-2"
            >
              {gatewayLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Verifying College Access...</span>
                </>
              ) : (
                <>
                  <span>Unlock & Open College Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Don't know your College Code?</span>
            <a href="#college-directory" className="text-blue-600 font-semibold hover:underline">
              Browse Active Colleges Below ↓
            </a>
          </div>
        </div>

        {/* Subtle Institutional Registration Link */}
        <p className="text-xs text-slate-500 max-w-lg mx-auto">
          Are you a University Director or HOD?{" "}
          <button
            onClick={() => navigate("/college/register")}
            className="text-blue-600 font-semibold hover:underline"
          >
            Register your institution & generate student passcodes →
          </button>
        </p>
      </section>

      {/* ─────────────────────────────────────────────
          REAL DATABASE COLLEGE DIRECTORY SEARCH
      ───────────────────────────────────────────── */}
      <section id="college-directory" className="relative z-10 py-16 px-6 max-w-5xl mx-auto scroll-mt-24 border-t border-slate-200/80">
        <div className="text-center mb-8">
          <span className="text-blue-600 text-xs font-semibold tracking-wider uppercase">
            Active Directory
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mt-1 mb-2">
            Registered University & College Portals
          </h2>
          <p className="text-sm text-slate-600">
            Click on any college to view its verified student, alumni, and admin portal.
          </p>
        </div>

        {/* Live Search Bar with Concrete Examples */}
        <div className="relative max-w-2xl mx-auto mb-8">
          <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white border border-slate-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100 shadow-sm transition-all">
            <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="e.g. Indian Institute of Technology Delhi, DU, BITS Pilani, or College Code..."
              className="w-full bg-transparent border-none text-slate-900 placeholder-slate-400 text-sm sm:text-base outline-none"
            />
            {isSearching && (
              <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
            )}
          </div>
        </div>

        {/* Real Backend College Results */}
        {colleges.length > 0 ? (
          <div className="grid sm:grid-cols-2 gap-4">
            {colleges.map((col) => (
              <div
                key={col._id || col.code}
                onClick={() => navigate(`/college/${col.code}`)}
                className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all cursor-pointer flex items-center justify-between group"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-blue-700 text-sm flex-shrink-0">
                    {col.code || "COL"}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors truncate text-base">
                      {col.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                        {col.code}
                      </span>
                      {col.location && (
                        <span className="text-xs text-slate-500 truncate">
                          {col.location}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all flex-shrink-0" />
              </div>
            ))}
          </div>
        ) : (
          <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center max-w-xl mx-auto shadow-xs">
            <School className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h4 className="text-base font-semibold text-slate-800">
              {searchQuery ? "No matching college found" : "Directory is being updated"}
            </h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              If your college is not registered yet, an authorized official can onboard it right now.
            </p>
            <button
              onClick={() => navigate("/college/register")}
              className="mt-4 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
            >
              Register College as an Institution Representative
            </button>
          </div>
        )}
      </section>

      {/* ─────────────────────────────────────────────
          HOW IT WORKS (STEP-BY-STEP ACCESS WORKFLOW)
      ───────────────────────────────────────────── */}
      <section id="how-it-works" className="relative z-10 py-16 px-6 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-blue-600 text-xs font-semibold tracking-wider uppercase">
            Simple 4-Step Architecture
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 mt-1 mb-2">
            How Campus Connect Works
          </h2>
          <p className="text-sm text-slate-600">
            A verified, database-driven system connecting colleges, students, and working alumni.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6">
          {/* Step 1 */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs relative">
            <span className="font-serif text-3xl font-bold text-blue-600/30">01</span>
            <h4 className="font-bold text-slate-900 text-base mt-2 mb-1.5">College Registers</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Authorized admin sets up college details, image, and generates a secret <strong>College Access Passcode</strong> for its members.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs relative">
            <span className="font-serif text-3xl font-bold text-indigo-600/30">02</span>
            <h4 className="font-bold text-slate-900 text-base mt-2 mb-1.5">Passcode Given</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              The college shares the unique College Code and Passcode with enrolled students and alumni to unlock the college gateway.
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs relative">
            <span className="font-serif text-3xl font-bold text-emerald-600/30">03</span>
            <h4 className="font-bold text-slate-900 text-base mt-2 mb-1.5">Role Selection</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              College page opens with 3 dedicated portals: <strong>Student</strong>, <strong>Alumni</strong> (college or personal email), and <strong>Admin</strong>.
            </p>
          </div>

          {/* Step 4 */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs relative">
            <span className="font-serif text-3xl font-bold text-amber-600/30">04</span>
            <h4 className="font-bold text-slate-900 text-base mt-2 mb-1.5">Verified Profile</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Students and alumni get dedicated dashboards to share experiences, job referrals, and career advice—safely preserved in your database.
            </p>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────
          PRIVACY & SECURITY CORE PILLARS
      ───────────────────────────────────────────── */}
      <section id="privacy-security" className="relative z-10 py-16 px-6 bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-blue-600 text-xs font-semibold tracking-wider uppercase">
              Data Security & Privacy
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-slate-900 mt-1 mb-2">
              Built with Institutional Isolation
            </h2>
            <p className="text-slate-600 text-sm">
              Academic and personal information is strictly locked to your verified campus.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Pillar 1 */}
            <div className="p-7 rounded-2xl bg-slate-50 border border-slate-200/90 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-5">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-serif font-bold text-slate-900 mb-2">
                  Zero Cross-Tenant Leakage
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                  Every institution operates in its own isolated database container. Student records and private announcements cannot be scraped or accessed by outside colleges.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200 flex items-center gap-2 text-xs text-blue-700 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Isolated Institutional Database</span>
              </div>
            </div>

            {/* Pillar 2 */}
            <div className="p-7 rounded-2xl bg-slate-50 border border-slate-200/90 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center mb-5">
                  <Users className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-serif font-bold text-slate-900 mb-2">
                  Admin-Verified Members
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                  Enrollment numbers, departments, and passing years are reviewed by your college administrator to prevent anonymous spam or fake accounts.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200 flex items-center gap-2 text-xs text-indigo-700 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Verified Enrollment Details</span>
              </div>
            </div>

            {/* Pillar 3 */}
            <div className="p-7 rounded-2xl bg-slate-50 border border-slate-200/90 flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center mb-5">
                  <Lock className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-serif font-bold text-slate-900 mb-2">
                  No Public Crawling or Ads
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                  Alumni and student profiles are protected behind institutional authentication tokens. Search engine scrapers cannot harvest student emails.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200 flex items-center gap-2 text-xs text-slate-700 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Token-Based Authentication</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────
          INSTITUTION ONBOARDING BANNER (LIGHT CARD)
      ───────────────────────────────────────────── */}
      <section id="institution-onboarding" className="relative z-10 py-16 px-6 max-w-5xl mx-auto">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-xl flex flex-col sm:flex-row items-center justify-between gap-8 text-center sm:text-left">
          <div className="max-w-xl">
            <span className="text-blue-100 text-xs font-semibold tracking-wider uppercase block mb-1">
              For University & College Authorities
            </span>
            <h3 className="text-2xl sm:text-3xl font-serif font-bold mb-2">
              Ready to Onboard Your College?
            </h3>
            <p className="text-sm text-blue-100 leading-relaxed">
              Create your college workspace, upload your campus banner, and set an access passcode for your students and alumni.
            </p>
          </div>

          <div className="flex-shrink-0">
            <button
              onClick={() => navigate("/college/register")}
              className="px-6 py-3.5 rounded-xl bg-white hover:bg-slate-100 text-blue-700 font-bold text-sm transition-all shadow-md flex items-center gap-2"
            >
              <Building2 className="w-4 h-4 text-blue-700" />
              <span>Register Your College</span>
            </button>
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────
          PROFESSIONAL FOOTER
      ───────────────────────────────────────────── */}
      <footer className="relative z-10 border-t border-slate-200 bg-white py-12 px-6 text-sm text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
              <GraduationCap className="w-4 h-4" />
            </div>
            <div>
              <span className="font-serif font-bold text-slate-900 text-base">Campus Connect</span>
              <p className="text-xs text-slate-500">
                Verified Academic & Alumni Network Platform
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600">
            <a href="#how-it-works" className="hover:text-blue-600 transition-colors">
              Access Architecture
            </a>
            <a href="#privacy-security" className="hover:text-blue-600 transition-colors">
              Privacy Policy
            </a>
            <button
              onClick={() => navigate("/login?role=college_admin")}
              className="hover:text-blue-600 transition-colors flex items-center gap-1"
            >
              <Lock className="w-3 h-3 text-blue-600" />
              <span>College Admin Access</span>
            </button>
            <button
              onClick={() => navigate("/college/register")}
              className="hover:text-blue-600 transition-colors"
            >
              Register College
            </button>
          </div>

          <div className="text-xs text-slate-400">
            © {new Date().getFullYear()} Campus Connect. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
