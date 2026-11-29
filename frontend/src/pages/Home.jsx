import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  GraduationCap,
  Briefcase,
  Building2,
  Lock,
  Search,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  CheckCircle2,
  Users,
  School,
  Menu,
  X,
  Sparkles,
  Award,
  MapPin,
  ExternalLink,
  Mail,
  Phone,
  MessageSquare,
  Send,
  Laptop,
  TrendingUp,
  Share2,
  Check,
  Play,
  Calendar,
  Bell,
  Star,
  Globe,
} from "lucide-react";
import { collegeAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

// Smooth count-up counter component with cubic ease-out
function AnimatedCounter({ end, duration = 1600, suffix = "" }) {
  const [count, setCount] = useState(0);
  const elementRef = useRef(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    let animationFrame;
    const startAnimation = () => {
      if (hasAnimated.current) return;
      hasAnimated.current = true;
      let startTime = null;

      const animate = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const progress = Math.min((timestamp - startTime) / duration, 1);
        // Ease out cubic: 1 - (1 - t)^3
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(end * easeOut);
        setCount(current);

        if (progress < 1) {
          animationFrame = requestAnimationFrame(animate);
        } else {
          setCount(end);
        }
      };

      animationFrame = requestAnimationFrame(animate);
    };

    // Immediate start fallback (ensures hero numbers animate immediately on page load)
    const timer = setTimeout(startAnimation, 80);

    if (typeof IntersectionObserver !== "undefined") {
      const observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            clearTimeout(timer);
            startAnimation();
            observer.disconnect();
          }
        },
        { threshold: 0.1 }
      );
      if (elementRef.current) observer.observe(elementRef.current);
      return () => {
        clearTimeout(timer);
        observer.disconnect();
        cancelAnimationFrame(animationFrame);
      };
    }

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(animationFrame);
    };
  }, [end, duration]);

  return (
    <span ref={elementRef} className="tabular-nums">
      {count}
      {suffix}
    </span>
  );
}

export default function Home() {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  // Directory and search states
  const [colleges, setColleges] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Slider reference for the Connected Colleges carousel (Image 6)
  const collegeSliderRef = useRef(null);

  // Contact form state (Image 4)
  const [contactForm, setContactForm] = useState({
    name: "",
    phone: "",
    email: "",
    subject: "",
    message: "",
  });
  const [contactSubmitted, setContactSubmitted] = useState(false);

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

  // Search handler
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

  // Slider buttons (Image 6)
  const slideLeft = () => {
    if (collegeSliderRef.current) {
      if (collegeSliderRef.current.scrollLeft <= 20) {
        collegeSliderRef.current.scrollLeft = collegeSliderRef.current.scrollWidth / 2;
      }
      collegeSliderRef.current.scrollBy({ left: -320, behavior: "smooth" });
    }
  };

  const slideRight = () => {
    if (collegeSliderRef.current) {
      if (collegeSliderRef.current.scrollLeft >= collegeSliderRef.current.scrollWidth / 2) {
        collegeSliderRef.current.scrollLeft = 0;
      }
      collegeSliderRef.current.scrollBy({ left: 320, behavior: "smooth" });
    }
  };

  // Continuous buttery-smooth gliding movement for connected colleges with pause on hover
  useEffect(() => {
    const slider = collegeSliderRef.current;
    if (!slider) return;

    let isPaused = false;
    const onEnter = () => { isPaused = true; };
    const onLeave = () => { isPaused = false; };

    slider.addEventListener("mouseenter", onEnter);
    slider.addEventListener("mouseleave", onLeave);

    const scrollInterval = setInterval(() => {
      if (!isPaused && slider) {
        slider.scrollLeft += 1;
        // Seamless loop without jump when reaching duplicate midpoint
        if (slider.scrollLeft >= slider.scrollWidth / 2) {
          slider.scrollLeft = 0;
        }
      }
    }, 22);

    return () => {
      clearInterval(scrollInterval);
      if (slider) {
        slider.removeEventListener("mouseenter", onEnter);
        slider.removeEventListener("mouseleave", onLeave);
      }
    };
  }, []);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) return;
    setContactSubmitted(true);
    setTimeout(() => {
      setContactForm({ name: "", phone: "", email: "", subject: "", message: "" });
      setContactSubmitted(false);
    }, 4500);
  };

  // Showcase partner campuses matching Image 6
  const featuredColleges = [
    {
      id: "iitd",
      name: "IIT Delhi",
      location: "New Delhi",
      code: "IITD",
      logoColor: "from-rose-600 to-red-700",
      accent: "#b91c1c",
      customIcon: (
        <div className="w-11 h-11 rounded-full border-2 border-red-600 flex items-center justify-center p-1 bg-red-50 text-red-600 font-serif font-black text-xs shadow-xs">
          IITD
        </div>
      ),
    },
    {
      id: "dgi",
      name: "Dronacharya Group of Institutions",
      location: "Greater Noida",
      code: "DGI",
      logoColor: "from-red-700 to-rose-800",
      accent: "#be123c",
      customIcon: (
        <div className="w-11 h-11 rounded-xl bg-red-700 text-white flex flex-col items-center justify-center p-0.5 shadow-xs font-bold text-[10px]">
          <span className="leading-tight">DGI</span>
          <span className="text-[8px] font-normal opacity-80">NOIDA</span>
        </div>
      ),
    },
    {
      id: "imsg",
      name: "IMS Ghaziabad",
      location: "Ghaziabad",
      code: "IMSG",
      logoColor: "from-blue-700 to-indigo-800",
      accent: "#1d4ed8",
      customIcon: (
        <div className="w-11 h-11 rounded-full border-2 border-blue-700 flex items-center justify-center p-1 bg-blue-50 text-blue-700 font-bold text-[10px] shadow-xs">
          IMS
        </div>
      ),
    },
    {
      id: "snu",
      name: "Shiv Nadar University",
      location: "Greater Noida",
      code: "SNU",
      logoColor: "from-sky-700 to-blue-800",
      accent: "#0369a1",
      customIcon: (
        <div className="w-11 h-11 rounded-lg border border-sky-600 flex flex-col items-center justify-center p-0.5 bg-sky-50 text-sky-800 font-extrabold text-[9px] shadow-xs">
          <span>SHIV</span>
          <span className="text-[7px] font-normal">NADAR</span>
        </div>
      ),
    },
    {
      id: "iist",
      name: "Indian Institute of Science & Technology",
      location: "New Delhi",
      code: "IIST",
      logoColor: "from-indigo-600 to-violet-700",
      accent: "#4f46e5",
      isLivePortal: true,
      customIcon: (
        <div className="w-11 h-11 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
          IIST
        </div>
      ),
    },
    {
      id: "ggsipu",
      name: "Guru Gobind Singh IP University",
      location: "Dwarka, New Delhi",
      code: "GGSIPU",
      logoColor: "from-amber-600 to-orange-700",
      accent: "#d97706",
      customIcon: (
        <div className="w-11 h-11 rounded-full border-2 border-amber-600 flex items-center justify-center p-1 bg-amber-50 text-amber-700 font-bold text-[9px] shadow-xs">
          IPU
        </div>
      ),
    },
    {
      id: "jims",
      name: "JIMS Rohini",
      location: "Rohini, New Delhi",
      code: "JIMS",
      logoColor: "from-blue-600 to-indigo-700",
      accent: "#2563eb",
      customIcon: (
        <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex flex-col items-center justify-center p-1 font-bold text-[11px] shadow-xs">
          <span>JIMS</span>
          <span className="text-[7px] font-normal opacity-85">DELHI</span>
        </div>
      ),
    },
    {
      id: "mait",
      name: "Maharaja Agrasen Institute of Technology",
      location: "Rohini, New Delhi",
      code: "MAIT",
      logoColor: "from-amber-600 to-red-600",
      accent: "#d97706",
      customIcon: (
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500 to-red-600 text-white flex flex-col items-center justify-center p-0.5 font-bold text-[10px] shadow-xs">
          <span>MAIT</span>
          <span className="text-[7px] font-normal opacity-90">DELHI</span>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-blue-600 selection:text-white relative overflow-x-hidden">
      
      {/* ─────────────────────────────────────────────
          1. HEADER & NAVIGATION BAR (MATCHING IMAGE 5)
      ───────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 bg-[#060b14]/90 border-b border-slate-800/80 backdrop-blur-xl transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between">
          
          {/* Brand Logo & Name */}
          <div
            onClick={() => navigate("/")}
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            {/* White Academic Graduation Cap */}
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 border border-white/20 text-white shadow-lg transition-transform duration-200 group-hover:scale-105">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>

            <div>
              <span className="text-xl sm:text-2xl font-black tracking-tight text-white group-hover:text-blue-400 transition-colors">
                Campus Connect
              </span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-2 text-sm font-medium text-slate-300">
            <a
              href="#home"
              className="px-4 py-1.5 rounded-full bg-blue-600 text-white font-semibold shadow-md shadow-blue-600/30 transition"
            >
              Home
            </a>
            <a
              href="#about"
              className="px-3.5 py-1.5 rounded-full hover:text-white hover:bg-white/5 transition"
            >
              About
            </a>
            <a
              href="#connected-colleges"
              className="px-3.5 py-1.5 rounded-full hover:text-white hover:bg-white/5 transition"
            >
              Connected Colleges
            </a>
            <a
              href="#for-colleges"
              className="px-3.5 py-1.5 rounded-full hover:text-white hover:bg-white/5 transition"
            >
              For Colleges
            </a>
            <a
              href="#alumni-engagement"
              className="px-3.5 py-1.5 rounded-full hover:text-white hover:bg-white/5 transition"
            >
              For Alumni
            </a>
            <a
              href="#contact"
              className="px-3.5 py-1.5 rounded-full hover:text-white hover:bg-white/5 transition"
            >
              Contact
            </a>
          </nav>

          {/* Right Action: Clean Dark Pill Sign In Button (Matching Image 5) */}
          <div className="hidden sm:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => {
                    if (user?.role === "college_admin") {
                      navigate(`/college/${user.collegeCode}/admin`);
                    } else if (user?.role === "alumni") {
                      navigate("/alumni/dashboard");
                    } else {
                      navigate("/student/dashboard");
                    }
                  }}
                  className="px-5 py-2 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md transition"
                >
                  Dashboard ({user?.name ? user.name.split(" ")[0] : "Account"}) →
                </button>
                <button
                  onClick={logout}
                  className="px-3 py-1.5 text-xs text-slate-400 hover:text-white transition"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={() => navigate("/login")}
                className="flex items-center gap-2 px-5 py-2 rounded-full bg-slate-900 hover:bg-slate-800 text-white border border-white/25 text-xs font-semibold shadow-md transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 text-blue-400" />
                <span>Sign In</span>
                <span className="text-xs">→</span>
              </button>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-800 bg-[#060b14] px-6 py-5 space-y-4 shadow-2xl animate-in fade-in">
            <nav className="flex flex-col space-y-3 text-sm font-medium text-slate-300 pb-4 border-b border-slate-800">
              <a href="#home" onClick={() => setMobileMenuOpen(false)} className="hover:text-blue-400">
                Home
              </a>
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="hover:text-blue-400">
                About Campus Connect
              </a>
              <a href="#connected-colleges" onClick={() => setMobileMenuOpen(false)} className="hover:text-blue-400">
                Connected Colleges
              </a>
              <a href="#for-colleges" onClick={() => setMobileMenuOpen(false)} className="hover:text-blue-400">
                For Colleges
              </a>
              <a href="#alumni-engagement" onClick={() => setMobileMenuOpen(false)} className="hover:text-blue-400">
                For Alumni
              </a>
              <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="hover:text-blue-400">
                Contact Us
              </a>
            </nav>

            <div className="flex flex-col gap-2.5 pt-1">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/login");
                }}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg"
              >
                <span>Sign In to Your Campus</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/college/register");
                }}
                className="w-full py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold"
              >
                Register New College
              </button>
            </div>
          </div>
        )}
      </header>

      {/* ─────────────────────────────────────────────
          2. HERO SECTION (FULL PANORAMIC IMAGE BACKGROUND)
          - Full-bleed background of Campus Connect architecture (No box!)
          - Content on left with dark gradient backdrop for 100% readability
          - Large, punchy animated count-up numbers visible above the fold
          - 4 floating glass cards across the bottom
      ───────────────────────────────────────────── */}
      <section
        id="home"
        className="relative min-h-[calc(100vh-4rem)] sm:min-h-[calc(100vh-4.5rem)] pt-4 sm:pt-5 pb-5 sm:pb-6 overflow-hidden bg-[#060b14] flex flex-col justify-between"
      >
        {/* Full Background Image (User's Exact Uploaded Campus Connect Image!) */}
        <div className="absolute inset-0 z-0">
          <img
            src="/banner-campus.jpg"
            alt="Campus Connect Modern Institution Campus"
            className="w-full h-full object-cover object-right lg:object-center select-none"
          />
          {/* Subtle multi-layer gradient overlays: keeps left side readable while building shines on right */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#060b14] via-[#060b14]/85 to-transparent md:w-3/4 lg:w-3/5" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060b14] via-transparent to-[#060b14]/60" />
          <div className="absolute inset-0 bg-[#060b14]/25" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
          
          <div className="max-w-2xl lg:max-w-3xl space-y-3 sm:space-y-3.5 text-left">
            
            {/* Badge: ⚡ India's Leading Campus Network */}
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-blue-950/80 border border-blue-500/40 text-blue-300 text-xs font-semibold shadow-xl backdrop-blur-md">
              <span className="text-amber-400">⚡</span>
              <span>India's Leading Campus Network</span>
            </div>

            {/* Main Heading (Together. Stronger. with full 'g' descender clearance) */}
            <div className="space-y-0.5">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight drop-shadow-md">
                Campus Connect
              </h1>
              <div className="pt-0.5 pb-2">
                <span className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-300 inline-block leading-normal drop-shadow-sm">
                  Together. Stronger.
                </span>
              </div>
            </div>

            {/* Subheading */}
            <p className="text-xs sm:text-sm text-slate-200 max-w-xl leading-relaxed drop-shadow-sm">
              A unified platform to connect colleges, students, and alumni — all in one place. Instant student rosters, verified alumni mentorship, and placement integrations.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-0.5">
              <button
                onClick={() => navigate("/college/register")}
                className="flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs sm:text-sm shadow-xl shadow-blue-600/40 transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <span>Create Your Campus Hub</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="#about"
                className="flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-slate-900/90 hover:bg-slate-800 text-slate-100 border border-slate-700/90 font-semibold text-xs sm:text-sm backdrop-blur-md transition-all hover:border-slate-500"
              >
                <span>Learn More</span>
                <Play className="w-3 h-3 text-blue-400 fill-blue-400" />
              </a>
            </div>

            {/* 3 Animated Number Counters: Visible Directly Above the Fold */}
            <div className="pt-3 sm:pt-4 border-t border-slate-700/60 grid grid-cols-3 gap-3 sm:gap-6 max-w-2xl">
              
              <div className="flex items-center gap-2.5 sm:gap-3 group">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-blue-950/90 border border-blue-500/40 flex items-center justify-center text-blue-400 flex-shrink-0 group-hover:scale-110 transition-transform shadow-lg shadow-blue-950/60">
                  <Building2 className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl lg:text-3xl font-black text-white tracking-tight leading-none drop-shadow-md">
                    <AnimatedCounter end={500} suffix="+" />
                  </div>
                  <div className="text-[10px] sm:text-xs text-slate-300 font-semibold mt-1">
                    Connected Colleges
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3 group">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-indigo-950/90 border border-indigo-500/40 flex items-center justify-center text-indigo-400 flex-shrink-0 group-hover:scale-110 transition-transform shadow-lg shadow-indigo-950/60">
                  <Users className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl lg:text-3xl font-black text-white tracking-tight leading-none drop-shadow-md">
                    <AnimatedCounter end={100} suffix="K+" />
                  </div>
                  <div className="text-[10px] sm:text-xs text-slate-300 font-semibold mt-1">
                    Active Students
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3 group">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-violet-950/90 border border-violet-500/40 flex items-center justify-center text-violet-400 flex-shrink-0 group-hover:scale-110 transition-transform shadow-lg shadow-violet-950/60">
                  <Briefcase className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl lg:text-3xl font-black text-white tracking-tight leading-none drop-shadow-md">
                    <AnimatedCounter end={10} suffix="K+" />
                  </div>
                  <div className="text-[10px] sm:text-xs text-slate-300 font-semibold mt-1">
                    Alumni & Mentors
                  </div>
                </div>
              </div>

            </div>

          </div>

          {/* 4 Floating Glass Cards in a Row at the Bottom of Hero (Exact replica of Image 5) */}
          <div className="mt-4 sm:mt-5 pt-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            
            {/* Card 1: For Colleges */}
            <div
              onClick={() => navigate("/college/register")}
              className="p-5 rounded-2xl bg-[#0d1627]/90 hover:bg-[#132038] border border-blue-500/20 hover:border-blue-400/50 shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer flex items-center justify-between text-left group"
            >
              <div className="flex items-center gap-3.5 min-w-0 pr-2">
                <div className="w-11 h-11 rounded-xl bg-blue-900/60 text-blue-400 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <Building2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-white text-sm group-hover:text-blue-300 transition-colors">
                    For Colleges
                  </h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">
                    Build your campus portal, manage community & placements.
                  </p>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-blue-600/80 text-white flex items-center justify-center flex-shrink-0 group-hover:translate-x-1 group-hover:bg-blue-500 transition-all shadow-xs">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Card 2: For Alumni (User: "for employee ki jagah ho for alumini") */}
            <div
              onClick={() => navigate("/login?role=alumni")}
              className="p-5 rounded-2xl bg-[#0d1627]/90 hover:bg-[#132038] border border-blue-500/20 hover:border-blue-400/50 shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer flex items-center justify-between text-left group"
            >
              <div className="flex items-center gap-3.5 min-w-0 pr-2">
                <div className="w-11 h-11 rounded-xl bg-indigo-900/60 text-indigo-400 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-white text-sm group-hover:text-indigo-300 transition-colors">
                    For Alumni
                  </h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">
                    Connect with alma mater, mentor students & share opportunities.
                  </p>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-indigo-600/80 text-white flex items-center justify-center flex-shrink-0 group-hover:translate-x-1 group-hover:bg-indigo-500 transition-all shadow-xs">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Card 3: For Students */}
            <div
              onClick={() => navigate("/login?role=student")}
              className="p-5 rounded-2xl bg-[#0d1627]/90 hover:bg-[#132038] border border-blue-500/20 hover:border-blue-400/50 shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer flex items-center justify-between text-left group"
            >
              <div className="flex items-center gap-3.5 min-w-0 pr-2">
                <div className="w-11 h-11 rounded-xl bg-violet-900/60 text-violet-400 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <Users className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-white text-sm group-hover:text-violet-300 transition-colors">
                    For Students
                  </h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">
                    Explore opportunities, alumni mentorship, events and more.
                  </p>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-violet-600/80 text-white flex items-center justify-center flex-shrink-0 group-hover:translate-x-1 group-hover:bg-violet-500 transition-all shadow-xs">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

            {/* Card 4: Campus Community */}
            <div
              onClick={() => navigate("/login")}
              className="p-5 rounded-2xl bg-[#0d1627]/90 hover:bg-[#132038] border border-blue-500/20 hover:border-blue-400/50 shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-pointer flex items-center justify-between text-left group"
            >
              <div className="flex items-center gap-3.5 min-w-0 pr-2">
                <div className="w-11 h-11 rounded-xl bg-emerald-900/60 text-emerald-400 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <Share2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-white text-sm group-hover:text-emerald-300 transition-colors">
                    Campus Community
                  </h4>
                  <p className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">
                    Network, learn and grow together across verified campuses.
                  </p>
                </div>
              </div>
              <div className="w-8 h-8 rounded-full bg-emerald-600/80 text-white flex items-center justify-center flex-shrink-0 group-hover:translate-x-1 group-hover:bg-emerald-500 transition-all shadow-xs">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────
          3. OUR CONNECTED COLLEGES SECTION (100% REPLICA OF IMAGE 6)
          - Header: OUR CONNECTED COLLEGES
          - Title: Leading Institutions on Campus Connect
          - Seamless Infinite Marquee Glide with Gradient Fades
          - Navigation arrows on left and right (< and >) with zero card clipping
      ───────────────────────────────────────────── */}
      <section
        id="connected-colleges"
        className="py-14 sm:py-18 bg-gradient-to-b from-[#060b14] via-slate-950 to-[#060b14] relative overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Section Header (Matching Image 6) */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 text-xs font-bold font-mono tracking-wider text-blue-400 uppercase">
              <span className="w-8 h-px bg-blue-500/40" />
              <span>OUR CONNECTED COLLEGES</span>
              <span className="w-8 h-px bg-blue-500/40" />
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white mt-2 mb-2 tracking-tight">
              Leading Institutions on Campus Connect
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
              Collaborating with prestigious universities and growing digital campuses across India.
            </p>
          </div>

          {/* College Slider Container with Left & Right Arrow Buttons & Gradient Fade Overlays */}
          <div className="relative group/slider">
            
            {/* Left Fade Overlay + Button (<) */}
            <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-20 sm:w-28 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent z-20 flex items-center pl-1 sm:pl-2">
              <button
                onClick={slideLeft}
                className="pointer-events-auto w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center flex-shrink-0 shadow-xl shadow-blue-600/40 border border-blue-400/30 transition-all hover:scale-110 active:scale-95 cursor-pointer"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            </div>

            {/* Horizontal Scroll Track - Infinite Duplicated List */}
            <div
              ref={collegeSliderRef}
              className="flex gap-4 sm:gap-5 overflow-x-auto no-scrollbar scroll-smooth py-4 px-12 sm:px-16"
            >
              {[...featuredColleges, ...featuredColleges].map((col, idx) => (
                <div
                  key={`${col.id}-${idx}`}
                  onClick={() => navigate(`/college/${col.code}`)}
                  className="w-72 sm:w-80 min-w-[280px] sm:min-w-[310px] p-4 rounded-2xl bg-white hover:bg-slate-50 text-slate-800 shadow-md hover:shadow-2xl border border-slate-200 transition-all duration-300 hover:-translate-y-1 cursor-pointer flex items-center gap-3.5 flex-shrink-0 group/card select-none"
                >
                  {/* College Emblem / Logo */}
                  {col.logoImg ? (
                    <img
                      src={col.logoImg}
                      alt={col.name}
                      className="w-12 h-12 rounded-xl object-contain bg-slate-100 p-1 flex-shrink-0 border border-slate-200 group-hover/card:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="flex-shrink-0 group-hover/card:scale-105 transition-transform">
                      {col.customIcon}
                    </div>
                  )}

                  {/* College Info */}
                  <div className="min-w-0 flex-1">
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm line-clamp-2 leading-snug group-hover/card:text-blue-600 transition-colors">
                      {col.name}
                    </h4>
                    <span className="text-[11px] text-slate-500 line-clamp-1 block mt-0.5 font-medium">
                      {col.location}
                    </span>
                    {col.isLivePortal && (
                      <span className="inline-block px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[9px] font-bold mt-1 font-mono">
                        ● LIVE PORTAL
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Right Fade Overlay + Button (>) */}
            <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-20 sm:w-28 bg-gradient-to-l from-slate-950 via-slate-950/80 to-transparent z-20 flex items-center justify-end pr-1 sm:pr-2">
              <button
                onClick={slideRight}
                className="pointer-events-auto w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center flex-shrink-0 shadow-xl shadow-blue-600/40 border border-blue-400/30 transition-all hover:scale-110 active:scale-95 cursor-pointer"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

          </div>

          {/* Quick Search Bar directly under scroller */}
          <div className="mt-8 max-w-lg mx-auto">
            <div className="flex items-center gap-3 px-4 py-2.5 rounded-full bg-slate-900/90 border border-slate-800 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all shadow-inner">
              <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search college code or name (e.g. IIST, IITD)..."
                className="w-full bg-transparent border-none text-white placeholder-slate-500 text-xs sm:text-sm outline-none"
              />
              {isSearching && (
                <div className="w-3.5 h-3.5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              )}
            </div>
          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────
          4. ALUMNI ENGAGEMENT & MENTORSHIP (MATCHING IMAGE 1)
          - Header: Revolutionizing Alumni Engagement For Institutions
          - Badge: Trusted by 500+ Institutions
          - Tagline: Connect. Engage. Empower.
          - Floating 3D mockups of alumni activities
      ───────────────────────────────────────────── */}
      <section
        id="alumni-engagement"
        className="py-20 lg:py-28 bg-[#070e1c] border-t border-slate-800/80 relative overflow-hidden"
      >
        <div className="absolute top-1/2 left-0 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content (Matching Image 1) */}
            <div className="lg:col-span-7 space-y-6 text-left">
              
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900/90 border border-emerald-500/35 text-emerald-300 text-xs font-semibold shadow-md">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Trusted by 500+ Leading Institutions</span>
              </div>

              <h2 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.1]">
                Revolutionizing <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-sky-400">
                  Alumni Engagement
                </span> <br />
                For Institutions
              </h2>

              <div className="inline-block px-4 py-1.5 rounded-full bg-blue-950/80 border border-blue-500/40 text-blue-300 text-xs font-bold uppercase tracking-wider">
                Campus Connect — Connect. Engage. Empower.
              </div>

              <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Unite your alumni under one powerful institutional platform. Campus Connect helps colleges foster lifelong connections, promote collaboration, and build a strong verified alumni network for career mentorship.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => navigate("/login?role=alumni")}
                  className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs uppercase tracking-wider shadow-xl shadow-teal-600/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                >
                  <Briefcase className="w-4 h-4" />
                  <span>Join Alumni Portal →</span>
                </button>

                <a
                  href="#contact"
                  className="flex items-center gap-2 px-6 py-3.5 rounded-full bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-semibold text-xs tracking-wider transition-all"
                >
                  <Play className="w-3.5 h-3.5 text-blue-400 fill-blue-400" />
                  <span>Request Institutional Demo</span>
                </a>
              </div>

              {/* 3 Stats from Image 1 with Animated Count Up */}
              <div className="pt-6 border-t border-slate-800/80 grid grid-cols-3 gap-4">
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-white">
                    <AnimatedCounter end={10} suffix="K+" />
                  </div>
                  <div className="text-xs text-slate-400">Active Alumni</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-white">
                    <AnimatedCounter end={500} suffix="+" />
                  </div>
                  <div className="text-xs text-slate-400">Partner Campuses</div>
                </div>
                <div>
                  <div className="text-2xl sm:text-3xl font-black text-white">
                    <AnimatedCounter end={95} suffix="%" />
                  </div>
                  <div className="text-xs text-slate-400">Satisfaction Rate</div>
                </div>
              </div>

            </div>

            {/* Right Visual: 3D Floating Mockup Cards (Matching Image 1) */}
            <div className="lg:col-span-5 relative space-y-4">
              
              {/* Tagline in Poppins requested by user: Your Campus • Your Alumni • Your Future Network */}
              <div className="flex items-center justify-center px-4 py-2.5 rounded-xl bg-slate-900/90 border border-blue-500/30 shadow-lg backdrop-blur-md">
                <span className="text-xs sm:text-sm font-semibold tracking-wide text-blue-300 font-sans text-center">
                  Your Campus • Your Alumni • Your Future Network
                </span>
              </div>

              {/* Floating Event Calendar Card */}
              <div className="p-5 rounded-2xl bg-white text-slate-800 shadow-2xl border border-slate-200 transform hover:scale-105 transition-all duration-300">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100">
                  <div>
                    <h5 className="font-bold text-sm text-slate-900">Alumni Event Calendar</h5>
                    <span className="text-[11px] text-slate-500">Upcoming Networking Meets</span>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800">
                    Active
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-blue-50/80 border border-blue-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    <div>
                      <div className="text-xs font-bold text-slate-900">Annual Alumni Meet 2026</div>
                      <div className="text-[10px] text-slate-500">Keynote by Senior Alumni Mentors</div>
                    </div>
                  </div>
                  <button className="px-3 py-1 rounded-lg bg-blue-600 text-white font-bold text-[10px]">
                    Register
                  </button>
                </div>
              </div>

              {/* Floating Dark Dashboard Mockup (Matching right dark phone in Image 1) */}
              <div className="p-5 rounded-2xl bg-slate-900/95 text-white shadow-2xl border border-slate-700/80 backdrop-blur-xl">
                <div className="text-xs font-mono font-bold text-blue-400 mb-3 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>ALUMNI HUB FEATURES</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                  <div className="p-2.5 rounded-xl bg-slate-800/80 flex items-center gap-2">
                    <Users className="w-3.5 h-3.5 text-blue-400" />
                    <span>Members Directory</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-800/80 flex items-center gap-2">
                    <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Jobs & Referrals</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-800/80 flex items-center gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-violet-400" />
                    <span>1-on-1 Mentorship</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-800/80 flex items-center gap-2">
                    <Bell className="w-3.5 h-3.5 text-amber-400" />
                    <span>Campus Notices</span>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────
          5. ABOUT CAMPUS CONNECT SECTION
      ───────────────────────────────────────────── */}
      <section id="about" className="py-20 lg:py-24 bg-slate-950 border-t border-slate-800/80 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-blue-950 text-blue-400 border border-blue-800/60">
              Our Vision
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mt-3 mb-3 tracking-tight">
              About Campus Connect
            </h2>
            <p className="text-sm text-slate-400">
              Building a Stronger, Verified Campus Ecosystem
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Photo: Students Collaborating with Laptop */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden border border-white/10 shadow-2xl relative group">
                <img
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80"
                  alt="Students Collaborating on Campus"
                  className="w-full h-80 sm:h-[400px] object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                <div className="absolute bottom-5 left-5 right-5 p-4 rounded-2xl bg-slate-900/85 backdrop-blur-md border border-white/10 text-white">
                  <div className="flex items-center gap-2 text-xs font-semibold text-blue-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Institutional Data Isolation • Zero Cross-Tenant Leakage</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Details: Mission & Offerings */}
            <div className="lg:col-span-6 space-y-6 text-left">
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2">
                  Our Mission
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Campus Connect is designed to bridge the gap between colleges, students, and alumni. We aim to create a seamless ecosystem where academic opportunities meet corporate excellence, eliminating friction in placement drives and lifelong alumni connections.
                </p>
              </div>

              <div className="space-y-3 pt-1">
                <h4 className="text-sm font-bold uppercase tracking-wider text-blue-400">
                  What We Offer
                </h4>
                
                <ul className="space-y-2.5">
                  <li className="flex items-start gap-3 text-sm text-slate-200">
                    <div className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center flex-shrink-0 mt-0.5 border border-blue-500/30">
                      <Check className="w-3 h-3" />
                    </div>
                    <span>Create your verified campus portal and manage student communities effortlessly.</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-slate-200">
                    <div className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center flex-shrink-0 mt-0.5 border border-blue-500/30">
                      <Check className="w-3 h-3" />
                    </div>
                    <span>Connect directly with alumni mentors for resume reviews and senior referrals.</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-slate-200">
                    <div className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center flex-shrink-0 mt-0.5 border border-blue-500/30">
                      <Check className="w-3 h-3" />
                    </div>
                    <span>Pre-authenticated student spreadsheets with automated temporary password security.</span>
                  </li>
                  <li className="flex items-start gap-3 text-sm text-slate-200">
                    <div className="w-5 h-5 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center flex-shrink-0 mt-0.5 border border-blue-500/30">
                      <Check className="w-3 h-3" />
                    </div>
                    <span>Organize official campus meets, hackathons, and company recruitment drives.</span>
                  </li>
                </ul>
              </div>

              <div className="pt-2">
                <a
                  href="#for-colleges"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 transition-all"
                >
                  <span>Learn More</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────
          6. REGISTER YOUR COLLEGE SECTION (MATCHING IMAGE 2)
          - Blue Polygon Background Style
          - Clean CTA on Right with "Register College Now →"
      ───────────────────────────────────────────── */}
      <section
        id="for-colleges"
        className="py-20 lg:py-24 bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 text-white relative overflow-hidden"
      >
        {/* Geometric Background Highlights */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:32px_32px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            
            {/* Left Content (Matching Image 2) */}
            <div className="lg:col-span-7 space-y-4 text-left">
              <span className="px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest bg-white/15 border border-white/25 text-white">
                INSTITUTION ONBOARDING
              </span>

              <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                Register Your College
              </h2>

              <p className="text-base sm:text-lg text-blue-100 max-w-xl leading-relaxed">
                Discover your academic future with our streamlined application and digital campus portal. Easily set up your institution, track student rosters, and connect with working alumni.
              </p>

              <div className="space-y-2.5 pt-2">
                <div className="flex items-center gap-3 text-sm text-white">
                  <CheckCircle2 className="w-5 h-5 text-blue-200 flex-shrink-0" />
                  <span>Manage your student & alumni roster effortlessly</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-white">
                  <CheckCircle2 className="w-5 h-5 text-blue-200 flex-shrink-0" />
                  <span>Post job opportunities, placement drives & circulars</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-white">
                  <CheckCircle2 className="w-5 h-5 text-blue-200 flex-shrink-0" />
                  <span>Pre-authenticated student roster with random temporary passwords</span>
                </div>
              </div>
            </div>

            {/* Right Card: High-Impact Action Card (No lengthy form, direct link button!) */}
            <div className="lg:col-span-5">
              <div className="p-8 rounded-3xl bg-white text-slate-900 shadow-2xl space-y-5 text-center">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto shadow-sm">
                  <School className="w-7 h-7" />
                </div>

                <div>
                  <h4 className="font-extrabold text-slate-900 text-2xl">
                    College Registration
                  </h4>
                  <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                    Set up your isolated institution gateway on Campus Connect in under 3 minutes.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs text-slate-600 space-y-1">
                  <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    <span>For Authorized College Representatives</span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    College Deans, Directors, Placement Officers, or Registrar accounts.
                  </p>
                </div>

                <button
                  onClick={() => navigate("/college/register")}
                  className="w-full py-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>Register College Now</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <p className="text-[11px] text-slate-400">
                  Already registered?{" "}
                  <button
                    onClick={() => navigate("/login?role=college_admin")}
                    className="text-blue-600 font-semibold hover:underline"
                  >
                    Sign In to Admin Console
                  </button>
                </p>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────
          7. CONTACT US SECTION (100% REPLICA OF IMAGE 4)
          - Left: Blue Contact Info card with Faridabad, Haryana Address
          - Right: Clean White Form with Name, Phone, Email, Subject, Message
      ───────────────────────────────────────────── */}
      <section id="contact" className="py-20 lg:py-24 bg-slate-950 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-2 tracking-tight">
              Contact Us
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              We're always here to help you with any questions, concerns, or onboarding setup you may have.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-stretch max-w-5xl mx-auto">
            
            {/* Left Column: Blue Contact Info Card (Matching Image 4 with Faridabad, Haryana) */}
            <div className="lg:col-span-5 p-8 rounded-3xl bg-blue-600 text-white flex flex-col justify-between shadow-2xl text-left space-y-6">
              <div>
                <h3 className="font-bold text-2xl mb-2 text-white">
                  Contact information
                </h3>
                <p className="text-xs text-blue-100 mb-8 leading-relaxed">
                  We're happy to answer any question you might have regarding campus setup, student rosters, or alumni verification.
                </p>

                <div className="space-y-5 text-sm">
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-blue-200 flex-shrink-0" />
                    <span className="font-medium text-white">support@campusconnect.edu.in</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-blue-200 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="text-white font-semibold block text-sm">Campus Connect Institutional Hub</span>
                      <span className="text-blue-100 text-xs leading-relaxed">
                        Sector 16, Mathura Road, Faridabad, Haryana 121002, India
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-blue-200 flex-shrink-0" />
                    <span className="text-white font-medium">+91 98700 00000 / Helpdesk</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-blue-200 flex-shrink-0" />
                    <span className="text-blue-100">Response within 24 business hours</span>
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-blue-500/40 flex items-center gap-3 text-xs text-blue-200">
                <Globe className="w-4 h-4" />
                <span>Verified Academic Platform • Faridabad, Haryana, India</span>
              </div>
            </div>

            {/* Right Column: Clean White "Send us a message" Form (Matching Image 4) */}
            <div className="lg:col-span-7 p-8 rounded-3xl bg-white text-slate-900 shadow-2xl text-left">
              <h3 className="font-bold text-xl text-slate-900 mb-5">
                Send us a message
              </h3>

              {contactSubmitted ? (
                <div className="p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2 animate-in fade-in">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h4 className="font-bold text-slate-900 text-lg">Thank You!</h4>
                  <p className="text-xs text-slate-600">
                    Your message has been sent. An institutional coordinator from our Faridabad office will reach out to you shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <input
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        placeholder="👤 Name"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={contactForm.phone}
                        onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                        placeholder="📞 Phone (Optional)"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        placeholder="✉️ Email Address"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                    <div>
                      <input
                        type="text"
                        value={contactForm.subject}
                        onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                        placeholder="📝 Subject / Institution Name"
                        className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition"
                      />
                    </div>
                  </div>

                  <div>
                    <textarea
                      required
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="✏️ Message..."
                      className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition resize-none"
                    />
                  </div>

                  <div className="text-right">
                    <button
                      type="submit"
                      className="px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-600/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                    >
                      Send Message
                    </button>
                  </div>
                </form>
              )}
            </div>

          </div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────
          8. ULTRA-PREMIUM INSTITUTIONAL FOOTER
      ───────────────────────────────────────────── */}
      <footer className="bg-[#040810] border-t border-slate-800/80 text-slate-400 pt-16 pb-10 px-4 sm:px-6 lg:px-8 text-xs">
        <div className="max-w-7xl mx-auto space-y-12">
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 text-left">
            
            {/* Col 1 & 2: Branding & Address */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shadow-lg shadow-blue-600/30">
                  <GraduationCap className="w-6 h-6" />
                </div>
                <div>
                  <span className="font-extrabold text-white text-lg tracking-tight">Campus Connect</span>
                  <p className="text-[11px] text-blue-400 font-medium">Your Campus • Your Alumni • Your Future Network</p>
                </div>
              </div>

              <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
                India's next-generation institutional platform unifying colleges, verified student cohorts, and senior alumni for structured placement drives and mentorship.
              </p>

              <div className="space-y-1.5 pt-2 text-[11px] text-slate-400">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                  <span>Sector 16, Mathura Road, Faridabad, Haryana 121002, India</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                  <span>contact@campusconnect.edu.in</span>
                </div>
              </div>
            </div>

            {/* Col 3: Quick Navigation */}
            <div className="space-y-3">
              <h5 className="font-bold text-white text-xs uppercase tracking-wider">Ecosystem</h5>
              <ul className="space-y-2 text-slate-400">
                <li><a href="#home" className="hover:text-blue-400 transition">Home Overview</a></li>
                <li><a href="#about" className="hover:text-blue-400 transition">About Us</a></li>
                <li><a href="#connected-colleges" className="hover:text-blue-400 transition">Connected Colleges</a></li>
                <li><a href="#alumni-engagement" className="hover:text-blue-400 transition">Alumni Mentorship</a></li>
                <li><a href="#for-colleges" className="hover:text-blue-400 transition">College Onboarding</a></li>
              </ul>
            </div>

            {/* Col 4: Portals & Access */}
            <div className="space-y-3">
              <h5 className="font-bold text-white text-xs uppercase tracking-wider">Portals</h5>
              <ul className="space-y-2 text-slate-400">
                <li>
                  <button onClick={() => navigate("/login?role=student")} className="hover:text-blue-400 transition text-left">
                    Student Login
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate("/login?role=alumni")} className="hover:text-blue-400 transition text-left">
                    Alumni Portal
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate("/login?role=college_admin")} className="hover:text-blue-400 transition text-left">
                    College Admin Console
                  </button>
                </li>
                <li>
                  <button onClick={() => navigate("/college/register")} className="hover:text-blue-400 transition text-left">
                    Register New Institution
                  </button>
                </li>
              </ul>
            </div>

            {/* Col 5: Security & Platform Status */}
            <div className="space-y-3">
              <h5 className="font-bold text-white text-xs uppercase tracking-wider">Security & Trust</h5>
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] text-slate-400 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 font-semibold">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span>All Systems Operational</span>
                </div>
                <p className="text-[10px] leading-relaxed text-slate-500">
                  Tenant Data Isolation & End-to-End Encryption for all participating universities.
                </p>
              </div>
            </div>

          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
            <div>
              © {new Date().getFullYear()} Campus Connect. All rights reserved. Faridabad, Haryana, India.
            </div>
            <div className="flex items-center gap-6">
              <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
              <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
              <span className="hover:text-slate-400 cursor-pointer">Security Compliance</span>
            </div>
          </div>

        </div>
      </footer>

    </div>
  );
}
