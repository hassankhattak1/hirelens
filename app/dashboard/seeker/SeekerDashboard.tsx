"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { Calendar, Briefcase, FileText, CheckCircle, Clock, AlertCircle, XCircle, LogOut, X, Loader2, MessageSquare, Settings } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ChatDrawer from "@/components/ChatDrawer";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";

interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  resumeName: string;
  status: string;
  appliedAt: string;
  matchScore?: number;
  aiScore?: number | null;
}

function MatchScoreTelemetryChart({ data }: { data: { name: string; matchScore: number; aiScore: number }[] }) {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-6 rounded-2xl shadow-xs">
      <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-4">Application Performance Telemetry</h3>
      <div className="w-full" style={{ height: isMobile ? 200 : 280 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorMatch" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.01}/>
              </linearGradient>
              <linearGradient id="colorAi" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.01}/>
              </linearGradient>
            </defs>
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="rgba(63, 63, 70, 0.15)" 
              className="dark:stroke-zinc-800/80" 
            />
            <XAxis 
              dataKey="name" 
              tick={{ fill: "#71717a", fontSize: 10, fontFamily: "sans-serif" }} 
              tickLine={false} 
              axisLine={false}
              tickFormatter={(val: string) => isMobile && val.length > 10 ? `${val.substring(0, 8)}...` : val}
            />
            <YAxis 
              domain={[0, 100]} 
              tick={{ fill: "#71717a", fontSize: 10, fontFamily: "sans-serif" }} 
              tickLine={false} 
              axisLine={false}
            />
            <Tooltip 
              contentStyle={{
                backgroundColor: "rgba(24, 24, 27, 0.95)",
                borderColor: "#3f3f46",
                borderRadius: "12px",
                color: "#fff",
                fontSize: "12px",
                fontFamily: "sans-serif",
                boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.3)"
              }}
              cursor={{ stroke: "rgba(99, 102, 241, 0.2)", strokeWidth: 1 }}
            />
            <Legend 
              verticalAlign="top" 
              height={36} 
              iconType="circle" 
              iconSize={6}
              wrapperStyle={{ fontSize: "11px", fontFamily: "sans-serif", color: "#71717a" }}
            />
            <Area 
              type="monotone" 
              dataKey="matchScore" 
              name="Match Score %" 
              stroke="#3b82f6" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorMatch)" 
              dot={{ r: 3, strokeWidth: 1, fill: "#3b82f6" }}
              activeDot={{ r: 5 }}
            />
            <Area 
              type="monotone" 
              dataKey="aiScore" 
              name="AI Fit Score %" 
              stroke="#8b5cf6" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorAi)" 
              dot={{ r: 3, strokeWidth: 1, fill: "#8b5cf6" }}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function StatusDonutChart({ data }: { data: { eligible: number; rejected: number; pending: number } }) {
  const total = data.eligible + data.rejected + data.pending;
  if (total === 0) return null;
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const strokeDashEligible = (data.eligible / total) * circumference;
  const strokeDashRejected = (data.rejected / total) * circumference;
  const strokeDashPending = (data.pending / total) * circumference;

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-6 rounded-2xl shadow-xs">
      <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-4">Application Status Breakdown</h3>
      <div className="flex items-center gap-6 justify-center h-[160px]">
        <svg className="w-24 h-24 transform -rotate-90 shrink-0" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={radius} fill="transparent" stroke="#e4e4e7" strokeWidth="12" className="dark:stroke-zinc-800" />
          <circle 
            cx="50" cy="50" r={radius} fill="transparent" 
            stroke="#f59e0b" strokeWidth="12" 
            strokeDasharray={`${strokeDashPending} ${circumference}`}
            strokeDashoffset={0}
          />
          <circle 
            cx="50" cy="50" r={radius} fill="transparent" 
            stroke="#ef4444" strokeWidth="12" 
            strokeDasharray={`${strokeDashRejected} ${circumference}`}
            strokeDashoffset={-strokeDashPending}
          />
          <circle 
            cx="50" cy="50" r={radius} fill="transparent" 
            stroke="#10b981" strokeWidth="12" 
            strokeDasharray={`${strokeDashEligible} ${circumference}`}
            strokeDashoffset={-(strokeDashPending + strokeDashRejected)}
          />
        </svg>
        <div className="space-y-1.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-emerald-500 shrink-0" />
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">Eligible: {data.eligible}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-red-500 shrink-0" />
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">Rejected: {data.rejected}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-amber-500 shrink-0" />
            <span className="font-semibold text-zinc-700 dark:text-zinc-300">Pending: {data.pending}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 animate-pulse">
      {/* Header Skeleton */}
      <div className="md:flex md:items-center md:justify-between border-b border-zinc-200 pb-8 dark:border-zinc-800 mb-10">
        <div className="min-w-0 flex-1">
          <div className="h-8 bg-zinc-200 dark:bg-zinc-800 rounded w-1/3 mb-3" />
          <div className="h-4 bg-zinc-250 dark:bg-zinc-700 rounded w-1/2" />
        </div>
        <div className="mt-4 flex md:ml-4 md:mt-0">
          <div className="h-10 bg-zinc-200 dark:bg-zinc-800 rounded w-24" />
        </div>
      </div>

      {/* Applications Section Skeleton */}
      <div>
        <div className="h-6 bg-zinc-200 dark:bg-zinc-800 rounded w-48 mb-6" />
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex items-start gap-4 w-full">
                <div className="h-10 w-10 shrink-0 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                <div className="flex-1 space-y-2">
                  <div className="h-5 bg-zinc-250 dark:bg-zinc-700 rounded w-1/3" />
                  <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-1/4" />
                  <div className="flex gap-4 mt-2">
                    <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-24" />
                    <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-28" />
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-4 border-t border-zinc-100 pt-4 sm:border-t-0 sm:pt-0 dark:border-zinc-800 w-full sm:w-auto">
                <div className="h-6 bg-zinc-200 dark:bg-zinc-800 rounded w-16" />
                <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-14" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function SeekerDashboard() {
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [unauthorized, setUnauthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedAppReason, setSelectedAppReason] = useState<Application | null>(null);
  const [rejectionDetails, setRejectionDetails] = useState<{ reason: string; recommendations: string[] } | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Application feedback modal states
  const [showAppliedModal, setShowAppliedModal] = useState(false);
  const [appliedStatus, setAppliedStatus] = useState<string | null>(null);
  const [appliedScore, setAppliedScore] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const justApplied = params.get("justApplied");
      const status = params.get("status");
      const score = params.get("score");
      if (justApplied && status) {
        setAppliedStatus(status);
        setAppliedScore(score);
        setShowAppliedModal(true);
        // Clean URL parameters
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    }
  }, []);

  // Chat Drawer State
  const [activeChatAppId, setActiveChatAppId] = useState<string | null>(null);
  const [activeChatRecruiterName, setActiveChatRecruiterName] = useState("");
  const [activeChatJobTitle, setActiveChatJobTitle] = useState("");

  const handleOpenChat = (app: Application) => {
    setActiveChatAppId(app.id);
    setActiveChatRecruiterName(app.company);
    setActiveChatJobTitle(app.jobTitle);
  };

  const handleOpenRejectionReason = async (app: Application) => {
    setSelectedAppReason(app);
    setRejectionDetails(null);
    setLoadingDetails(true);
    try {
      const res = await fetch("/api/applications/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId: app.id }),
      });
      if (res.ok) {
        const data = await res.json();
        setRejectionDetails({
          reason: data.reason || "Qualifications did not align closely with role requirements.",
          recommendations: data.recommendations || [
            "Tailor your resume highlighting core tech stack skills.",
            "Include more impact-driven bullet points under professional experience."
          ],
        });
      } else {
        setRejectionDetails({
          reason: "Qualifications did not match closely with the specific requirements of the position.",
          recommendations: [
            "Tailor your resume highlighting core tech stack skills.",
            "Include more impact-driven bullet points under professional experience."
          ],
        });
      }
    } catch (err) {
      console.error("Failed to load rejection details:", err);
      setRejectionDetails({
        reason: "Qualifications did not match closely with the specific requirements of the position.",
        recommendations: [
          "Tailor your resume highlighting core tech stack skills.",
          "Include more impact-driven bullet points under professional experience."
        ],
      });
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (!authUser) {
          setUnauthorized(true);
          setLoading(false);
          return;
        }

        const { data: profile } = await supabase
          .from("users")
          .select("full_name, email, role")
          .eq("id", authUser.id)
          .single();

        if (!profile || profile.role !== "job_seeker") {
          setUnauthorized(true);
          setLoading(false);
          return;
        }

        setUser({
          name: profile.full_name,
          email: profile.email,
        });

        // Fetch applications from PostgreSQL
        const { data: apps, error } = await supabase
          .from("applications")
          .select(`
            id,
            job_id,
            resume_url,
            eligibility_status,
            applied_at,
            match_score,
            ai_score,
            jobs (
              title,
              auto_generated_filters,
              users!hr_id (
                full_name,
                hr_profiles (
                  company_name
                )
              )
            )
          `)
          .eq("job_seeker_id", authUser.id)
          .order("applied_at", { ascending: false });

        if (error) {
          console.error(error.message);
        } else if (apps) {
          // O(n) map operation to align formatting
          const mappedApps: Application[] = apps.map((app: any) => ({
            id: app.id,
            jobId: app.job_id,
            jobTitle: app.jobs?.title || "Unknown Position",
            company: app.jobs?.auto_generated_filters?.company_name || (Array.isArray(app.jobs?.users?.hr_profiles) ? app.jobs?.users?.hr_profiles[0] : app.jobs?.users?.hr_profiles)?.company_name || app.jobs?.users?.full_name || "HireLens Employer",
            resumeName: app.resume_url ? app.resume_url.split("/").pop() || "resume.pdf" : "resume.pdf",
            status: app.eligibility_status || "pending",
            appliedAt: app.applied_at ? app.applied_at.split("T")[0] : "",
            matchScore: app.match_score || 0,
            aiScore: app.ai_score || 0,
          }));
          setApplications(mappedApps);
        }
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const listContainer = {
    initial: {},
    animate: {
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  const itemVariant = {
    initial: { opacity: 0, y: 15 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 260, damping: 22 }
    },
    hover: {
      y: -3,
      scale: 1.01,
      borderColor: "rgba(99, 102, 241, 0.3)",
      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.05), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 18
      }
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (unauthorized) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
        <h3 className="mt-4 text-lg font-bold text-zinc-900 dark:text-white">Unauthorized Access</h3>
        <p className="mt-2 text-sm text-zinc-500">You must be signed in as a Job Seeker to view this dashboard.</p>
        <div className="mt-6 flex justify-center gap-4">
          <Link
            href="/login"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    const formattedStatus = status.toLowerCase();
    if (formattedStatus === "eligible") {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-600/10 dark:bg-emerald-950/30 dark:text-emerald-400 dark:ring-emerald-500/20">
          <CheckCircle className="h-3 w-3" />
          Eligible
        </span>
      );
    } else if (formattedStatus === "rejected_initial" || formattedStatus === "rejected") {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-red-50 px-2 py-1 text-xs font-semibold text-red-800 ring-1 ring-red-600/10 dark:bg-red-950/30 dark:text-red-400 dark:ring-red-500/20">
          <XCircle className="h-3 w-3" />
          Rejected
        </span>
      );
    } else {
      return (
        <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-600/10 dark:bg-amber-950/30 dark:text-amber-400 dark:ring-amber-500/20">
          <Clock className="h-3 w-3" />
          Pending
        </span>
      );
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      <div className="md:flex md:items-center md:justify-between border-b border-zinc-200 pb-8 dark:border-zinc-800 mb-10 gap-6">
        <div className="min-w-0 flex-1 flex items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 text-white flex items-center justify-center font-bold text-xl shadow-md shrink-0">
            {user?.name ? user.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "U"}
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
              Welcome back, {user?.name}
            </h1>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap md:ml-4 md:mt-0 gap-3 items-center">
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 via-violet-600 via-zinc-500 to-sky-500 px-4 py-2.5 text-sm font-semibold text-white transition-all shadow-[0_0_20px_rgba(99,102,241,0.25)] hover:shadow-[0_0_35px_rgba(147,51,234,0.45)] dark:from-blue-400 dark:via-violet-400 dark:via-zinc-200 dark:to-sky-350 dark:text-zinc-950 hover:scale-[1.02] active:scale-[0.98]"
          >
            <Briefcase className="h-4.5 w-4.5" />
            Browse Jobs
          </Link>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-650 shadow-xs hover:bg-red-50 dark:border-red-950/40 dark:bg-zinc-900 dark:text-red-400 dark:hover:bg-red-950/20 transition-all cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </motion.button>
        </div>
      </div>

      {applications.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <MatchScoreTelemetryChart data={applications.map(a => ({ name: a.jobTitle, matchScore: a.matchScore || 0, aiScore: a.aiScore || 0 }))} />
          <StatusDonutChart data={{
            eligible: applications.filter(a => a.status.toLowerCase() === "eligible").length,
            rejected: applications.filter(a => a.status.toLowerCase() === "rejected_initial" || a.status.toLowerCase() === "rejected").length,
            pending: applications.filter(a => a.status.toLowerCase() === "pending").length,
          }} />
        </div>
      )}

      <div>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-6">Your Applications ({applications.length})</h2>

        {applications.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-zinc-200 p-12 text-center dark:border-zinc-800 bg-white dark:bg-zinc-900">
            <Briefcase className="mx-auto h-12 w-12 text-zinc-400" />
            <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-white">No applications yet</h3>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
              Start exploring job openings and submit your first application.
            </p>
            <div className="mt-6">
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }} className="inline-block">
                <Link
                  href="/jobs"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 via-violet-600 via-zinc-500 to-sky-500 px-4 py-2.5 text-sm font-semibold text-white transition-all shadow-[0_0_20px_rgba(99,102,241,0.25)] hover:shadow-[0_0_35px_rgba(147,51,234,0.45)] dark:from-blue-400 dark:via-violet-400 dark:via-zinc-200 dark:to-sky-350 dark:text-zinc-950 hover:scale-[1.02] active:scale-[0.98]"
                >
                  Browse Jobs
                </Link>
              </motion.div>
            </div>
          </div>
        ) : (
          <motion.div
            className="space-y-4"
            variants={listContainer}
            initial="initial"
            animate="animate"
          >
            {applications.map((app) => (
              <motion.div
                key={app.id}
                variants={itemVariant}
                whileHover="hover"
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 transition-colors"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-zinc-900 dark:text-white">
                      {app.jobTitle}
                    </h3>
                    <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                      {app.company}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        Applied on {app.appliedAt}
                      </span>
                      <span className="flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5" />
                        Resume: {app.resumeName}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3.5 border-t border-zinc-100 pt-4 sm:border-t-0 sm:pt-0 dark:border-zinc-800">
                  <div>{getStatusBadge(app.status)}</div>
                  {(app.status === "rejected_initial" || app.status === "rejected") && (
                    <button
                      onClick={() => handleOpenRejectionReason(app)}
                      className="text-sm font-semibold text-red-650 hover:text-red-700 transition-colors cursor-pointer"
                    >
                      View Reason
                    </button>
                  )}
                  <button
                    onClick={() => handleOpenChat(app)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-bold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer transition-all"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Chat
                  </button>
                  <Link
                    href={`/jobs/${app.jobId}`}
                    className="text-sm font-semibold text-zinc-600 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400"
                  >
                    View Job
                  </Link>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {selectedAppReason && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedAppReason(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg bg-white rounded-2xl p-6 md:p-8 shadow-2xl border border-zinc-200"
            >
              <button
                onClick={() => setSelectedAppReason(null)}
                className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600"
                title="Close feedback"
              >
                <X className="h-5 w-5" />
              </button>

              <h3 className="text-xl font-bold text-zinc-950 mb-1">
                Application Feedback
              </h3>
              <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-6">
                {selectedAppReason.jobTitle} • {selectedAppReason.company}
              </p>

              {loadingDetails ? (
                <div className="py-8 text-center flex flex-col items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-indigo-600 mb-2" />
                  <span className="text-sm text-zinc-550">Generating AI development recommendations...</span>
                </div>
              ) : rejectionDetails ? (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Rejection Context</h4>
                    <p className="text-sm leading-relaxed text-zinc-700 bg-red-50/50 border border-red-100 p-4 rounded-xl">
                      {rejectionDetails.reason}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-3">Constructive AI Recommendations</h4>
                    <ul className="space-y-3">
                      {rejectionDetails.recommendations.map((rec, index) => (
                        <li key={index} className="flex items-start gap-3 bg-zinc-50 border border-zinc-150 p-3.5 rounded-xl text-xs text-zinc-750">
                          <span className="flex-shrink-0 flex items-center justify-center h-5 w-5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                            {index + 1}
                          </span>
                          <span className="leading-relaxed mt-0.5">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-zinc-550 text-center">Failed to load feedback details.</p>
              )}

              <div className="mt-8 pt-4 border-t border-zinc-150 flex justify-end">
                <button
                  onClick={() => setSelectedAppReason(null)}
                  className="rounded-lg bg-zinc-100 hover:bg-zinc-200 px-4 py-2 text-xs font-bold text-zinc-700 transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Application Compatibility Result Pop-up Alert */}
      <AnimatePresence>
        {showAppliedModal && (
          <div className="fixed inset-0 bg-zinc-950/65 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl p-6 text-center space-y-6"
            >
              {appliedStatus === "eligible" ? (
                <>
                  <div className="mx-auto h-16 w-16 rounded-full bg-emerald-100 dark:bg-emerald-950/40 flex items-center justify-center text-emerald-500 shadow-md">
                    <CheckCircle className="h-10 w-10 animate-bounce" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white">
                      Application Screened In! 🎉
                    </h3>
                    <p className="text-sm text-zinc-550 dark:text-zinc-400 leading-relaxed">
                      Congratulations! Your profile matches the minimum criteria for this position. The AI calculated a match compatibility score of <span className="font-bold text-emerald-500">{appliedScore}%</span>.
                    </p>
                    <div className="pt-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 border border-emerald-150">
                        ⚡ Status: Eligible (Pending Recruiter Review)
                      </span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="mx-auto h-16 w-16 rounded-full bg-red-100 dark:bg-red-950/40 flex items-center justify-center text-red-500 shadow-md">
                    <XCircle className="h-10 w-10 animate-pulse" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-extrabold text-zinc-900 dark:text-white">
                      Application Screened Out
                    </h3>
                    <p className="text-sm text-zinc-550 dark:text-zinc-400 leading-relaxed">
                      Your compatibility score was calculated at <span className="font-bold text-red-500">{appliedScore || "0"}%</span>, which did not meet the recruiter's threshold.
                    </p>
                    <div className="pt-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400 border border-red-150">
                        ✗ Status: Screened Out
                      </span>
                    </div>
                  </div>
                </>
              )}

              <div className="pt-4">
                <button
                  onClick={() => setShowAppliedModal(false)}
                  className="w-full py-3 rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-200 dark:hover:bg-white dark:text-zinc-900 text-white text-sm font-bold transition-all shadow-md cursor-pointer"
                >
                  Return to Dashboard
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ChatDrawer
        applicationId={activeChatAppId}
        isOpen={activeChatAppId !== null}
        onClose={() => setActiveChatAppId(null)}
        currentUserRole="seeker"
        title={activeChatJobTitle}
        subtitle={`Company: ${activeChatRecruiterName}`}
      />
    </div>
  );
}
