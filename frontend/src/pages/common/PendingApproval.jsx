import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Clock,
  ShieldCheck,
  Building2,
  RefreshCw,
  LogOut,
  Mail,
  GraduationCap,
  Briefcase,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function PendingApproval() {
  const navigate = useNavigate();
  const { user, college, logout, refreshUser } = useAuth();
  const [checking, setChecking] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  const handleCheckStatus = async () => {
    setChecking(true);
    setStatusMessage("");
    try {
      const updated = await refreshUser();
      if (updated?.status === "approved") {
        if (updated.role === "alumni") {
          navigate("/alumni/dashboard");
        } else {
          navigate("/student/dashboard");
        }
      } else if (updated?.status === "rejected") {
        setStatusMessage("Your application was reviewed and not approved by your college.");
      } else {
        setStatusMessage("Your profile is still under review by your college administration.");
      }
    } catch (err) {
      setStatusMessage("Unable to refresh status. Please try again.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col justify-between font-sans">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white">
            <GraduationCap className="w-4 h-4" />
          </div>
          <span className="font-serif font-bold text-slate-900 text-base">Campus Connect</span>
        </div>

        <button
          onClick={() => {
            logout();
            navigate("/login");
          }}
          className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800 transition"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </header>

      {/* Main Content Card */}
      <main className="max-w-2xl mx-auto px-6 py-12 flex-1 flex items-center justify-center">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm w-full">
          {/* Status Badge */}
          <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 mx-auto mb-6">
            <Clock className="w-8 h-8 animate-pulse" />
          </div>

          <div className="text-center mb-8">
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
              Pending Admin Verification
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 mt-3 mb-2">
              Welcome, {user?.name || "Student / Alumni"}!
            </h1>
            <p className="text-slate-600 text-sm max-w-md mx-auto leading-relaxed">
              Your registration has been recorded in the database. To protect student privacy, your college administrator must verify your enrollment details before granting access to the private campus directory.
            </p>
          </div>

          {/* Registered Details Summary */}
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 mb-6 space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
              <span className="text-slate-500">Institution:</span>
              <span className="font-semibold text-slate-800">
                {college?.name || user?.collegeCode || user?.college || "Your College"}
              </span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
              <span className="text-slate-500">Account Role:</span>
              <span className="font-semibold text-blue-700 capitalize flex items-center gap-1">
                {user?.role === "alumni" ? (
                  <>
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Graduated Alumni</span>
                  </>
                ) : (
                  <>
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Enrolled Student</span>
                  </>
                )}
              </span>
            </div>

            <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
              <span className="text-slate-500">Registered Email:</span>
              <span className="font-mono text-slate-800">{user?.email}</span>
            </div>

            {user?.enrollmentNumber && (
              <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
                <span className="text-slate-500">Enrollment / Roll No:</span>
                <span className="font-mono font-semibold text-slate-800">
                  {user?.enrollmentNumber}
                </span>
              </div>
            )}

            {user?.department && (
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Department:</span>
                <span className="font-semibold text-slate-800">{user?.department}</span>
              </div>
            )}
          </div>

          {statusMessage && (
            <div className="mb-6 p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleCheckStatus}
              disabled={checking}
              className="flex-1 py-3 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm transition flex items-center justify-center gap-2 shadow-sm"
            >
              <RefreshCw className={`w-4 h-4 ${checking ? "animate-spin" : ""}`} />
              <span>{checking ? "Checking Database..." : "Check Approval Status"}</span>
            </button>

            <button
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="py-3 px-5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs sm:text-sm transition"
            >
              Log Out
            </button>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Encrypted Institutional Verification Architecture</span>
          </div>
        </div>
      </main>

      <footer className="text-center py-6 text-xs text-slate-400 border-t border-slate-200 bg-white">
        Campus Connect • Private Academic Network
      </footer>
    </div>
  );
}

