"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  Users,
  Briefcase,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Edit2,
  Trash2,
  PlusCircle,
  Settings,
  RefreshCw,
  Search,
  UserPlus,
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  Lock,
  Building,
  GraduationCap,
  Loader2,
  Check,
  X,
  FileSpreadsheet,
  LogOut,
  Download,
  CheckSquare,
  Square,
  Key,
  ShieldAlert
} from "lucide-react";
import Link from "next/link";

interface ProfileHR {
  company_name: string;
  company_website: string;
}

interface ProfileSeeker {
  experience_years: number;
  education: string;
  skills: string[];
  location: string;
}

interface UserRecord {
  id: string;
  email: string;
  role: "hr" | "job_seeker" | "superadmin";
  full_name: string;
  phone: string | null;
  created_at: string;
  hr_profiles?: ProfileHR[] | ProfileHR | null;
  job_seeker_profiles?: ProfileSeeker[] | ProfileSeeker | null;
}

interface JobRecord {
  id: string;
  title: string;
  description: string;
  min_experience: number;
  min_education: string;
  status: "open" | "closed";
  moderation_status: "pending" | "approved" | "rejected";
  moderation_reason: string | null;
  created_at: string;
  hr_id: string;
  users?: {
    full_name: string;
    email: string;
    hr_profiles?: ProfileHR[] | ProfileHR | null;
  } | null;
}

export default function SuperadminDashboard() {
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [jobs, setJobs] = useState<JobRecord[]>([]);
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "jobs" | "profile">("overview");

  // Selection states for Bulk actions
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);

  // Search/Filters
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [jobSearch, setJobSearch] = useState("");
  const [jobModFilter, setJobModFilter] = useState("all");

  // Modal states
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [jobModalOpen, setJobModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobRecord | null>(null);
  const [rejectingJobId, setRejectingJobId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  // Add User Form State
  const [addUserForm, setAddUserForm] = useState({
    email: "",
    password: "",
    fullName: "",
    phone: "",
    role: "job_seeker" as "hr" | "job_seeker",
    companyName: "",
    companyWebsite: "",
    experienceYears: "0",
    education: "Bachelors",
    skills: "",
    location: "Remote",
  });

  // Edit User Form State
  const [editUserForm, setEditUserForm] = useState({
    fullName: "",
    phone: "",
    companyName: "",
    companyWebsite: "",
    experienceYears: "0",
    education: "Bachelors",
    skills: "",
    location: "Remote",
  });

  // Superadmin Profile management state
  const [profilePassword, setProfilePassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileSuccessMsg, setProfileSuccessMsg] = useState("");
  const [profileErrorMsg, setProfileErrorMsg] = useState("");
  const [profileLoading, setProfileLoading] = useState(false);

  // Assistant Admin creation state
  const [assistantForm, setAssistantForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
  });
  const [assistantSuccessMsg, setAssistantSuccessMsg] = useState("");
  const [assistantErrorMsg, setAssistantErrorMsg] = useState("");
  const [assistantLoading, setAssistantLoading] = useState(false);

  const [modalLoading, setModalLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [adminProfile, setAdminProfile] = useState<{ name: string; email: string } | null>(null);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = "/";
  };

  const checkAuthorizationAndLoad = async () => {
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        setAuthorized(false);
        setLoading(false);
        return;
      }

      setCurrentUser(authUser);

      // Check user role and fetch details
      const { data: profile } = await supabase
        .from("users")
        .select("full_name, email, role")
        .eq("id", authUser.id)
        .single();

      if (profile && (profile.role === "superadmin" || authUser.email === "hassankhattak144@gmail.com")) {
        setAdminProfile({
          name: profile.full_name || "Super Admin",
          email: profile.email || authUser.email || "",
        });
        setAuthorized(true);
        await refreshData();
      } else {
        setAuthorized(false);
      }
    } catch (err) {
      console.error(err);
      setAuthorized(false);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const headers = {
        "Authorization": `Bearer ${session?.access_token || ""}`,
        "Content-Type": "application/json"
      };

      const [usersRes, jobsRes] = await Promise.all([
        fetch("/api/superadmin/users", { headers }),
        fetch("/api/superadmin/jobs", { headers }),
      ]);

      if (usersRes.ok) {
        const uData = await usersRes.json();
        setUsers(uData);
      }
      if (jobsRes.ok) {
        const jData = await jobsRes.json();
        setJobs(jData);
      }
    } catch (err) {
      console.error("Failed to load administration data:", err);
    }
  };

  useEffect(() => {
    checkAuthorizationAndLoad();
  }, []);

  // Bulk selection toggles
  const handleSelectUser = (id: string) => {
    if (selectedUserIds.includes(id)) {
      setSelectedUserIds(selectedUserIds.filter((uid) => uid !== id));
    } else {
      setSelectedUserIds([...selectedUserIds, id]);
    }
  };

  const handleSelectAllUsers = (filteredList: UserRecord[]) => {
    const deletableFiltered = filteredList.filter(
      (u) => u.role !== "superadmin" && u.id !== currentUser?.id
    );
    const deletableIds = deletableFiltered.map((u) => u.id);
    const allSelected = deletableIds.every((id) => selectedUserIds.includes(id));

    if (allSelected) {
      setSelectedUserIds(selectedUserIds.filter((id) => !deletableIds.includes(id)));
    } else {
      const union = Array.from(new Set([...selectedUserIds, ...deletableIds]));
      setSelectedUserIds(union);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedUserIds.length === 0) return;
    if (!confirm(`Are you sure you want to delete the ${selectedUserIds.length} selected users? This will cascade delete all their profiles, jobs, and applications.`)) return;

    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch("/api/superadmin/users/bulk-delete", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${session?.access_token || ""}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ userIds: selectedUserIds }),
      });

      if (res.ok) {
        setSelectedUserIds([]);
        refreshData();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to bulk delete users");
      }
    } catch (err) {
      console.error(err);
      alert("Error performing bulk deletion");
    } finally {
      setLoading(false);
    }
  };

  const handleBulkExport = () => {
    const selectedData = users.filter((u) => selectedUserIds.includes(u.id));
    const jsonStr = JSON.stringify(selectedData, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hirelens-users-export-${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    try {
      const payload = {
        ...addUserForm,
        skills: addUserForm.skills ? addUserForm.skills.split(",").map((s) => s.trim()) : [],
      };

      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch("/api/superadmin/users", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${session?.access_token || ""}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setUserModalOpen(false);
        setAddUserForm({
          email: "",
          password: "",
          fullName: "",
          phone: "",
          role: "job_seeker",
          companyName: "",
          companyWebsite: "",
          experienceYears: "0",
          education: "Bachelors",
          skills: "",
          location: "Remote",
        });
        refreshData();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to create user");
      }
    } catch (err) {
      console.error(err);
      alert("Error adding user");
    } finally {
      setModalLoading(false);
    }
  };

  const handleEditUserClick = (u: UserRecord) => {
    setEditingUser(u);
    const seekerProfile = Array.isArray(u.job_seeker_profiles) ? u.job_seeker_profiles[0] : u.job_seeker_profiles;
    const hrProfile = Array.isArray(u.hr_profiles) ? u.hr_profiles[0] : u.hr_profiles;

    setEditUserForm({
      fullName: u.full_name,
      phone: u.phone || "",
      companyName: hrProfile?.company_name || "",
      companyWebsite: hrProfile?.company_website || "",
      experienceYears: seekerProfile?.experience_years?.toString() || "0",
      education: seekerProfile?.education || "Bachelors",
      skills: seekerProfile?.skills?.join(", ") || "",
      location: seekerProfile?.location || "Remote",
    });
  };

  const handleEditUserSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setModalLoading(true);
    try {
      const payload = {
        fullName: editUserForm.fullName,
        phone: editUserForm.phone,
        companyName: editUserForm.companyName,
        companyWebsite: editUserForm.companyWebsite,
        experienceYears: editUserForm.experienceYears,
        education: editUserForm.education,
        skills: editUserForm.skills ? editUserForm.skills.split(",").map((s) => s.trim()) : [],
        location: editUserForm.location,
      };

      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`/api/superadmin/users/${editingUser.id}`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${session?.access_token || ""}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setEditingUser(null);
        refreshData();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to update user");
      }
    } catch (err) {
      console.error(err);
      alert("Error updating user");
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user? This will remove all their profiles, jobs, and application records and cannot be undone.")) return;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`/api/superadmin/users/${userId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${session?.access_token || ""}`
        }
      });

      if (res.ok) {
        refreshData();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to delete user");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting user");
    }
  };

  const handleJobModerate = async (jobId: string, status: "approved" | "rejected", reason: string | null = null) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`/api/superadmin/jobs/${jobId}`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${session?.access_token || ""}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          moderation_status: status,
          moderation_reason: reason,
        }),
      });

      if (res.ok) {
        setRejectingJobId(null);
        setRejectReason("");
        refreshData();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to moderate job");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm("Are you sure you want to delete this job listing?")) return;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`/api/superadmin/jobs/${jobId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${session?.access_token || ""}`
        }
      });

      if (res.ok) {
        refreshData();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to delete job");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditJobSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingJob) return;

    setModalLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch(`/api/superadmin/jobs/${editingJob.id}`, {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${session?.access_token || ""}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: editingJob.title,
          description: editingJob.description,
          min_experience: editingJob.min_experience,
          min_education: editingJob.min_education,
          status: editingJob.status,
        }),
      });

      if (res.ok) {
        setEditingJob(null);
        refreshData();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to update job");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setModalLoading(false);
    }
  };

  // Change Superadmin Password
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccessMsg("");
    setProfileErrorMsg("");

    if (profilePassword !== confirmPassword) {
      setProfileErrorMsg("Passwords do not match.");
      return;
    }

    setProfileLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: profilePassword,
      });

      if (error) {
        setProfileErrorMsg(error.message);
      } else {
        setProfileSuccessMsg("Password updated successfully.");
        setProfilePassword("");
        setConfirmPassword("");
      }
    } catch (err: any) {
      setProfileErrorMsg(err?.message || "Failed to update password.");
    } finally {
      setProfileLoading(false);
    }
  };

  // Create Assistant Superadmin
  const handleCreateAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    setAssistantSuccessMsg("");
    setAssistantErrorMsg("");
    setAssistantLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch("/api/superadmin/users", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${session?.access_token || ""}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: assistantForm.email,
          password: assistantForm.password,
          role: "superadmin",
          fullName: assistantForm.fullName,
          phone: assistantForm.phone,
        }),
      });

      const json = await res.json();
      if (res.ok) {
        setAssistantSuccessMsg("Assistant Superadmin registered successfully.");
        setAssistantForm({ fullName: "", email: "", password: "", phone: "" });
        refreshData();
      } else {
        setAssistantErrorMsg(json.error || "Failed to register assistant.");
      }
    } catch (err: any) {
      setAssistantErrorMsg(err?.message || "Error registering assistant.");
    } finally {
      setAssistantLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-12 bg-zinc-50 dark:bg-zinc-950">
        <div className="text-center">
          <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-600 mb-2" />
          <span className="text-sm text-zinc-550">Authenticating Superadmin Access...</span>
        </div>
      </div>
    );
  }

  if (!authorized) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <AlertTriangle className="mx-auto h-12 w-12 text-amber-500" />
        <h3 className="mt-4 text-lg font-bold text-zinc-900 dark:text-white">Admin Credentials Required</h3>
        <p className="mt-2 text-sm text-zinc-500">
          Only authorized superadministrators have permissions to access the enterprise control center.
        </p>
        <div className="mt-6 flex justify-center gap-4">
          <Link
            href="/login"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Sign In with Admin Account
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  // Calculate metrics
  const totalUsers = users.length;
  const hrUsers = users.filter((u) => u.role === "hr");
  const seekerUsers = users.filter((u) => u.role === "job_seeker");

  const totalJobs = jobs.length;
  const activeJobs = jobs.filter((j) => j.status === "open" && j.moderation_status === "approved").length;
  const pendingJobs = jobs.filter((j) => j.moderation_status === "pending");
  const rejectedJobs = jobs.filter((j) => j.moderation_status === "rejected").length;

  // Filtered lists
  const filteredUsers = users.filter((u) => {
    const matchSearch =
      u.full_name?.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email?.toLowerCase().includes(userSearch.toLowerCase());
    const matchRole = userRoleFilter === "all" || u.role === userRoleFilter;
    return matchSearch && matchRole;
  });

  const filteredJobs = jobs.filter((j) => {
    const matchSearch =
      j.title.toLowerCase().includes(jobSearch.toLowerCase()) ||
      j.description.toLowerCase().includes(jobSearch.toLowerCase()) ||
      j.users?.full_name?.toLowerCase().includes(jobSearch.toLowerCase()) ||
      j.users?.email?.toLowerCase().includes(jobSearch.toLowerCase());
    const matchMod = jobModFilter === "all" || j.moderation_status === jobModFilter;
    return matchSearch && matchMod;
  });

  // Calculate ratio percentages
  const hrPercentage = totalUsers > 0 ? Math.round((hrUsers.length / totalUsers) * 100) : 0;
  const seekerPercentage = totalUsers > 0 ? Math.round((seekerUsers.length / totalUsers) * 100) : 0;

  // Helper to check if all filtered users are selected
  const deletableUsers = filteredUsers.filter(
    (u) => u.role !== "superadmin" && u.id !== currentUser?.id
  );
  const isAllFilteredSelected =
    deletableUsers.length > 0 &&
    deletableUsers.every((u) => selectedUserIds.includes(u.id));

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      
      {/* Header section */}
      <div className="md:flex md:items-center md:justify-between border-b border-zinc-200 pb-8 dark:border-zinc-800 mb-10 gap-6">
        <div className="min-w-0 flex-1 flex items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-gradient-to-tr from-rose-500 to-indigo-600 text-white flex items-center justify-center font-bold text-xl shadow-md shrink-0">
            {adminProfile?.name ? adminProfile.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() : "SA"}
          </div>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl flex items-center gap-2">
              <Settings className="h-8 w-8 text-indigo-650 animate-spin-slow" />
              Superadmin Control Center
            </h1>
            <p className="mt-1 text-sm text-zinc-550 dark:text-zinc-400">
              Welcome back, {adminProfile?.name} ({adminProfile?.email}) • System Administrator
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap md:ml-4 md:mt-0 gap-3 items-center">
          <button
            onClick={() => refreshData()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 shadow-xs hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh Telemetry
          </button>
          <button
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-650 shadow-xs hover:bg-red-50 dark:border-red-950/40 dark:bg-zinc-900 dark:text-red-400 dark:hover:bg-red-950/20 transition-all cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-zinc-200 dark:border-zinc-800 mb-8">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab("overview")}
            className={`pb-4 px-1 border-b-2 font-bold text-sm transition-colors ${
              activeTab === "overview"
                ? "border-indigo-650 text-indigo-650 dark:border-indigo-400 dark:text-indigo-400"
                : "border-transparent text-zinc-500 hover:text-zinc-700 hover:border-zinc-300 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            Overview & Insights
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`pb-4 px-1 border-b-2 font-bold text-sm transition-colors ${
              activeTab === "users"
                ? "border-indigo-650 text-indigo-650 dark:border-indigo-400 dark:text-indigo-400"
                : "border-transparent text-zinc-500 hover:text-zinc-700 hover:border-zinc-300 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            User Accounts ({users.length})
          </button>
          <button
            onClick={() => setActiveTab("jobs")}
            className={`pb-4 px-1 border-b-2 font-bold text-sm transition-colors ${
              activeTab === "jobs"
                ? "border-indigo-650 text-indigo-650 dark:border-indigo-400 dark:text-indigo-400"
                : "border-transparent text-zinc-500 hover:text-zinc-700 hover:border-zinc-300 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            Job Postings & Moderation ({jobs.length})
          </button>
          <button
            onClick={() => setActiveTab("profile")}
            className={`pb-4 px-1 border-b-2 font-bold text-sm transition-colors ${
              activeTab === "profile"
                ? "border-indigo-650 text-indigo-650 dark:border-indigo-400 dark:text-indigo-400"
                : "border-transparent text-zinc-500 hover:text-zinc-700 hover:border-zinc-300 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            Profile & Settings
          </button>
        </nav>
      </div>

      {/* OVERVIEW TAB */}
      {activeTab === "overview" && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-zinc-250 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg dark:bg-indigo-950/40 dark:text-indigo-400">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-450 uppercase">Total User Accounts</p>
                  <h4 className="text-xl font-black text-zinc-900 dark:text-white mt-0.5">{totalUsers}</h4>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-250 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg dark:bg-emerald-950/40 dark:text-emerald-450">
                  <Building className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-450 uppercase">HR Recruiters</p>
                  <h4 className="text-xl font-black text-zinc-900 dark:text-white mt-0.5">{hrUsers.length}</h4>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-250 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-sky-50 text-sky-655 rounded-lg dark:bg-sky-950/40 dark:text-sky-400">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-450 uppercase">Job Seekers</p>
                  <h4 className="text-xl font-black text-zinc-900 dark:text-white mt-0.5">{seekerUsers.length}</h4>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-250 bg-white p-5 shadow-xs dark:border-zinc-800 dark:bg-zinc-900">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-amber-50 text-amber-600 rounded-lg dark:bg-amber-950/40 dark:text-amber-450">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-450 uppercase">Pending Moderation</p>
                  <h4 className="text-xl font-black text-zinc-900 dark:text-white mt-0.5">{pendingJobs.length}</h4>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-6">User Base Distribution</h3>
              <div className="flex flex-col items-center justify-center p-4">
                <div className="relative h-44 w-44 mb-6">
                  <svg className="h-full w-full" viewBox="0 0 36 36">
                    <circle
                      cx="18" cy="18" r="15.915"
                      fill="none"
                      stroke="#f4f4f5"
                      strokeWidth="4"
                      className="dark:stroke-zinc-800"
                    />
                    <circle
                      cx="18" cy="18" r="15.915"
                      fill="none"
                      stroke="#6366f1"
                      strokeWidth="4"
                      strokeDasharray={`${seekerPercentage} ${100 - seekerPercentage}`}
                      strokeDashoffset="25"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="18" cy="18" r="15.915"
                      fill="none"
                      stroke="#10b981"
                      strokeWidth="4"
                      strokeDasharray={`${hrPercentage} ${100 - hrPercentage}`}
                      strokeDashoffset={`${25 + seekerPercentage}`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-black text-zinc-950 dark:text-white">{totalUsers}</span>
                    <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Total Accounts</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-12 gap-y-2 text-xs w-full max-w-sm mt-2 border-t border-zinc-100 pt-4 dark:border-zinc-850">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-indigo-500" />
                    <span className="text-zinc-650 dark:text-zinc-400">Job Seekers:</span>
                    <span className="font-bold text-zinc-900 dark:text-white">{seekerUsers.length} ({seekerPercentage}%)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-emerald-500" />
                    <span className="text-zinc-650 dark:text-zinc-400">HR Recruiters:</span>
                    <span className="font-bold text-zinc-900 dark:text-white">{hrUsers.length} ({hrPercentage}%)</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 shadow-sm">
              <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-6">Job Postings telemetry</h3>
              <div className="space-y-6 pt-2">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-zinc-550">Approved / Active Listings</span>
                    <span className="text-zinc-900 dark:text-white">{activeJobs} / {totalJobs} ({totalJobs > 0 ? Math.round((activeJobs / totalJobs) * 100) : 0}%)</span>
                  </div>
                  <div className="w-full bg-zinc-100 rounded-full h-3 dark:bg-zinc-800">
                    <div
                      className="bg-emerald-500 h-3 rounded-full dark:bg-emerald-450"
                      style={{ width: `${totalJobs > 0 ? (activeJobs / totalJobs) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-zinc-550">Pending System Moderation</span>
                    <span className="text-zinc-900 dark:text-white">{pendingJobs.length} / {totalJobs} ({totalJobs > 0 ? Math.round((pendingJobs.length / totalJobs) * 100) : 0}%)</span>
                  </div>
                  <div className="w-full bg-zinc-100 rounded-full h-3 dark:bg-zinc-800">
                    <div
                      className="bg-amber-500 h-3 rounded-full dark:bg-amber-400"
                      style={{ width: `${totalJobs > 0 ? (pendingJobs.length / totalJobs) * 100 : 0}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-zinc-550">Rejected Postings (Policy violations)</span>
                    <span className="text-zinc-900 dark:text-white">{rejectedJobs} / {totalJobs} ({totalJobs > 0 ? Math.round((rejectedJobs / totalJobs) * 100) : 0}%)</span>
                  </div>
                  <div className="w-full bg-zinc-100 rounded-full h-3 dark:bg-zinc-800">
                    <div
                      className="bg-red-500 h-3 rounded-full dark:bg-red-450"
                      style={{ width: `${totalJobs > 0 ? (rejectedJobs / totalJobs) * 100 : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* USER ACCOUNTS TAB */}
      {activeTab === "users" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-zinc-50 dark:bg-zinc-900/50 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                placeholder="Search user profile..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 pl-9 pr-3.5 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
              />
            </div>
            
            <div className="flex w-full sm:w-auto items-center gap-3 justify-end">
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
              >
                <option value="all">All Roles</option>
                <option value="hr">HR Recruiters</option>
                <option value="job_seeker">Job Seekers</option>
                <option value="superadmin">Superadmins</option>
              </select>

              <button
                onClick={() => setUserModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-500"
              >
                <UserPlus className="h-4 w-4" />
                Add User
              </button>
            </div>
          </div>

          {/* BULK ACTIONS PANEL */}
          {selectedUserIds.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-indigo-50 border border-indigo-200 rounded-xl px-5 py-4 dark:bg-indigo-950/20 dark:border-indigo-900/60 shadow-xs">
              <div className="flex items-center gap-2">
                <CheckSquare className="h-5 w-5 text-indigo-650 dark:text-indigo-400" />
                <span className="text-xs font-bold text-zinc-800 dark:text-zinc-200">
                  Selected <span className="text-indigo-650 dark:text-indigo-400 font-extrabold">{selectedUserIds.length}</span> user accounts
                </span>
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                <button
                  onClick={handleBulkExport}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-zinc-200 px-3 py-1.5 text-xs font-bold text-zinc-700 hover:bg-zinc-50 dark:bg-zinc-800 dark:text-zinc-350 dark:border-zinc-750"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export Selected
                </button>
                <button
                  onClick={handleBulkDelete}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-red-500"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Selected
                </button>
                <button
                  onClick={() => setSelectedUserIds([])}
                  className="text-xs font-semibold text-zinc-405 hover:text-zinc-655 dark:text-zinc-450 dark:hover:text-zinc-300"
                >
                  Deselect all
                </button>
              </div>
            </div>
          )}

          {/* Users Table */}
          <div className="overflow-x-auto rounded-xl border border-zinc-250 bg-white dark:border-zinc-850 dark:bg-zinc-900 shadow-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50 border-b border-zinc-200 text-xs font-bold text-zinc-550 dark:bg-zinc-950/40 dark:border-zinc-800 dark:text-zinc-400">
                  <th className="p-4 w-12 text-center">
                    <button
                      type="button"
                      onClick={() => handleSelectAllUsers(filteredUsers)}
                      className="text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                      title={isAllFilteredSelected ? "Deselect All" : "Select All Deletable"}
                    >
                      {isAllFilteredSelected ? (
                        <CheckSquare className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
                      ) : (
                        <Square className="h-4.5 w-4.5" />
                      )}
                    </button>
                  </th>
                  <th className="p-4">Name / ID</th>
                  <th className="p-4">Contact Info</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Profile Details</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-150 dark:divide-zinc-800 text-sm">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-zinc-400 italic">
                      No user accounts found matching selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const seekerProfile = Array.isArray(u.job_seeker_profiles) ? u.job_seeker_profiles[0] : u.job_seeker_profiles;
                    const hrProfile = Array.isArray(u.hr_profiles) ? u.hr_profiles[0] : u.hr_profiles;
                    const isDeletable = u.role !== "superadmin" && u.id !== currentUser?.id;
                    const isSelected = selectedUserIds.includes(u.id);

                    return (
                      <tr
                        key={u.id}
                        className={`transition-colors ${
                          isSelected
                            ? "bg-indigo-50/20 dark:bg-indigo-950/10"
                            : "hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30"
                        }`}
                      >
                        <td className="p-4 text-center">
                          {isDeletable ? (
                            <button
                              type="button"
                              onClick={() => handleSelectUser(u.id)}
                              className="text-zinc-400 hover:text-indigo-650 dark:hover:text-indigo-400"
                            >
                              {isSelected ? (
                                <CheckSquare className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
                              ) : (
                                <Square className="h-4.5 w-4.5" />
                              )}
                            </button>
                          ) : (
                            <Square className="h-4.5 w-4.5 opacity-20 cursor-not-allowed mx-auto" />
                          )}
                        </td>
                        <td className="p-4">
                          <p className="font-bold text-zinc-900 dark:text-white">{u.full_name}</p>
                          <p className="text-[10px] text-zinc-400 font-mono mt-0.5">#{u.id.substring(0, 8)}</p>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1.5 text-xs text-zinc-650 dark:text-zinc-455">
                            <Mail className="h-3 w-3" />
                            {u.email}
                          </div>
                          {u.phone && (
                            <div className="flex items-center gap-1.5 text-xs text-zinc-650 dark:text-zinc-455 mt-1">
                              <Phone className="h-3 w-3" />
                              {u.phone}
                            </div>
                          )}
                        </td>
                        <td className="p-4">
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ${
                              u.role === "hr"
                                ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400"
                                : u.role === "job_seeker"
                                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400"
                                : "bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400"
                            }`}
                          >
                            {u.role === "hr" ? "Recruiter" : u.role === "job_seeker" ? "Job Seeker" : "Superadmin"}
                          </span>
                        </td>
                        <td className="p-4 text-xs">
                          {u.role === "hr" && hrProfile && (
                            <div className="space-y-0.5 text-zinc-600 dark:text-zinc-400">
                              <p className="font-semibold text-zinc-800 dark:text-zinc-300">{hrProfile.company_name}</p>
                              <a href={hrProfile.company_website} target="_blank" rel="noreferrer" className="text-indigo-650 dark:text-indigo-400 hover:underline">
                                {hrProfile.company_website}
                              </a>
                            </div>
                          )}
                          {u.role === "job_seeker" && seekerProfile && (
                            <div className="space-y-0.5 text-zinc-600 dark:text-zinc-400">
                              <p>Exp: <span className="font-bold text-zinc-800 dark:text-zinc-350">{seekerProfile.experience_years} years</span></p>
                              <p>Edu: <span className="font-bold text-zinc-800 dark:text-zinc-350">{seekerProfile.education}</span></p>
                              <p className="truncate max-w-xs">Skills: {seekerProfile.skills?.join(", ") || "None"}</p>
                            </div>
                          )}
                          {u.role === "superadmin" && (
                            <span className="text-zinc-400 italic">Platform Admin Node</span>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleEditUserClick(u)}
                              className="p-1.5 rounded-lg border border-zinc-200 text-zinc-650 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-455 dark:hover:bg-zinc-800"
                              title="Edit User"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteUser(u.id)}
                              disabled={!isDeletable}
                              className={`p-1.5 rounded-lg border ${
                                !isDeletable
                                  ? "opacity-35 cursor-not-allowed border-zinc-200 text-zinc-300 dark:border-zinc-800 dark:text-zinc-755"
                                  : "border-red-200 text-red-650 hover:bg-red-50 dark:border-red-950/40 dark:text-red-400 dark:hover:bg-red-950/30"
                              }`}
                              title="Delete User"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* JOB POSTINGS & MODERATION TAB */}
      {activeTab === "jobs" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-zinc-50 dark:bg-zinc-900/50 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
              <input
                type="text"
                placeholder="Search job postings..."
                value={jobSearch}
                onChange={(e) => setJobSearch(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 pl-9 pr-3.5 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
              />
            </div>
            
            <div className="flex w-full sm:w-auto items-center justify-end">
              <select
                value={jobModFilter}
                onChange={(e) => setJobModFilter(e.target.value)}
                className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-955 dark:text-white"
              >
                <option value="all">All Moderation Status</option>
                <option value="pending">Pending Moderation</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-zinc-250 bg-white dark:border-zinc-850 dark:bg-zinc-900 shadow-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50 border-b border-zinc-200 text-xs font-bold text-zinc-550 dark:bg-zinc-950/40 dark:border-zinc-800 dark:text-zinc-400">
                  <th className="p-4">Job Info</th>
                  <th className="p-4">Posted By (HR)</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">AI Content Moderation</th>
                  <th className="p-4 text-right">Moderator Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-150 dark:divide-zinc-800 text-sm">
                {filteredJobs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-zinc-400 italic">
                      No job postings found matching selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredJobs.map((j) => {
                    const hrProfile = Array.isArray(j.users?.hr_profiles) ? j.users?.hr_profiles[0] : j.users?.hr_profiles;

                    return (
                      <tr key={j.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/30">
                        <td className="p-4">
                          <p className="font-bold text-zinc-900 dark:text-white">{j.title}</p>
                          <p className="text-[10px] text-zinc-400 mt-0.5">Exp: {j.min_experience}y • Edu: {j.min_education}</p>
                        </td>
                        <td className="p-4 text-xs">
                          <p className="font-semibold text-zinc-800 dark:text-zinc-350">{hrProfile?.company_name || j.users?.full_name || "Employer"}</p>
                          <p className="text-zinc-500 mt-0.5">{j.users?.email || "N/A"}</p>
                        </td>
                        <td className="p-4">
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ring-1 ring-inset ${
                              j.status === "open"
                                ? "bg-emerald-50 text-emerald-700 ring-emerald-700/10 dark:bg-emerald-950/30 dark:text-emerald-450"
                                : "bg-zinc-100 text-zinc-700 ring-zinc-700/10 dark:bg-zinc-800 dark:text-zinc-400"
                            }`}
                          >
                            {j.status === "open" ? "Active" : "Closed"}
                          </span>
                        </td>
                        <td className="p-4 text-xs">
                          <div className="flex items-center gap-1.5">
                            {j.moderation_status === "approved" ? (
                              <span className="inline-flex items-center gap-1 text-emerald-650 font-bold dark:text-emerald-450">
                                <CheckCircle className="h-4 w-4" /> Approved
                              </span>
                            ) : j.moderation_status === "rejected" ? (
                              <span className="inline-flex items-center gap-1 text-red-650 font-bold dark:text-red-450">
                                <XCircle className="h-4 w-4" /> Rejected
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-amber-650 font-bold dark:text-amber-450 animate-pulse">
                                <AlertTriangle className="h-4 w-4" /> Pending Review
                              </span>
                            )}
                          </div>
                          {j.moderation_reason && (
                            <p className="text-[11px] text-zinc-550 mt-1 max-w-xs line-clamp-2" title={j.moderation_reason}>
                              Reason: {j.moderation_reason}
                            </p>
                          )}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {j.moderation_status !== "approved" && (
                              <button
                                onClick={() => handleJobModerate(j.id, "approved")}
                                className="p-1.5 rounded-lg border border-emerald-250 text-emerald-650 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-455 dark:hover:bg-emerald-955/30"
                                title="Approve Job"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {j.moderation_status !== "rejected" && (
                              <button
                                onClick={() => setRejectingJobId(j.id)}
                                className="p-1.5 rounded-lg border border-red-200 text-red-650 hover:bg-red-50 dark:border-red-950/40 dark:text-red-400 dark:hover:bg-red-950/30"
                                title="Reject Job"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}

                            <button
                              onClick={() => setEditingJob(j)}
                              className="p-1.5 rounded-lg border border-zinc-200 text-zinc-650 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-455 dark:hover:bg-zinc-800"
                              title="Edit Job"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteJob(j.id)}
                              className="p-1.5 rounded-lg border border-red-200 text-red-655 hover:bg-red-50 dark:border-red-950/40 dark:text-red-400 dark:hover:bg-red-950/30"
                              title="Delete Job"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PROFILE & SETTINGS TAB */}
      {activeTab === "profile" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Update password */}
          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 shadow-xs">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-1.5">
              <Key className="h-5 w-5 text-indigo-600" />
              Update Account Password
            </h3>
            <p className="text-xs text-zinc-500 mb-6">Modify the password associated with this superadmin console.</p>

            {profileSuccessMsg && (
              <div className="rounded-lg bg-emerald-50 p-4 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400 mb-4">
                {profileSuccessMsg}
              </div>
            )}
            {profileErrorMsg && (
              <div className="rounded-lg bg-red-50 p-4 text-xs font-semibold text-red-800 dark:bg-red-950/30 dark:text-red-400 mb-4">
                {profileErrorMsg}
              </div>
            )}

            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={profilePassword}
                  onChange={(e) => setProfilePassword(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  placeholder="Min 6 characters"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Confirm Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  placeholder="Verify new password"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={profileLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-500"
                >
                  {profileLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Update Password
                </button>
              </div>
            </form>
          </div>

          {/* Create Assistant Superadmin */}
          <div className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900 shadow-xs">
            <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-1.5">
              <ShieldAlert className="h-5 w-5 text-indigo-650" />
              Register Assistant Superadmin
            </h3>
            <p className="text-xs text-zinc-500 mb-6">Create another administrative account with full system moderation privileges.</p>

            {assistantSuccessMsg && (
              <div className="rounded-lg bg-emerald-50 p-4 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400 mb-4">
                {assistantSuccessMsg}
              </div>
            )}
            {assistantErrorMsg && (
              <div className="rounded-lg bg-red-50 p-4 text-xs font-semibold text-red-800 dark:bg-red-950/30 dark:text-red-400 mb-4">
                {assistantErrorMsg}
              </div>
            )}

            <form onSubmit={handleCreateAssistant} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={assistantForm.fullName}
                  onChange={(e) => setAssistantForm({ ...assistantForm, fullName: e.target.value })}
                  className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  placeholder="Assistant's full name"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={assistantForm.email}
                  onChange={(e) => setAssistantForm({ ...assistantForm, email: e.target.value })}
                  className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  placeholder="assistant@hirelens.com"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={assistantForm.password}
                    onChange={(e) => setAssistantForm({ ...assistantForm, password: e.target.value })}
                    className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    placeholder="Min 6 characters"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Phone</label>
                  <input
                    type="text"
                    value={assistantForm.phone}
                    onChange={(e) => setAssistantForm({ ...assistantForm, phone: e.target.value })}
                    className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    placeholder="Optional"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={assistantLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-650 px-4.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-600"
                >
                  {assistantLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Register Assistant
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Job Reason Modal */}
      {rejectingJobId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-xl border border-zinc-200 dark:border-zinc-800">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-2">Reject Job Posting</h3>
            <p className="text-xs text-zinc-550 mb-4">Please specify a moderation reason to inform the recruiter why their job description was rejected.</p>

            <textarea
              required
              rows={3}
              placeholder="e.g. Offensive language, contains scam details, violates age discrimination policies..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 px-3.5 py-2 text-sm bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-955 dark:text-white mb-4"
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => {
                  setRejectingJobId(null);
                  setRejectReason("");
                }}
                className="rounded-lg border border-zinc-200 px-3.5 py-1.5 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                Cancel
              </button>
              <button
                onClick={() => handleJobModerate(rejectingJobId, "rejected", rejectReason)}
                disabled={!rejectReason}
                className="rounded-lg bg-red-650 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-red-500 disabled:opacity-50"
              >
                Reject Listing
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add User Modal */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-xl bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-xl border border-zinc-200 dark:border-zinc-800 my-8">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Register New System Account</h3>

            <form onSubmit={handleAddUser} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={addUserForm.fullName}
                    onChange={(e) => setAddUserForm({ ...addUserForm, fullName: e.target.value })}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Phone</label>
                  <input
                    type="text"
                    value={addUserForm.phone}
                    onChange={(e) => setAddUserForm({ ...addUserForm, phone: e.target.value })}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={addUserForm.email}
                    onChange={(e) => setAddUserForm({ ...addUserForm, email: e.target.value })}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-955 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={addUserForm.password}
                    onChange={(e) => setAddUserForm({ ...addUserForm, password: e.target.value })}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Account Role</label>
                <select
                  value={addUserForm.role}
                  onChange={(e) => setAddUserForm({ ...addUserForm, role: e.target.value as "hr" | "job_seeker" })}
                  className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                >
                  <option value="job_seeker">Job Seeker</option>
                  <option value="hr">HR Recruiter</option>
                </select>
              </div>

              {addUserForm.role === "hr" ? (
                <div className="space-y-4 border-t border-zinc-150 pt-4 dark:border-zinc-850">
                  <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wide">HR Recruiter Profile Info</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Company Name</label>
                      <input
                        type="text"
                        required
                        value={addUserForm.companyName}
                        onChange={(e) => setAddUserForm({ ...addUserForm, companyName: e.target.value })}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-950 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Company Website</label>
                      <input
                        type="text"
                        required
                        value={addUserForm.companyWebsite}
                        onChange={(e) => setAddUserForm({ ...addUserForm, companyWebsite: e.target.value })}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 border-t border-zinc-150 pt-4 dark:border-zinc-850">
                  <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wide">Job Seeker Profile Info</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Years of Experience</label>
                      <input
                        type="number"
                        min="0"
                        value={addUserForm.experienceYears}
                        onChange={(e) => setAddUserForm({ ...addUserForm, experienceYears: e.target.value })}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-955 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Education</label>
                      <select
                        value={addUserForm.education}
                        onChange={(e) => setAddUserForm({ ...addUserForm, education: e.target.value })}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                      >
                        <option value="High School">High School</option>
                        <option value="Bachelors">Bachelors</option>
                        <option value="Masters">Masters</option>
                        <option value="PhD">PhD</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Location</label>
                      <input
                        type="text"
                        value={addUserForm.location}
                        onChange={(e) => setAddUserForm({ ...addUserForm, location: e.target.value })}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-955 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Skills (comma separated)</label>
                      <input
                        type="text"
                        placeholder="React, CSS, SQL"
                        value={addUserForm.skills}
                        onChange={(e) => setAddUserForm({ ...addUserForm, skills: e.target.value })}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setUserModalOpen(false)}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4.5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500"
                >
                  {modalLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Register User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-xl bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-xl border border-zinc-200 dark:border-zinc-800 my-8">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Edit Profile: {editingUser.full_name}</h3>

            <form onSubmit={handleEditUserSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editUserForm.fullName}
                    onChange={(e) => setEditUserForm({ ...editUserForm, fullName: e.target.value })}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Phone</label>
                  <input
                    type="text"
                    value={editUserForm.phone}
                    onChange={(e) => setEditUserForm({ ...editUserForm, phone: e.target.value })}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
              </div>

              {editingUser.role === "hr" ? (
                <div className="space-y-4 border-t border-zinc-150 pt-4 dark:border-zinc-850">
                  <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wide">Recruiter Details</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Company Name</label>
                      <input
                        type="text"
                        required
                        value={editUserForm.companyName}
                        onChange={(e) => setEditUserForm({ ...editUserForm, companyName: e.target.value })}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-950 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-500 uppercase mb-1">Company Website</label>
                      <input
                        type="text"
                        required
                        value={editUserForm.companyWebsite}
                        onChange={(e) => setEditUserForm({ ...editUserForm, companyWebsite: e.target.value })}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              ) : editingUser.role === "job_seeker" ? (
                <div className="space-y-4 border-t border-zinc-150 pt-4 dark:border-zinc-850">
                  <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wide">Job Seeker Details</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Years of Experience</label>
                      <input
                        type="number"
                        min="0"
                        value={editUserForm.experienceYears}
                        onChange={(e) => setEditUserForm({ ...editUserForm, experienceYears: e.target.value })}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-950 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-955 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-555 uppercase mb-1">Education Level</label>
                      <select
                        value={editUserForm.education}
                        onChange={(e) => setEditUserForm({ ...editUserForm, education: e.target.value })}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                      >
                        <option value="High School">High School</option>
                        <option value="Bachelors">Bachelors</option>
                        <option value="Masters">Masters</option>
                        <option value="PhD">PhD</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Location</label>
                      <input
                        type="text"
                        value={editUserForm.location}
                        onChange={(e) => setEditUserForm({ ...editUserForm, location: e.target.value })}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-955 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Skills (comma separated)</label>
                      <input
                        type="text"
                        value={editUserForm.skills}
                        onChange={(e) => setEditUserForm({ ...editUserForm, skills: e.target.value })}
                        className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
              ) : null}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4.5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500"
                >
                  {modalLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Job Modal */}
      {editingJob && (
        <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-xl border border-zinc-200 dark:border-zinc-800 my-8">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Edit Listing Details</h3>

            <form onSubmit={handleEditJobSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Job Title</label>
                <input
                  type="text"
                  required
                  value={editingJob.title}
                  onChange={(e) => setEditingJob({ ...editingJob, title: e.target.value })}
                  className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Min Experience (Years)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editingJob.min_experience}
                    onChange={(e) => setEditingJob({ ...editingJob, min_experience: parseInt(e.target.value, 10) || 0 })}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Min Education</label>
                  <select
                    value={editingJob.min_education}
                    onChange={(e) => setEditingJob({ ...editingJob, min_education: e.target.value })}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  >
                    <option value="High School">High School</option>
                    <option value="Bachelors">Bachelors</option>
                    <option value="Masters">Masters</option>
                    <option value="PhD">PhD</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Listing Status</label>
                  <select
                    value={editingJob.status}
                    onChange={(e) => setEditingJob({ ...editingJob, status: e.target.value as "open" | "closed" })}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-850 dark:text-zinc-950"
                  >
                    <option value="open">Active (open)</option>
                    <option value="closed">Closed (archived)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Moderation Status</label>
                  <select
                    value={editingJob.moderation_status}
                    onChange={(e) => setEditingJob({ ...editingJob, moderation_status: e.target.value as any })}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-850 dark:text-zinc-950"
                  >
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              {editingJob.moderation_status === "rejected" && (
                <div>
                  <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Rejection Reason</label>
                  <input
                    type="text"
                    value={editingJob.moderation_reason || ""}
                    onChange={(e) => setEditingJob({ ...editingJob, moderation_reason: e.target.value })}
                    className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-850 dark:text-zinc-950"
                    placeholder="Enter reason for rejection..."
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-zinc-550 uppercase mb-1">Description</label>
                <textarea
                  rows={5}
                  required
                  value={editingJob.description}
                  onChange={(e) => setEditingJob({ ...editingJob, description: e.target.value })}
                  className="w-full rounded-lg border border-zinc-200 px-3 py-1.5 text-xs bg-white text-zinc-900 focus:border-indigo-500 dark:border-zinc-850 dark:text-zinc-950"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingJob(null)}
                  className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4.5 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500"
                >
                  {modalLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                  Save Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
