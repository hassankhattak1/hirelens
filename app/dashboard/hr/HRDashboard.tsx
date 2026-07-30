"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import {
  PlusCircle,
  Briefcase,
  Users,
  Calendar,
  AlertCircle,
  FileSpreadsheet,
  MapPin,
  Trash2,
  Edit2,
  CheckCircle2,
  XCircle,
  Printer,
  ArrowLeft,
  RefreshCw,
  Clock,
  ChevronRight,
  Sparkles,
  Award,
  ChevronDown,
  Loader2,
  LogOut,
  X,
  MessageSquare,
  Settings
} from "lucide-react";
import ChatDrawer from "@/components/ChatDrawer";
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  description: string;
  postedBy: string;
  createdAt: string;
  min_experience?: number;
  min_education?: string;
  status: "open" | "closed";
  auto_generated_filters?: {
    location?: string;
    salary?: string;
    employmentType?: string;
    deadline?: string;
  } | null;
}

interface Applicant {
  id: string;
  resume_url: string;
  parsed_data: {
    years_experience: number;
    education: string;
    skills: string[];
    age?: number;
    location?: string;
  };
  eligibility_status: "pending" | "eligible" | "rejected_initial";
  match_score: number;
  ai_score: number | null;
  ai_explanation: string | null;
  applied_at: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string | null;
}

function SummaryMetricsChart({ 
  applicantsCount, 
  activeJobsCount, 
  archivedJobsCount 
}: { 
  applicantsCount: number; 
  activeJobsCount: number; 
  archivedJobsCount: number; 
}) {
  const data = [
    { label: "Applicants", count: applicantsCount, color: "from-blue-500 to-indigo-650" },
    { label: "Active Jobs", count: activeJobsCount, color: "from-emerald-500 to-teal-650" },
    { label: "Archived Jobs", count: archivedJobsCount, color: "from-zinc-400 to-zinc-650" }
  ];
  
  const maxCount = Math.max(...data.map(d => d.count), 5);
  
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-6 rounded-2xl shadow-xs mb-8">
      <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-6 font-extrabold">Recruiting Telemetry Summary</h3>
      <div className="flex items-end justify-around h-[180px] gap-6 pt-6 max-w-2xl mx-auto">
        {data.map((item, idx) => {
          const heightPercent = Math.min(100, Math.max(8, (item.count / maxCount) * 100));
          return (
            <div key={idx} className="flex-1 flex flex-col items-center gap-3 group relative max-w-[120px]">
              {/* Tooltip value */}
              <div className="absolute -top-10 bg-zinc-900 text-white text-xs px-2.5 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-25 dark:bg-white dark:text-zinc-950 font-bold shadow-md">
                {item.label}: {item.count}
              </div>
              
              {/* Bar */}
              <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-end h-[130px] overflow-hidden shadow-inner">
                <div 
                  className={`w-full bg-gradient-to-t ${item.color} rounded-t-xl transition-all duration-500 ease-out`}
                  style={{ height: `${heightPercent}%` }}
                />
              </div>
              
              {/* Labels */}
              <div className="flex flex-col items-center">
                <span className="text-sm font-extrabold text-zinc-800 dark:text-zinc-200">
                  {item.count}
                </span>
                <span className="text-xs font-semibold text-zinc-400 dark:text-zinc-550 truncate w-full text-center mt-0.5">
                  {item.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CandidateScoresBarChart({ data }: { data: { name: string; score: number }[] }) {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Compute distribution ranges
  const distribution = [
    { range: "0-20%", count: 0, color: "#ef4444" },
    { range: "21-40%", count: 0, color: "#f97316" },
    { range: "41-60%", count: 0, color: "#eab308" },
    { range: "61-80%", count: 0, color: "#3b82f6" },
    { range: "81-100%", count: 0, color: "#10b981" }
  ];

  data.forEach(item => {
    const score = item.score;
    if (score <= 20) distribution[0].count++;
    else if (score <= 40) distribution[1].count++;
    else if (score <= 60) distribution[2].count++;
    else if (score <= 80) distribution[3].count++;
    else distribution[4].count++;
  });

  const maxCount = Math.max(...distribution.map(d => d.count), 5);

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800 p-6 rounded-2xl shadow-xs mb-6">
      <h3 className="text-xs font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-4 font-bold">Candidate Score Distribution</h3>
      <div className="w-full" style={{ height: isMobile ? 180 : 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={distribution}
            margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
          >
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="rgba(63, 63, 70, 0.15)" 
              className="dark:stroke-zinc-800/80" 
            />
            <XAxis 
              dataKey="range" 
              tick={{ fill: "#71717a", fontSize: 10, fontFamily: "sans-serif" }} 
              tickLine={false} 
              axisLine={false}
            />
            <YAxis 
              domain={[0, maxCount]} 
              allowDecimals={false}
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
              cursor={{ fill: "rgba(99, 102, 241, 0.05)" }}
            />
            <Bar 
              dataKey="count" 
              name="Candidates" 
              radius={[6, 6, 0, 0]}
              maxBarSize={50}
            >
              {distribution.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.8} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default function HRDashboard() {
  const [user, setUser] = useState<{ id: string; name: string; email: string } | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [appCounts, setAppCounts] = useState<Record<string, number>>({});
  const [unauthorized, setUnauthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  // Job Editing State
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [saveLoading, setSaveLoading] = useState(false);
  const [jobsFilter, setJobsFilter] = useState<"active" | "archived">("active");

  // Job Applicants State
  const [viewingApplicantsJob, setViewingApplicantsJob] = useState<Job | null>(null);
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  // AI Evaluation Report State
  const [selectedApplicant, setSelectedApplicant] = useState<Applicant | null>(null);
  const [parsedAiReport, setParsedAiReport] = useState<{
    explanation: string;
    missing_entities: string[];
    modification_ideas: string[];
  } | null>(null);

  // Chat Drawer State
  const [activeChatAppId, setActiveChatAppId] = useState<string | null>(null);
  const [activeChatCandidateName, setActiveChatCandidateName] = useState("");
  const [activeChatJobTitle, setActiveChatJobTitle] = useState("");

  const handleOpenChat = (app: Applicant) => {
    setActiveChatAppId(app.id);
    setActiveChatCandidateName(app.fullName);
    setActiveChatJobTitle(viewingApplicantsJob?.title || "Job Application");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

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

      if (!profile || profile.role !== "hr") {
        setUnauthorized(true);
        setLoading(false);
        return;
      }

      setUser({
        id: authUser.id,
        name: profile.full_name,
        email: profile.email,
      });

      // 1. Fetch HR Profile to get the company details
      const { data: hrProfile } = await supabase
        .from("hr_profiles")
        .select("id, company_name")
        .eq("user_id", authUser.id)
        .single();

      // 2. Fetch jobs matching the user's ID directly (since jobs.hr_id references users.id)
      const { data: dbJobs, error: jobsError } = await supabase
        .from("jobs")
        .select("*")
        .eq("hr_id", authUser.id)
        .order("created_at", { ascending: false });

      if (jobsError) {
        console.error(jobsError.message);
      } else if (dbJobs) {
        const mappedJobs: Job[] = dbJobs.map((j: any) => ({
          id: j.id,
          title: j.title,
          company: hrProfile?.company_name || "Your Company",
          location: j.auto_generated_filters?.location || "Remote",
          type: j.auto_generated_filters?.employmentType || "Full-time",
          salary: j.auto_generated_filters?.salary || "Competitive",
          description: j.description,
          postedBy: profile.email,
          createdAt: j.created_at ? j.created_at.split("T")[0] : "",
          min_experience: j.min_experience,
          min_education: j.min_education,
          status: j.status || "open",
          auto_generated_filters: j.auto_generated_filters,
        }));
        setJobs(mappedJobs);

        // 3. Fetch applications matching these jobs to compute applicant counts in O(n)
        const jobIds = dbJobs.map((j: any) => j.id);
        if (jobIds.length > 0) {
          const { data: apps, error: appsError } = await supabase
            .from("applications")
            .select("job_id")
            .in("job_id", jobIds);

          if (!appsError && apps) {
            const counts: Record<string, number> = {};
            for (let i = 0; i < apps.length; i++) {
              const app = apps[i];
              counts[app.job_id] = (counts[app.job_id] || 0) + 1;
            }
            setAppCounts(counts);
          }
        }
      }
    } catch (err) {
      console.error("HR Dashboard error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Lock body scroll when Candidate Fit Report modal is open
  useEffect(() => {
    if (selectedApplicant && parsedAiReport) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedApplicant, parsedAiReport]);

  // Handle Resume Download using Supabase Storage createSignedUrl
  const handleDownloadResume = async (resumeUrl: string, fullName?: string) => {
    if (!resumeUrl) {
      alert("No resume uploaded for this candidate.");
      return;
    }
    try {
      let storagePath = resumeUrl;
      if (storagePath.includes("/resumes/")) {
        storagePath = storagePath.split("/resumes/")[1];
      }
      storagePath = decodeURIComponent(storagePath.split("?")[0]);

      const { data, error } = await supabase.storage
        .from("resumes")
        .createSignedUrl(storagePath, 3600, { download: true });

      if (error || !data?.signedUrl) {
        window.open(`/api/resumes/download?path=${encodeURIComponent(resumeUrl)}`, "_blank");
        return;
      }

      const response = await fetch(data.signedUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const ext = storagePath.split(".").pop() || "pdf";
      a.download = fullName ? `Resume_${fullName.replace(/\s+/g, "_")}.${ext}` : "resume.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Resume download error:", err);
      window.open(`/api/resumes/download?path=${encodeURIComponent(resumeUrl)}`, "_blank");
    }
  };

  // Fetch applicants for a specific job
  const handleViewApplicants = async (job: Job) => {
    setViewingApplicantsJob(job);
    setLoadingApplicants(true);
    setApplicants([]);

    try {
      const { data: apps, error } = await supabase
        .from("applications")
        .select(`
          id,
          resume_url,
          parsed_data,
          eligibility_status,
          match_score,
          ai_score,
          ai_explanation,
          applied_at,
          job_seeker_id,
          users!job_seeker_id (
            full_name,
            email,
            phone,
            job_seeker_profiles (
              experience_years,
              education,
              skills,
              location,
              profile_picture_url
            )
          )
        `)
        .eq("job_id", job.id)
        .order("ai_score", { ascending: false, nullsFirst: false })
        .order("match_score", { ascending: false });

      if (error) {
        console.error(error.message);
      } else if (apps) {
        const mappedApplicants: Applicant[] = apps.map((app: any) => {
          const seekerUser = app.users;
          const seekerProfile = seekerUser?.job_seeker_profiles?.[0];

          return {
            id: app.id,
            resume_url: app.resume_url,
            parsed_data: {
              years_experience: seekerProfile?.experience_years !== undefined && seekerProfile?.experience_years !== null ? Number(seekerProfile.experience_years) : (app.parsed_data?.years_experience || 0),
              education: seekerProfile?.education || app.parsed_data?.education || "Not specified",
              skills: (Array.isArray(seekerProfile?.skills) && seekerProfile.skills.length > 0) ? seekerProfile.skills : (app.parsed_data?.skills || []),
              age: app.parsed_data?.age || seekerProfile?.age,
              location: seekerProfile?.location || app.parsed_data?.location || "Remote",
            },
            eligibility_status: app.eligibility_status,
            match_score: app.match_score,
            ai_score: app.ai_score,
            ai_explanation: app.ai_explanation,
            applied_at: app.applied_at ? app.applied_at.split("T")[0] : "",
            fullName: seekerUser?.full_name || "Applicant Profile",
            email: seekerUser?.email || "N/A",
            phone: seekerUser?.phone || "N/A",
            avatarUrl: seekerProfile?.profile_picture_url || null,
          };
        });
        setApplicants(mappedApplicants);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingApplicants(false);
    }
  };

  // Delete Job handler
  const handleDeleteJob = async (jobId: string) => {
    if (!confirm("Are you sure you want to delete this job posting? This will delete all candidate applications as well.")) return;

    try {
      const res = await fetch(`/api/jobs/${jobId}?hrId=${user?.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setJobs(jobs.filter((j) => j.id !== jobId));
        if (viewingApplicantsJob?.id === jobId) {
          setViewingApplicantsJob(null);
          setApplicants([]);
        }
      } else {
        const json = await res.json();
        alert(json.error || "Failed to delete job listing.");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting job listing.");
    }
  };

  // Edit Job handler
  const handleEditJobSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingJob || !user) return;

    setSaveLoading(true);
    try {
      const res = await fetch(`/api/jobs/${editingJob.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          hrId: user.id,
          title: editingJob.title,
          description: editingJob.description,
          min_experience: editingJob.min_experience,
          min_education: editingJob.min_education,
          status: editingJob.status,
        }),
      });

      if (res.ok) {
        const updated = await res.json();
        setJobs(jobs.map((j) => (j.id === editingJob.id ? { ...j, ...updated, createdAt: j.createdAt } : j)));
        setEditingJob(null);
        fetchDashboardData(); // Refresh auto filters and moderation values
      } else {
        const json = await res.json();
        alert(json.error || "Failed to update job listing.");
      }
    } catch (err) {
      console.error(err);
      alert("Error updating job listing.");
    } finally {
      setSaveLoading(false);
    }
  };

  // Handle opening the AI Report Modal
  const handleOpenAiReport = (app: Applicant) => {
    setSelectedApplicant(app);
    if (app.ai_explanation) {
      try {
        const parsed = JSON.parse(app.ai_explanation);
        setParsedAiReport({
          explanation: parsed.explanation || "No assessment available",
          missing_entities: parsed.missing_entities || [],
          modification_ideas: parsed.modification_ideas || [],
        });
      } catch (e) {
        // Fallback if not JSON
        setParsedAiReport({
          explanation: app.ai_explanation,
          missing_entities: [],
          modification_ideas: ["No modification advice available for older applications"],
        });
      }
    } else {
      setParsedAiReport({
        explanation: "AI Match evaluation was skipped or failed during application.",
        missing_entities: [],
        modification_ideas: [],
      });
    }
  };

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-12 bg-zinc-50 dark:bg-zinc-950">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600 mb-2" />
          <span className="text-sm text-zinc-500">Loading recruiting hub...</span>
        </div>
      </div>
    );
  }

  if (unauthorized) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
        <h3 className="mt-4 text-lg font-bold text-zinc-900 dark:text-white">Unauthorized Access</h3>
        <p className="mt-2 text-sm text-zinc-500">You must be signed in as an HR Recruiter to view this dashboard.</p>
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

  const totalApplications = Object.values(appCounts).reduce((a, b) => a + b, 0);
  const today = new Date().toISOString().split("T")[0];
  const filteredJobs = jobs.filter((job) => {
    const deadline = job.auto_generated_filters?.deadline;
    const isExpired = deadline ? deadline < today : false;
    const isClosed = job.status === "closed";
    if (jobsFilter === "active") {
      return !isClosed && !isExpired;
    } else {
      return isClosed || isExpired;
    }
  });

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      
      {/* Global CSS style block for printing AI reports cleanly */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body {
            background-color: white !important;
            color: black !important;
          }
          header, nav, footer, button, .no-print, .modal-overlay {
            display: none !important;
          }
          .print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            border: none !important;
            box-shadow: none !important;
            background: white !important;
            padding: 20px !important;
            z-index: 9999 !important;
          }
        }
      `}} />

      {/* Welcome Header */}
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
            href="/jobs/post"
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 via-violet-600 via-zinc-500 to-sky-500 px-4 py-2.5 text-sm font-semibold text-white transition-all shadow-[0_0_20px_rgba(99,102,241,0.25)] hover:shadow-[0_0_35px_rgba(147,51,234,0.45)] dark:from-blue-400 dark:via-violet-400 dark:via-zinc-200 dark:to-sky-350 dark:text-zinc-950 hover:scale-[1.02] active:scale-[0.98]"
          >
            <PlusCircle className="h-4.5 w-4.5" />
            Post Job
          </Link>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-650 shadow-xs hover:bg-red-50 dark:border-red-950/40 dark:bg-zinc-900 dark:text-red-400 dark:hover:bg-red-950/20 transition-all cursor-pointer"
          >
            <LogOut className="h-4.5 w-4.5" />
            Log Out
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-12">
        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Active Job Postings</p>
              <h4 className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">{jobs.length}</h4>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">Total Applications Received</p>
              <h4 className="text-2xl font-bold text-zinc-900 dark:text-white mt-1">{totalApplications}</h4>
            </div>
          </div>
        </div>
      </div>

      <SummaryMetricsChart 
        applicantsCount={totalApplications} 
        activeJobsCount={jobs.filter(j => j.status === "open" && !(j.auto_generated_filters?.deadline && j.auto_generated_filters.deadline < today)).length} 
        archivedJobsCount={jobs.filter(j => j.status === "closed" || (j.auto_generated_filters?.deadline && j.auto_generated_filters.deadline < today)).length} 
      />

      {/* Split view: Jobs on the left, Applicants on the right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Job list */}
        <div className={`${viewingApplicantsJob ? "lg:col-span-6" : "lg:col-span-12"} space-y-6`}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-white">Manage Posted Jobs</h2>
            {jobs.length > 0 && (
              <div className="flex bg-zinc-100 dark:bg-zinc-800 p-0.5 rounded-lg text-[10px] font-bold shadow-xs">
                <button
                  type="button"
                  onClick={() => setJobsFilter("active")}
                  className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                    jobsFilter === "active"
                      ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                      : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-350"
                  }`}
                >
                  Active ({jobs.filter(j => j.status === "open" && !(j.auto_generated_filters?.deadline && j.auto_generated_filters.deadline < today)).length})
                </button>
                <button
                  type="button"
                  onClick={() => setJobsFilter("archived")}
                  className={`px-3 py-1.5 rounded-md transition-all cursor-pointer ${
                    jobsFilter === "archived"
                      ? "bg-white text-zinc-900 shadow-xs dark:bg-zinc-900 dark:text-white"
                      : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-350"
                  }`}
                >
                  Archived ({jobs.filter(j => j.status === "closed" || (j.auto_generated_filters?.deadline && j.auto_generated_filters.deadline < today)).length})
                </button>
              </div>
            )}
          </div>

          {jobs.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-zinc-200 p-12 text-center dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <FileSpreadsheet className="mx-auto h-12 w-12 text-zinc-400" />
              <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-white">No jobs posted yet</h3>
              <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
                Get started by creating your first job listing using the Post Job form.
              </p>
              <div className="mt-6">
                <Link
                  href="/jobs/post"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 via-violet-600 via-zinc-500 to-sky-500 px-4 py-2.5 text-sm font-semibold text-white transition-all shadow-[0_0_20px_rgba(99,102,241,0.25)] hover:shadow-[0_0_35px_rgba(147,51,234,0.45)] dark:from-blue-400 dark:via-violet-400 dark:via-zinc-200 dark:to-sky-350 dark:text-zinc-950 hover:scale-[1.02] active:scale-[0.98]"
                >
                  Post Your First Job
                </Link>
              </div>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center dark:border-zinc-850 dark:bg-zinc-900">
              <Briefcase className="mx-auto h-12 w-12 text-zinc-300" />
              <h3 className="mt-4 text-sm font-semibold text-zinc-900 dark:text-white">
                No {jobsFilter} jobs found
              </h3>
              <p className="mt-1 text-xs text-zinc-500">
                {jobsFilter === "active" ? "You don't have any active job postings." : "No closed or expired job postings."}
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
              <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {filteredJobs.map((job) => {
                  const deadline = job.auto_generated_filters?.deadline;
                  const isExpired = deadline ? deadline < today : false;
                  return (
                    <li
                      key={job.id}
                      className={`p-6 transition-colors ${
                        viewingApplicantsJob?.id === job.id
                          ? "bg-indigo-50/50 dark:bg-indigo-950/20"
                          : "hover:bg-zinc-50 dark:hover:bg-zinc-900/50"
                      }`}
                    >
                      <div className="flex flex-col gap-4">
                        <div>
                          <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">{job.title}</h3>
                            <span
                              className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                                isExpired
                                  ? "bg-red-50 text-red-700 ring-red-700/10 dark:bg-red-950/30 dark:text-red-400"
                                  : job.status === "open"
                                    ? "bg-emerald-50 text-emerald-700 ring-emerald-700/10 dark:bg-emerald-950/30 dark:text-emerald-450"
                                    : "bg-zinc-100 text-zinc-700 ring-zinc-700/10 dark:bg-zinc-800 dark:text-zinc-400"
                              }`}
                            >
                              {isExpired ? "Expired" : job.status === "open" ? "Active" : "Closed"}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-zinc-500 dark:text-zinc-400">
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3.5 w-3.5" />
                              {job.location}
                            </span>
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3.5 w-3.5" />
                              Posted {job.createdAt}
                            </span>
                            {deadline && (
                              <span className={`flex items-center gap-1 font-semibold ${
                                isExpired ? "text-red-500 dark:text-red-400" : "text-zinc-500 dark:text-zinc-400"
                              }`}>
                                <Clock className="h-3.5 w-3.5" />
                                {isExpired ? "Expired: " : "Expires: "} {deadline}
                              </span>
                            )}
                          </div>
                        </div>

                      {/* Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-850">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleViewApplicants(job)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:hover:bg-indigo-950/60"
                          >
                            <Users className="h-3.5 w-3.5" />
                            Applicants ({appCounts[job.id] || 0})
                          </button>
                          <Link
                            href={`/jobs/${job.id}`}
                            className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-bold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                          >
                            View Page
                          </Link>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setEditingJob(job)}
                            className="p-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800 text-zinc-650 dark:text-zinc-400"
                            title="Edit Job"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteJob(job.id)}
                            className="p-1.5 rounded-lg border border-red-200 text-red-650 hover:bg-red-50 dark:border-red-950/40 dark:text-red-400 dark:hover:bg-red-950/30"
                            title="Delete Job"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
              </ul>
            </div>
          )}
        </div>

        {/* Right Side: Applicants for selected job */}
        {viewingApplicantsJob && (
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-zinc-900 dark:text-white">
                Applicants for <span className="text-indigo-650 dark:text-indigo-455">{viewingApplicantsJob.title}</span>
              </h2>
              <button
                onClick={() => setViewingApplicantsJob(null)}
                className="text-xs text-zinc-400 hover:text-zinc-650"
              >
                Close list
              </button>
            </div>

            {loadingApplicants ? (
              <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
                <Loader2 className="mx-auto h-6 w-6 animate-spin text-indigo-600" />
                <p className="mt-2 text-sm text-zinc-500">Loading applicants...</p>
              </div>
            ) : applicants.length === 0 ? (
              <div className="rounded-xl border border-zinc-200 bg-white p-12 text-center dark:border-zinc-800 dark:bg-zinc-900">
                <Users className="mx-auto h-12 w-12 text-zinc-300" />
                <h3 className="mt-4 text-sm font-semibold text-zinc-900 dark:text-white">No applicants yet</h3>
                <p className="mt-1 text-xs text-zinc-500">No candidates have applied for this position.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Sort indicator */}
                <div className="flex items-center justify-between bg-zinc-150/50 dark:bg-zinc-900/50 px-3 py-2 rounded-lg border border-zinc-200/60 dark:border-zinc-800/80">
                  <span className="text-xs text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5 font-medium">
                    <svg className="h-3.5 w-3.5 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
                    </svg>
                    Sorted by: <span className="font-bold text-zinc-900 dark:text-zinc-200">Best Match</span>
                  </span>
                  <span className="text-xs text-zinc-500 dark:text-zinc-400">
                    {applicants.length} {applicants.length === 1 ? "applicant" : "applicants"}
                  </span>
                </div>

                <CandidateScoresBarChart data={applicants.map(a => ({ name: a.fullName, score: a.ai_score !== null && a.ai_score !== undefined ? a.ai_score : (a.match_score || 0) }))} />
                {applicants.map((app) => (
                  <div
                    key={app.id}
                    className="rounded-xl border border-zinc-200 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 hover:shadow-md transition-shadow"
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        {app.avatarUrl ? (
                          <img
                            src={app.avatarUrl}
                            alt={app.fullName}
                            className="h-10 w-10 rounded-full object-cover border border-indigo-500/20 shrink-0 mt-0.5"
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full border border-zinc-200 dark:border-zinc-800 bg-indigo-50 dark:bg-indigo-950/40 flex items-center justify-center text-xs font-bold text-indigo-650 dark:text-indigo-400 shrink-0 mt-0.5">
                            {app.fullName.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2) || "U"}
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="font-bold text-zinc-900 dark:text-white">{app.fullName}</h4>
                          <span className="inline-flex items-center rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 text-xs font-bold text-indigo-700 dark:text-indigo-400 ring-1 ring-inset ring-indigo-700/20">
                            {app.ai_score !== null && app.ai_score !== undefined ? `${app.ai_score}% Match` : `${app.match_score}% Match`}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500 mt-1">{app.email} • {app.phone}</p>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-zinc-600 dark:text-zinc-400">
                          <span>{app.parsed_data.years_experience}y Exp</span>
                          <span>•</span>
                          <span>{app.parsed_data.education}</span>
                        </div>
                      </div>
                    </div>

                      {/* Scores & Status */}
                      <div className="sm:text-right flex flex-col items-start sm:items-end flex-shrink-0">
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                            app.eligibility_status === "eligible"
                              ? "bg-emerald-50 text-emerald-700 ring-emerald-700/10 dark:bg-emerald-950/30 dark:text-emerald-450"
                              : "bg-red-50 text-red-700 ring-red-700/10 dark:bg-red-950/30 dark:text-red-400"
                          }`}
                        >
                          {app.eligibility_status === "eligible" ? "Eligible" : "Unmet Criteria"}
                        </span>
                        
                        <div className="mt-2 text-xs">
                          <span className="text-zinc-550">Match:</span>{" "}
                          <span className="font-bold text-zinc-900 dark:text-white">{app.match_score}%</span>
                        </div>
                        {app.ai_score !== null && (
                          <div className="text-xs">
                            <span className="text-zinc-550">AI Fit:</span>{" "}
                            <span className="font-bold text-indigo-650 dark:text-indigo-400">{app.ai_score}/100</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Footer options */}
                    <div className="flex items-center justify-between gap-4 mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-850">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleDownloadResume(app.resume_url, app.fullName)}
                          className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 cursor-pointer"
                        >
                          Download Resume
                        </button>
                        <button
                          onClick={() => handleOpenChat(app)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-bold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer transition-all"
                        >
                          <MessageSquare className="h-3.5 w-3.5" />
                          Chat
                        </button>
                      </div>

                      <button
                        onClick={() => handleOpenAiReport(app)}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-indigo-500 transition-all hover:scale-[1.02] active:scale-[0.98]"
                      >
                        <Sparkles className="h-3 w-3" />
                        AI Evaluation Report
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Edit Job Modal */}
      {editingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs no-print modal-overlay">
          <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-xl border border-zinc-200 dark:border-zinc-800">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-4">Edit Job Opening</h3>

            <form onSubmit={handleEditJobSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-450 uppercase mb-1">
                  Job Title
                </label>
                <input
                  type="text"
                  required
                  value={editingJob.title}
                  onChange={(e) => setEditingJob({ ...editingJob, title: e.target.value })}
                  className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-sm bg-white dark:bg-white text-zinc-900 dark:text-zinc-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 border-zinc-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-450 uppercase mb-1">
                    Minimum Experience (Years)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="30"
                    required
                    value={editingJob.min_experience ?? 0}
                    onChange={(e) => setEditingJob({ ...editingJob, min_experience: parseInt(e.target.value, 10) || 0 })}
                    className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-sm bg-white dark:bg-white text-zinc-900 dark:text-zinc-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 border-zinc-300"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-450 uppercase mb-1">
                    Minimum Education
                  </label>
                  <select
                    value={editingJob.min_education ?? "Bachelors"}
                    onChange={(e) => setEditingJob({ ...editingJob, min_education: e.target.value })}
                    className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-sm bg-white dark:bg-white text-zinc-900 dark:text-zinc-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 border-zinc-300"
                  >
                    <option value="High School">High School</option>
                    <option value="Bachelors">Bachelors</option>
                    <option value="Masters">Masters</option>
                    <option value="PhD">PhD</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-450 uppercase mb-1">
                  Status
                </label>
                <select
                  value={editingJob.status}
                  onChange={(e) => setEditingJob({ ...editingJob, status: e.target.value as "open" | "closed" })}
                  className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-sm bg-white dark:bg-white text-zinc-900 dark:text-zinc-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 border-zinc-300"
                >
                  <option value="open">Active (Accepting applications)</option>
                  <option value="closed">Closed (Hidden/Archived)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 dark:text-zinc-450 uppercase mb-1">
                  Job Description
                </label>
                <textarea
                  rows={6}
                  required
                  value={editingJob.description}
                  onChange={(e) => setEditingJob({ ...editingJob, description: e.target.value })}
                  className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-sm bg-white dark:bg-white text-zinc-900 dark:text-zinc-900 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 border-zinc-300"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingJob(null)}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saveLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500"
                >
                  {saveLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Evaluation Report Modal */}
      {selectedApplicant && parsedAiReport && (
        <div 
          onClick={() => setSelectedApplicant(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-black/60 backdrop-blur-xs no-print modal-overlay overflow-hidden"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="relative print-area w-full max-w-4xl max-h-[90vh] flex flex-col bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden my-auto"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 md:px-8 md:pt-6 pb-4 border-b border-zinc-150 dark:border-zinc-800 bg-white dark:bg-zinc-900 shrink-0 no-print">
              <button
                onClick={() => setSelectedApplicant(null)}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-550 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Applicants
              </button>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-bold text-zinc-700 shadow-xs hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-750 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print / Save PDF
                </button>
                <button
                  onClick={() => setSelectedApplicant(null)}
                  className="p-2 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                  title="Close modal"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Scrollable Container */}
            <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 print-container">
              {/* Header Title */}
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                <div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-650 dark:text-indigo-400 uppercase tracking-wider">
                    <Sparkles className="h-3.5 w-3.5" />
                    AI Evaluation Dossier
                  </span>
                  <h3 className="text-2xl md:text-3xl font-extrabold text-zinc-950 dark:text-white mt-1">
                    Candidate Fit Report
                  </h3>
                  <p className="text-sm text-zinc-550 mt-1">
                    Role: <span className="font-semibold text-zinc-800 dark:text-zinc-200">{viewingApplicantsJob?.title}</span>
                  </p>
                </div>
                
                {/* Print Date */}
                <div className="text-left sm:text-right text-xs text-zinc-400">
                  <p>Generated: {new Date().toLocaleDateString()}</p>
                  <p>Applicant ID: #{selectedApplicant.id.substring(0, 8)}</p>
                </div>
              </div>

              {/* Candidate Metadata Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-zinc-50 dark:bg-zinc-950/40 rounded-xl p-5 border border-zinc-150 dark:border-zinc-850">
                <div className="flex items-start gap-4">
                  {selectedApplicant.avatarUrl ? (
                    <img
                      src={selectedApplicant.avatarUrl}
                      alt={selectedApplicant.fullName}
                      className="h-16 w-16 md:h-20 md:w-20 rounded-full object-cover border-2 border-indigo-500 shadow-md shrink-0"
                    />
                  ) : (
                    <div className="h-16 w-16 md:h-20 md:w-20 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-600 text-white font-black text-xl md:text-2xl flex items-center justify-center border-2 border-indigo-500 shadow-md shrink-0">
                      {selectedApplicant.fullName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2) || "U"}
                    </div>
                  )}
                  <div>
                    <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-1">Candidate Details</h4>
                    <p className="text-lg font-bold text-zinc-900 dark:text-white">{selectedApplicant.fullName}</p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">Email: {selectedApplicant.email}</p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">Phone: {selectedApplicant.phone}</p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">Location: {selectedApplicant.parsed_data.location}</p>
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">Credentials Profile</h4>
                  <p className="text-sm text-zinc-750 dark:text-zinc-350">
                    <span className="font-bold text-zinc-900 dark:text-white">Experience:</span> {selectedApplicant.parsed_data.years_experience} Years
                  </p>
                  <p className="text-sm text-zinc-750 dark:text-zinc-350 mt-1">
                    <span className="font-bold text-zinc-900 dark:text-white">Education:</span> {selectedApplicant.parsed_data.education}
                  </p>
                  <div className="mt-2">
                    <span className="font-bold text-sm text-zinc-900 dark:text-white">Candidate Profile Skills:</span>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {selectedApplicant.parsed_data.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center rounded-md bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 px-2 py-0.5 text-xs font-semibold border border-indigo-100 dark:border-indigo-900/40"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Graphic Evaluation Panel */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center border-b border-zinc-150 dark:border-zinc-800 pb-8 mb-8">
                {/* SVG Visual Graphs */}
                <div className="md:col-span-6 flex flex-col items-center justify-center p-4 border border-zinc-150 dark:border-zinc-850 rounded-xl bg-white dark:bg-zinc-900/60">
                  <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-6">Compatibility Metrics</h4>
                  
                  <div className="flex items-center justify-around w-full gap-4">
                    {/* Ring 1: Skills Overlap Match Score */}
                    <div className="flex flex-col items-center">
                      <div className="relative h-28 w-28">
                        <svg className="h-full w-full" viewBox="0 0 36 36">
                          <path
                            className="text-zinc-150 dark:text-zinc-800"
                            strokeWidth="3.5"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                          <path
                            className="text-indigo-600 dark:text-indigo-400"
                            strokeDasharray={`${selectedApplicant.match_score}, 100`}
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-xl font-black text-zinc-950 dark:text-white">
                            {selectedApplicant.match_score}%
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-zinc-500 mt-2 uppercase tracking-wide">
                        Keyword Match
                      </span>
                    </div>

                    {/* Ring 2: AI Fit Score */}
                    <div className="flex flex-col items-center">
                      <div className="relative h-28 w-28">
                        <svg className="h-full w-full" viewBox="0 0 36 36">
                          <path
                            className="text-zinc-150 dark:text-zinc-800"
                            strokeWidth="3.5"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                          <path
                            className="text-emerald-550 dark:text-emerald-450"
                            strokeDasharray={`${selectedApplicant.ai_score || 0}, 100`}
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-xl font-black text-zinc-950 dark:text-white">
                            {selectedApplicant.ai_score || "N/A"}%
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-zinc-500 mt-2 uppercase tracking-wide">
                        AI Semantic Fit
                      </span>
                    </div>
                  </div>
                </div>

                {/* Score Summary Panel */}
                <div className="md:col-span-6 space-y-4">
                  <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">Evaluation Indicators</h4>
                  
                  {/* Progress Bar 1 */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-zinc-550">Hard Qualifications Overlap</span>
                      <span className="text-zinc-900 dark:text-white">{selectedApplicant.match_score}%</span>
                    </div>
                    <div className="w-full bg-zinc-100 rounded-full h-2 dark:bg-zinc-800">
                      <div
                        className="bg-indigo-600 h-2 rounded-full dark:bg-indigo-400"
                        style={{ width: `${selectedApplicant.match_score}%` }}
                      />
                    </div>
                  </div>

                  {/* Progress Bar 2 */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-zinc-550">AI Cognitive Alignment</span>
                      <span className="text-zinc-900 dark:text-white">{selectedApplicant.ai_score || 0}%</span>
                    </div>
                    <div className="w-full bg-zinc-100 rounded-full h-2 dark:bg-zinc-800">
                      <div
                        className="bg-emerald-500 h-2 rounded-full dark:bg-emerald-400"
                        style={{ width: `${selectedApplicant.ai_score || 0}%` }}
                      />
                    </div>
                  </div>

                  {/* Eligibility Status */}
                  <div className="flex items-center gap-2.5 rounded-xl border border-zinc-150 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-900/60 mt-4">
                    {selectedApplicant.eligibility_status === "eligible" ? (
                      <>
                        <CheckCircle2 className="h-6 w-6 text-emerald-650 flex-shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-emerald-800 dark:text-emerald-450 uppercase tracking-wide">Passed Screening</p>
                          <p className="text-[11px] text-zinc-500 mt-0.5">Meets minimum experience and education filters.</p>
                        </div>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-6 w-6 text-red-650 flex-shrink-0" />
                        <div>
                          <p className="text-xs font-bold text-red-800 dark:text-red-400 uppercase tracking-wide">Unmet Base Criteria</p>
                          <p className="text-[11px] text-zinc-500 mt-0.5">Fails to satisfy either minimum experience or required education filters.</p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Assessment Report Text */}
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 border-l-2 border-indigo-650 pl-2.5 mb-2.5">
                    AI Semantic Assessment
                  </h4>
                  <p className="text-sm leading-relaxed text-zinc-650 dark:text-zinc-350 bg-zinc-50/40 dark:bg-zinc-950/20 p-4 rounded-xl border border-zinc-100 dark:border-zinc-850">
                    {parsedAiReport.explanation}
                  </p>
                </div>

                {/* Missing Entities / Gaps */}
                <div>
                  <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 border-l-2 border-red-500 pl-2.5 mb-3.5">
                    Identified Qualifications Gaps (Missing Entities)
                  </h4>
                  
                  {parsedAiReport.missing_entities.length === 0 ? (
                    <p className="text-xs text-zinc-500 italic bg-emerald-50/20 border border-emerald-500/10 p-3 rounded-lg text-emerald-700 dark:text-emerald-400">
                      No significant missing skills or criteria identified. The candidate matches all filter parameters.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {parsedAiReport.missing_entities.map((ent, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 ring-1 ring-red-700/10 dark:bg-red-950/20 dark:text-red-400 dark:ring-red-500/20"
                        >
                          <XCircle className="h-3 w-3" />
                          {ent}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Real-time Chat Drawer */}
      <ChatDrawer
        applicationId={activeChatAppId}
        isOpen={activeChatAppId !== null}
        onClose={() => setActiveChatAppId(null)}
        currentUserRole="hr"
        title={activeChatJobTitle}
        subtitle={`Candidate: ${activeChatCandidateName}`}
      />
    </div>
  );
}
