"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  GraduationCap, 
  Link2, 
  Globe, 
  Bell, 
  Lock, 
  Trash2, 
  Upload, 
  FileText, 
  Check, 
  AlertCircle, 
  Loader2, 
  X, 
  ArrowLeft 
} from "lucide-react";
import { extractTextFromPdf } from "@/lib/client-pdf-parser";

interface SeekerProfile {
  location: string;
  education: string;
  skills: string[];
  linkedin_url: string;
  portfolio_url: string;
  profile_picture_url: string | null;
  notification_prefs: {
    status_change?: boolean;
    matching_jobs?: boolean;
  };
  profile_visible: boolean;
  resume_url: string | null;
}

export default function SeekerSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [profileId, setProfileId] = useState<string | null>(null);

  // Form states
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [location, setLocation] = useState("");
  const [education, setEducation] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");

  const [notifyStatus, setNotifyStatus] = useState(false);
  const [notifyMatching, setNotifyMatching] = useState(false);
  const [profileVisible, setProfileVisible] = useState(false);

  // Resume state
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [resumeStatusMsg, setResumeStatusMsg] = useState("");

  // Avatar states
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);

  // Security states
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Account deletion states
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

  // Feedback states
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [savingSection, setSavingSection] = useState<string | null>(null);
  const [resumeUploadSuccess, setResumeUploadSuccess] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const { data: { user: authUser } } = await supabase.auth.getUser();
        if (!authUser) {
          setUnauthorized(true);
          setLoading(false);
          return;
        }

        setUserId(authUser.id);
        setEmail(authUser.email || "");

        // Fetch core user record
        const { data: userData, error: userError } = await supabase
          .from("users")
          .select("full_name, phone, role")
          .eq("id", authUser.id)
          .single();

        if (userError || !userData || userData.role !== "job_seeker") {
          setUnauthorized(true);
          setLoading(false);
          return;
        }

        setFullName(userData.full_name || "");
        setPhone(userData.phone || "");

        // Fetch or create profile record
        const { data: profileData, error: profileError } = await supabase
          .from("job_seeker_profiles")
          .select("*")
          .eq("user_id", authUser.id)
          .maybeSingle();

        if (profileData) {
          setProfileId(profileData.id);
          setLocation(profileData.location || "");
          setEducation(profileData.education || "Bachelors");
          setSkills(profileData.skills || []);
          setLinkedinUrl(profileData.linkedin_url || "");
          setPortfolioUrl(profileData.portfolio_url || "");
          setAvatarUrl(profileData.profile_picture_url || null);
          setResumeUrl(profileData.resume_url || null);
          setProfileVisible(!!profileData.profile_visible);
          
          const prefs = profileData.notification_prefs || {};
          setNotifyStatus(!!prefs.status_change);
          setNotifyMatching(!!prefs.matching_jobs);
        } else {
          // If no profile, we can upsert one on save
        }
      } catch (err) {
        console.error("Error loading user settings:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const triggerToast = (type: "success" | "error", message: string) => {
    setStatus({ type, message });
    setTimeout(() => setStatus(null), 5000);
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSavingSection("account");
    try {
      const { error } = await supabase
        .from("users")
        .update({
          full_name: fullName,
          phone: phone,
        })
        .eq("id", userId);

      if (error) throw error;
      triggerToast("success", "Account details updated successfully.");
    } catch (err: any) {
      triggerToast("error", err.message || "Failed to update account details.");
    } finally {
      setSavingSection(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSavingSection("profile");
    try {
      const { data, error } = await supabase
        .from("job_seeker_profiles")
        .upsert({
          id: profileId || undefined,
          user_id: userId,
          location,
          education,
          skills,
          linkedin_url: linkedinUrl,
          portfolio_url: portfolioUrl,
        })
        .select("id")
        .single();

      if (error) throw error;
      if (data) setProfileId(data.id);
      triggerToast("success", "Profile settings saved successfully.");
    } catch (err: any) {
      triggerToast("error", err.message || "Failed to save profile.");
    } finally {
      setSavingSection(null);
    }
  };

  const handleSavePreferences = async () => {
    if (!userId) return;
    setSavingSection("preferences");
    try {
      const { data, error } = await supabase
        .from("job_seeker_profiles")
        .upsert({
          id: profileId || undefined,
          user_id: userId,
          profile_visible: profileVisible,
          notification_prefs: {
            status_change: notifyStatus,
            matching_jobs: notifyMatching,
          }
        })
        .select("id")
        .single();

      if (error) throw error;
      if (data) setProfileId(data.id);
      triggerToast("success", "Preferences updated successfully.");
    } catch (err: any) {
      triggerToast("error", err.message || "Failed to update preferences.");
    } finally {
      setSavingSection(null);
    }
  };

  // Avatar Upload Logic
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      triggerToast("error", "Only JPG, PNG and WEBP formats are supported.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      triggerToast("error", "Image file exceeds maximum limit of 2MB.");
      return;
    }

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const confirmAvatarUpload = async () => {
    if (!userId || !avatarFile || !avatarPreview) return;
    setUploadingAvatar(true);
    try {
      // 1. Crop and resize the image using Canvas
      const croppedBlob = await new Promise<Blob>((resolve, reject) => {
        const img = new Image();
        img.src = avatarPreview;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = 256;
          canvas.height = 256;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            reject(new Error("Failed to get canvas context"));
            return;
          }
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, 256, 256);

          const imgWidth = img.width;
          const imgHeight = img.height;
          const minDimension = Math.min(imgWidth, imgHeight);
          const sourceX = (imgWidth - minDimension) / 2;
          const sourceY = (imgHeight - minDimension) / 2;

          ctx.drawImage(
            img,
            sourceX,
            sourceY,
            minDimension,
            minDimension,
            0,
            0,
            256,
            256
          );

          canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error("Blob creation failed"));
          }, "image/jpeg", 0.9);
        };
        img.onerror = () => reject(new Error("Failed to load image"));
      });

      // Convert Blob to File
      const fileExt = "jpg";
      const filePath = `${userId}/avatar.${fileExt}`;
      const finalFile = new File([croppedBlob], `avatar.${fileExt}`, { type: "image/jpeg" });

      // Upload to avatars bucket (upsert: true)
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, finalFile, { upsert: true, cacheControl: "3600" });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      // Update database profile
      const { data: dbData, error: dbError } = await supabase
        .from("job_seeker_profiles")
        .upsert({
          id: profileId || undefined,
          user_id: userId,
          profile_picture_url: publicUrl,
        })
        .select("id")
        .single();

      if (dbError) throw dbError;
      if (dbData) setProfileId(dbData.id);

      setAvatarUrl(publicUrl);
      setAvatarPreview(null);
      setAvatarFile(null);
      setZoom(100);
      setOffsetX(0);
      setOffsetY(0);
      triggerToast("success", "Profile picture uploaded successfully.");
    } catch (err: any) {
      triggerToast("error", err.message || "Failed to upload avatar.");
    } finally {
      setUploadingAvatar(false);
    }
  };

  // Resume replace and re-parse logic
  const handleResumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setResumeFile(file);
      setResumeUploadSuccess(false);
    }
  };

  const confirmResumeUpload = async () => {
    if (!userId || !resumeFile) return;
    setUploadingResume(true);
    setResumeUploadSuccess(false);
    setResumeStatusMsg("Reading PDF text client-side...");
    try {
      const text = await extractTextFromPdf(resumeFile);
      if (!text.trim()) {
        throw new Error("Could not extract any text from this PDF file. Ensure it is text-based.");
      }

      setResumeStatusMsg("Uploading resume to secure vault...");
      const formData = new FormData();
      formData.append("file", resumeFile);
      formData.append("userId", userId);

      const res = await fetch("/api/resumes/upload", {
        method: "POST",
        body: formData,
      });

      const uploadJson = await res.json();
      if (!res.ok) throw new Error(uploadJson.error || "Upload failed");

      setResumeStatusMsg("AI Engine parsing skills and education...");
      const parseRes = await fetch("/api/resumes/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText: text }),
      });

      const parsedData = await parseRes.json();
      if (!parseRes.ok) throw new Error(parsedData.error || "Parsing failed");

      setResumeStatusMsg("Updating applicant profile credentials...");
      // Update Seeker Profile table with new details
      const skillsArray = Array.isArray(parsedData.skills) ? parsedData.skills : [];
      const experienceNum = parseInt(parsedData.years_experience || "0", 10);
      const educationStr = parsedData.education || "Bachelors";

      const { data: dbData, error: dbError } = await supabase
        .from("job_seeker_profiles")
        .upsert({
          id: profileId || undefined,
          user_id: userId,
          resume_url: uploadJson.path,
          skills: skillsArray,
          experience_years: experienceNum,
          education: educationStr,
        })
        .select("id")
        .single();

      if (dbError) throw dbError;
      if (dbData) setProfileId(dbData.id);

      // Update state
      setResumeUrl(uploadJson.path);
      setSkills(skillsArray);
      setEducation(educationStr);
      setResumeFile(null);
      setResumeStatusMsg("");
      setResumeUploadSuccess(true);
      triggerToast("success", "Resume re-uploaded and profile details successfully synced.");
    } catch (err: any) {
      triggerToast("error", err.message || "Failed to update resume.");
      setResumeStatusMsg("");
    } finally {
      setUploadingResume(false);
    }
  };

  // Password Security Logic
  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      triggerToast("error", "Passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      triggerToast("error", "Password must be at least 6 characters.");
      return;
    }
    setUpdatingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;

      setNewPassword("");
      setConfirmPassword("");
      triggerToast("success", "Password updated successfully.");
    } catch (err: any) {
      triggerToast("error", err.message || "Failed to update password.");
    } finally {
      setUpdatingPassword(false);
    }
  };

  // Account deletion
  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== "DELETE" || !userId) return;
    setDeletingAccount(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const token = session?.access_token;
      
      const res = await fetch("/api/auth/delete-account", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token || ""}`,
        },
        body: JSON.stringify({ userId }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to delete account");

      await supabase.auth.signOut();
      router.replace("/");
    } catch (err: any) {
      triggerToast("error", err.message || "Error deleting account.");
      setDeletingAccount(false);
    }
  };

  // Skill tag input utilities
  const handleAddSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === "Enter" || e.key === ",") && skillInput.trim()) {
      e.preventDefault();
      const cleanSkill = skillInput.trim().replace(/,$/, "");
      if (cleanSkill && !skills.includes(cleanSkill)) {
        setSkills([...skills, cleanSkill]);
      }
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-650" />
      </div>
    );
  }

  if (unauthorized) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
        <h3 className="mt-4 text-lg font-bold text-zinc-900 dark:text-white">Unauthorized Access</h3>
        <p className="mt-2 text-sm text-zinc-500">You must be signed in as a Candidate to access settings.</p>
        <div className="mt-6">
          <Link href="/login" className="rounded-lg bg-indigo-650 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Back button */}
      <Link href="/dashboard/seeker" className="inline-flex items-center gap-1 text-sm font-bold text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300 mb-6">
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
          Account Settings
        </h1>
        <p className="mt-2 text-sm text-zinc-550 dark:text-zinc-400">
          Manage your candidate credentials, portfolio listings, and privacy preferences.
        </p>
      </div>

      {/* Toast Feedback */}
      {status && (
        <div className={`mb-6 p-4 rounded-xl border flex items-start gap-3 shadow-xs animate-fade-in ${
          status.type === "success" 
            ? "bg-emerald-50 border-emerald-250 text-emerald-850 dark:bg-emerald-950/20 dark:border-emerald-850 dark:text-emerald-400" 
            : "bg-red-50 border-red-250 text-red-850 dark:bg-red-950/20 dark:border-red-850 dark:text-red-400"
        }`}>
          {status.type === "success" ? <Check className="h-5 w-5 shrink-0" /> : <AlertCircle className="h-5 w-5 shrink-0" />}
          <span className="text-sm font-medium">{status.message}</span>
        </div>
      )}

      <div className="space-y-10">
        
        {/* Section 1: Account (Details & Photo) */}
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
            <User className="h-5 w-5 text-indigo-500" />
            Account Details
          </h2>

          {/* Profile Photo Sub-Section */}
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 mb-6 border-b border-zinc-150 dark:border-zinc-800">
            <div className="relative h-20 w-20 shrink-0 rounded-full overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-xl font-bold text-indigo-650 dark:text-indigo-400">
              {avatarPreview ? (
                <div 
                  className="absolute inset-0"
                  style={{
                    transform: `scale(${zoom / 100}) translate(${offsetX}px, ${offsetY}px)`,
                    transformOrigin: 'center center'
                  }}
                >
                  <img src={avatarPreview} alt="Preview" className="h-full w-full object-cover" />
                </div>
              ) : avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                fullName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) || "U"
              )}
            </div>
            <div className="flex flex-col items-center sm:items-start gap-2 w-full">
              <span className="text-sm font-bold text-zinc-900 dark:text-white">Profile Photo</span>
              <span className="text-xs text-zinc-400">PNG, JPG or WEBP formats. Max 2MB.</span>
              
              {/* Simple auto-cropper feedback */}
              {avatarFile && (
                <div className="mt-2 text-[10px] text-zinc-550 dark:text-zinc-450 font-bold bg-zinc-50 dark:bg-zinc-950/60 p-3 rounded-xl border border-zinc-200 dark:border-zinc-800">
                  ✓ Photo selected. Center crop will be automatically applied.
                </div>
              )}

              <div className="flex gap-2.5 mt-1.5">
                <label className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-bold text-zinc-700 shadow-xs hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer">
                  <Upload className="h-3.5 w-3.5" />
                  Select Image
                  <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                </label>
                {avatarFile && (
                  <button
                    onClick={confirmAvatarUpload}
                    disabled={uploadingAvatar}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-indigo-500 cursor-pointer disabled:opacity-50"
                  >
                    {uploadingAvatar ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                    Save Photo
                  </button>
                )}
                {avatarFile && (
                  <button
                    onClick={() => { 
                      setAvatarFile(null); 
                      setAvatarPreview(null); 
                      setZoom(100); 
                      setOffsetX(0); 
                      setOffsetY(0); 
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2 py-2 text-xs font-bold text-zinc-550 shadow-xs hover:bg-zinc-50 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <form onSubmit={handleSaveAccount} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-300 bg-white text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">Phone Number</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-300 bg-white text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">Email Address (Read-only)</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                <input
                  type="email"
                  disabled
                  value={email}
                  className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-200 bg-zinc-50 text-base text-zinc-500 dark:border-zinc-850 dark:bg-zinc-900 cursor-not-allowed"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingSection === "account"}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 cursor-pointer disabled:opacity-50"
              >
                {savingSection === "account" && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Details
              </button>
            </div>
          </form>
        </section>

        {/* Section 2: Profile Settings */}
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-indigo-500" />
            Candidate Profile
          </h2>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-300 bg-white text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    placeholder="e.g. San Francisco, USA"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">Education / Degree</label>
                <div className="relative">
                  <GraduationCap className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    placeholder="e.g. Bachelor of Science in Computer Science"
                    className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-300 bg-white text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Skills Tag Input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">Skills</label>
              <div className="border border-zinc-300 dark:border-zinc-800 rounded-xl p-3 bg-white dark:bg-zinc-950 min-h-[44px]">
                <div className="flex flex-wrap gap-2 mb-2">
                  {skills.map((skill, index) => (
                    <span 
                      key={index} 
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-750 text-xs font-bold dark:bg-indigo-950/40 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/60"
                    >
                      {skill}
                      <button 
                        type="button" 
                        onClick={() => handleRemoveSkill(skill)}
                        className="text-indigo-400 hover:text-indigo-650 focus:outline-hidden cursor-pointer"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <input
                  type="text"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={handleAddSkill}
                  placeholder="Type skill & press enter or comma"
                  className="w-full bg-transparent border-0 outline-hidden p-1 text-sm focus:ring-0 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">LinkedIn URL</label>
                <div className="relative">
                  <Link2 className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                  <input
                    type="url"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-300 bg-white text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">Portfolio / GitHub URL</label>
                <div className="relative">
                  <Globe className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                  <input
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-300 bg-white text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    placeholder="https://github.com/username"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingSection === "profile"}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 cursor-pointer disabled:opacity-50"
              >
                {savingSection === "profile" && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Profile
              </button>
            </div>
          </form>
        </section>

        {/* Section 3: Resume Management */}
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
            <FileText className="h-5 w-5 text-indigo-500" />
            Resume Management
          </h2>

          <div className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 shrink-0 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg flex items-center justify-center text-indigo-650 dark:text-indigo-400">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-zinc-850 dark:text-zinc-200">Current Resume Document</p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {resumeFile ? (
                    <span className="text-indigo-600 dark:text-indigo-400 font-semibold">New selection: {resumeFile.name}</span>
                  ) : resumeUrl ? (
                    resumeUrl.split("/").pop()
                  ) : (
                    "No resume currently uploaded."
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <label className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-bold text-zinc-700 shadow-xs hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer">
                <Upload className="h-4 w-4 text-blue-600" />
                <span className="text-blue-600 underline hover:text-blue-800 font-semibold cursor-pointer">Upload a file</span>
                <input type="file" accept="application/pdf" className="hidden" onChange={handleResumeChange} />
              </label>

              {resumeFile && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setResumeFile(null);
                      setResumeStatusMsg("");
                    }}
                    className="p-2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-800 rounded-lg transition-colors cursor-pointer"
                    title="Change / clear selected file"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <button
                    onClick={confirmResumeUpload}
                    disabled={uploadingResume}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-indigo-500 cursor-pointer disabled:opacity-50"
                  >
                    {uploadingResume ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Saving & Parsing...</span>
                      </>
                    ) : (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Save Resume</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          {resumeStatusMsg && (
            <div className="mt-4 flex items-center gap-2.5 text-xs text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/20 px-3.5 py-2.5 rounded-xl border border-indigo-100/30">
              <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0 text-indigo-600" />
              <span>{resumeStatusMsg}</span>
            </div>
          )}

          {resumeUploadSuccess && (
            <div className="mt-4 flex items-center gap-2.5 text-xs text-emerald-650 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20 px-3.5 py-2.5 rounded-xl border border-emerald-100/30">
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
              <span className="font-semibold">Upload Complete! Profile details updated successfully.</span>
            </div>
          )}
        </section>

        {/* Section 4: Preferences (Notifications & Privacy) */}
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
            <Bell className="h-5 w-5 text-indigo-500" />
            Preferences
          </h2>

          <div className="space-y-6">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-4">Email Notifications</h3>
              <div className="space-y-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyStatus}
                    onChange={(e) => setNotifyStatus(e.target.checked)}
                    className="h-4.5 w-4.5 rounded-sm border-zinc-300 text-indigo-600 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950"
                  />
                  <div>
                    <span className="text-sm font-bold text-zinc-850 dark:text-zinc-200 block">Application status updates</span>
                    <span className="text-xs text-zinc-500">Email me when my application state changes between Eligible or Unmet Criteria.</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyMatching}
                    onChange={(e) => setNotifyMatching(e.target.checked)}
                    className="h-4.5 w-4.5 rounded-sm border-zinc-300 text-indigo-600 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950"
                  />
                  <div>
                    <span className="text-sm font-bold text-zinc-850 dark:text-zinc-200 block">New matching jobs notifications</span>
                    <span className="text-xs text-zinc-500">Get notified when a new job meets my resume parsed skills and location filters.</span>
                  </div>
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-150 dark:border-zinc-800">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 mb-4">Privacy</h3>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profileVisible}
                  onChange={(e) => setProfileVisible(e.target.checked)}
                  className="h-4.5 w-4.5 rounded-sm border-zinc-300 text-indigo-600 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950"
                />
                <div>
                  <span className="text-sm font-bold text-zinc-850 dark:text-zinc-200 block">Make my profile visible to HR</span>
                  <span className="text-xs text-zinc-500">Allow verified recruiters to search my credentials and profile logs.</span>
                </div>
              </label>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleSavePreferences}
                disabled={savingSection === "preferences"}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 cursor-pointer disabled:opacity-50"
              >
                {savingSection === "preferences" && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Preferences
              </button>
            </div>
          </div>
        </section>

        {/* Section 5: Password & Security */}
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
            <Lock className="h-5 w-5 text-indigo-500" />
            Security
          </h2>

          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-300 bg-white text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">Confirm Password</label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-300 bg-white text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={updatingPassword}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 cursor-pointer disabled:opacity-50"
              >
                {updatingPassword && <Loader2 className="h-4 w-4 animate-spin" />}
                Change Password
              </button>
            </div>
          </form>
        </section>

        {/* Section 6: Danger Zone */}
        <section className="bg-red-50/20 dark:bg-red-950/10 border border-red-200 dark:border-red-950/40 rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-red-750 dark:text-red-400 mb-2 flex items-center gap-2">
            <Trash2 className="h-5 w-5" />
            Danger Zone
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6">
            Permanently delete your profile data, applications, active messages, and logins. This action is irreversible.
          </p>
          <button
            onClick={() => setShowDeleteModal(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-red-500 cursor-pointer"
          >
            Delete Account
          </button>
        </section>

      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 max-w-md w-full shadow-2xl animate-scale-up">
            <h3 className="text-lg font-bold text-zinc-950 dark:text-white mb-2">Delete Your Account?</h3>
            <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6">
              All credentials, applications history, matching stats, and resumes will be wiped.
              Type <strong className="text-red-650 font-bold">DELETE</strong> below to confirm.
            </p>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              className="block w-full min-h-[44px] px-4 rounded-xl border border-red-300 bg-white text-base focus:border-red-500 focus:ring-1 focus:ring-red-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white mb-6 text-center tracking-widest font-bold"
              placeholder="DELETE"
            />
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => { setShowDeleteModal(false); setDeleteConfirmText(""); }}
                className="px-4 py-2.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-sm font-bold text-zinc-700 cursor-pointer dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={deleteConfirmText !== "DELETE" || deletingAccount}
                className="px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-500 text-sm font-bold text-white cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
              >
                {deletingAccount && <Loader2 className="h-4 w-4 animate-spin" />}
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
