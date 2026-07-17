"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { 
  User, 
  Mail, 
  Phone, 
  Building2, 
  Globe, 
  Users, 
  Compass, 
  MapPin, 
  Link2, 
  Briefcase, 
  Target, 
  Bell, 
  Lock, 
  Trash2, 
  Upload, 
  Check, 
  AlertCircle, 
  Loader2, 
  X, 
  ArrowLeft
} from "lucide-react";

export default function HRSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [unauthorized, setUnauthorized] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [profileId, setProfileId] = useState<string | null>(null);

  // Form states - Account
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Form states - Company Profile
  const [companyName, setCompanyName] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  const [companySize, setCompanySize] = useState("");
  const [industry, setIndustry] = useState("");
  const [companyAddress, setCompanyAddress] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");

  // Form states - Job Posting Defaults
  const [defaultEmploymentType, setDefaultEmploymentType] = useState("Full-time");
  const [minMatchThreshold, setMinMatchThreshold] = useState<number>(50);

  // Form states - Notifications
  const [notifyCandidateApply, setNotifyCandidateApply] = useState(false);
  const [notifyDailySummary, setNotifyDailySummary] = useState(false);

  // Crop states
  const [zoom, setZoom] = useState(100);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);

  // Avatar states
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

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

        if (userError || !userData || userData.role !== "hr") {
          setUnauthorized(true);
          setLoading(false);
          return;
        }

        setFullName(userData.full_name || "");
        setPhone(userData.phone || "");

        // Fetch or create profile record
        const { data: profileData, error: profileError } = await supabase
          .from("hr_profiles")
          .select("*")
          .eq("user_id", authUser.id)
          .maybeSingle();

        if (profileData) {
          setProfileId(profileData.id);
          setCompanyName(profileData.company_name || "");
          setCompanyWebsite(profileData.company_website || "");
          setCompanySize(profileData.company_size || "");
          setIndustry(profileData.industry || "");
          setCompanyAddress(profileData.company_address || "");
          setLinkedinUrl(profileData.linkedin_url || "");
          setAvatarUrl(profileData.profile_picture_url || null);
          setDefaultEmploymentType(profileData.default_employment_type || "Full-time");
          setMinMatchThreshold(Number(profileData.min_match_threshold ?? 50));
          
          const prefs = profileData.notification_prefs || {};
          setNotifyCandidateApply(!!prefs.candidate_apply);
          setNotifyDailySummary(!!prefs.daily_summary);
        }
      } catch (err) {
        console.error("Error loading HR user settings:", err);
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

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSavingSection("company");
    try {
      const { data, error } = await supabase
        .from("hr_profiles")
        .upsert({
          id: profileId || undefined,
          user_id: userId,
          company_name: companyName,
          company_website: companyWebsite,
          company_size: companySize,
          industry,
          company_address: companyAddress,
          linkedin_url: linkedinUrl,
        })
        .select("id")
        .single();

      if (error) throw error;
      if (data) setProfileId(data.id);
      triggerToast("success", "Company profile saved successfully.");
    } catch (err: any) {
      triggerToast("error", err.message || "Failed to save company profile.");
    } finally {
      setSavingSection(null);
    }
  };

  const handleSaveDefaults = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSavingSection("defaults");
    try {
      const { data, error } = await supabase
        .from("hr_profiles")
        .upsert({
          id: profileId || undefined,
          user_id: userId,
          company_name: companyName || "My Company",
          default_employment_type: defaultEmploymentType,
          min_match_threshold: minMatchThreshold,
        })
        .select("id")
        .single();

      if (error) throw error;
      if (data) setProfileId(data.id);
      triggerToast("success", "Job posting defaults updated successfully.");
    } catch (err: any) {
      triggerToast("error", err.message || "Failed to save defaults.");
    } finally {
      setSavingSection(null);
    }
  };

  const handleSavePreferences = async () => {
    if (!userId) return;
    setSavingSection("preferences");
    try {
      const { data, error } = await supabase
        .from("hr_profiles")
        .upsert({
          id: profileId || undefined,
          user_id: userId,
          company_name: companyName || "My Company",
          notification_prefs: {
            candidate_apply: notifyCandidateApply,
            daily_summary: notifyDailySummary,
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
        .from("hr_profiles")
        .upsert({
          id: profileId || undefined,
          user_id: userId,
          company_name: companyName || "My Company",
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

      // Update saved_password in database
      const { error: dbErr } = await supabase
        .from("users")
        .update({ saved_password: newPassword })
        .eq("id", userId);
        
      if (dbErr) throw dbErr;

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

  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-655" />
      </div>
    );
  }

  if (unauthorized) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
        <h3 className="mt-4 text-lg font-bold text-zinc-900 dark:text-white">Unauthorized Access</h3>
        <p className="mt-2 text-sm text-zinc-500">You must be signed in as an HR Recruiter to access settings.</p>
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
      <Link href="/dashboard/hr" className="inline-flex items-center gap-1 text-sm font-bold text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300 mb-6">
        <ArrowLeft className="h-4 w-4" />
        Back to Dashboard
      </Link>

      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
          Recruiter Settings
        </h1>
        <p className="mt-2 text-sm text-zinc-550 dark:text-zinc-400">
          Manage your recruiter credentials, company profile details, and posting preferences.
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
        
        {/* Section 1: Recruiter Account */}
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
            <User className="h-5 w-5 text-indigo-500" />
            Recruiter Details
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
                fullName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) || "HR"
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

        {/* Section 2: Company Profile */}
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-indigo-500" />
            Company Profile
          </h2>

          <form onSubmit={handleSaveCompany} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">Company Name</label>
                <div className="relative">
                  <Building2 className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-300 bg-white text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    placeholder="Acme Corp"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">Company Website</label>
                <div className="relative">
                  <Globe className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                  <input
                    type="url"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                    className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-300 bg-white text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    placeholder="https://acme.com"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">Company Size</label>
                <div className="relative">
                  <Users className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                  <select
                    value={companySize}
                    onChange={(e) => setCompanySize(e.target.value)}
                    className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-300 bg-white text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  >
                    <option value="">Select size...</option>
                    <option value="1-10 employees">1-10 employees</option>
                    <option value="11-50 employees">11-50 employees</option>
                    <option value="51-200 employees">51-200 employees</option>
                    <option value="201-500 employees">201-500 employees</option>
                    <option value="500+ employees">500+ employees</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">Industry</label>
                <div className="relative">
                  <Compass className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-300 bg-white text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                    placeholder="e.g. Technology, Finance"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">Company Address</label>
              <div className="relative">
                <MapPin className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                <input
                  type="text"
                  value={companyAddress}
                  onChange={(e) => setCompanyAddress(e.target.value)}
                  className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-300 bg-white text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  placeholder="e.g. 123 Market St, San Francisco, CA"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">Company LinkedIn URL</label>
              <div className="relative">
                <Link2 className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                <input
                  type="url"
                  value={linkedinUrl}
                  onChange={(e) => setLinkedinUrl(e.target.value)}
                  className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-300 bg-white text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  placeholder="https://linkedin.com/company/username"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingSection === "company"}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 cursor-pointer disabled:opacity-50"
              >
                {savingSection === "company" && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Company Info
              </button>
            </div>
          </form>
        </section>

        {/* Section 3: Job Posting Defaults */}
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-zinc-900 dark:text-white mb-6 flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-indigo-500" />
            Job Posting Defaults
          </h2>

          <form onSubmit={handleSaveDefaults} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">Default Employment Type</label>
                <div className="relative">
                  <Briefcase className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                  <select
                    value={defaultEmploymentType}
                    onChange={(e) => setDefaultEmploymentType(e.target.value)}
                    className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-300 bg-white text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-zinc-550 dark:text-zinc-450 mb-1.5">Min Match Threshold (%)</label>
                <div className="relative">
                  <Target className="absolute left-3.5 top-3.5 h-4 w-4 text-zinc-400" />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    required
                    value={minMatchThreshold}
                    onChange={(e) => setMinMatchThreshold(Number(e.target.value))}
                    className="block w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-zinc-300 bg-white text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingSection === "defaults"}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 cursor-pointer disabled:opacity-50"
              >
                {savingSection === "defaults" && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Defaults
              </button>
            </div>
          </form>
        </section>

        {/* Section 4: Notifications Preferences */}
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
                    checked={notifyCandidateApply}
                    onChange={(e) => setNotifyCandidateApply(e.target.checked)}
                    className="h-4.5 w-4.5 rounded-sm border-zinc-300 text-indigo-600 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950"
                  />
                  <div>
                    <span className="text-sm font-bold text-zinc-850 dark:text-zinc-200 block">Candidate applications</span>
                    <span className="text-xs text-zinc-500">Email me instantly when a new job seeker submits an application.</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notifyDailySummary}
                    onChange={(e) => setNotifyDailySummary(e.target.checked)}
                    className="h-4.5 w-4.5 rounded-sm border-zinc-300 text-indigo-600 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950"
                  />
                  <div>
                    <span className="text-sm font-bold text-zinc-850 dark:text-zinc-200 block">Daily recruiter summary</span>
                    <span className="text-xs text-zinc-500">Receive a daily digest showing totals of incoming match scores and parsing logs.</span>
                  </div>
                </label>
              </div>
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



        {/* Section 6: Password & Security */}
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

        {/* Section 7: Danger Zone */}
        <section className="bg-red-50/20 dark:bg-red-950/10 border border-red-200 dark:border-red-950/40 rounded-2xl p-6 sm:p-8">
          <h2 className="text-lg font-bold text-red-750 dark:text-red-400 mb-2 flex items-center gap-2">
            <Trash2 className="h-5 w-5" />
            Danger Zone
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6">
            Permanently delete your profile data, active job listings, recruiter logs, and logins. This action is irreversible.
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
              All active job postings, match listings history, messages logs, and logins will be wiped.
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
