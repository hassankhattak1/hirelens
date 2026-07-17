"use client";

import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Loader2, Building2, Globe, Phone, Mail, User, MapPin, Briefcase, CheckCircle2, AlertCircle } from "lucide-react";

interface HrProfileInputs {
  fullName: string;
  email: string;
  phoneNumber: string;
  companyName: string;
  companyWebsite: string;
  companySize?: string;
  industry?: string;
  companyAddress?: string;
}

export default function HrProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [checkingProfile, setCheckingProfile] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [profileId, setProfileId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<HrProfileInputs>();

  useEffect(() => {
    async function checkExistingProfile() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setErrorMsg("Please log in to complete your profile.");
          setCheckingProfile(false);
          return;
        }

        setUserId(user.id);
        setValue("email", user.email || "");

        // Fetch user metadata details
        const { data: userProfile } = await supabase
          .from("users")
          .select("full_name, phone")
          .eq("id", user.id)
          .maybeSingle();

        if (userProfile) {
          setValue("fullName", userProfile.full_name || "");
          setValue("phoneNumber", userProfile.phone || "");
        }

        // Check if user already has an HR profile row
        const { data: hrProfile } = await supabase
          .from("hr_profiles")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (hrProfile) {
          setProfileId(hrProfile.id);
          setValue("companyName", hrProfile.company_name || "");
          setValue("companyWebsite", hrProfile.company_website || "");
        }
      } catch (err: any) {
        console.error("Profile check failed:", err.message);
      } finally {
        setCheckingProfile(false);
      }
    }
    checkExistingProfile();
  }, [setValue]);

  const onSubmit = async (data: HrProfileInputs) => {
    if (!userId) {
      setErrorMsg("You must be logged in to submit profile details.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      // 1. Update full_name and phone number in users table
      const { error: userError } = await supabase
        .from("users")
        .update({
          full_name: data.fullName,
          phone: data.phoneNumber,
        })
        .eq("id", userId);

      if (userError) {
        throw new Error(userError.message || "Failed to update user profile information.");
      }

      // 2. Upsert HR profile row (UI-only extra fields skipped as no jsonb column exists on public.hr_profiles)
      const { error: hrError } = await supabase
        .from("hr_profiles")
        .upsert({
          id: profileId || undefined,
          user_id: userId,
          company_name: data.companyName,
          company_website: data.companyWebsite || null,
        });

      if (hrError) {
        throw new Error(hrError.message || "Failed to save company profile.");
      }

      setSuccessMsg("HR Profile updated successfully!");
      setTimeout(() => {
        router.push("/dashboard/hr");
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred while saving profile details.");
    } finally {
      setLoading(false);
    }
  };

  if (checkingProfile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-3xl rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 sm:p-10">
        <div className="text-center mb-8 border-b border-zinc-150 pb-6 dark:border-zinc-800">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-650 dark:bg-indigo-950/40 dark:text-indigo-400 mb-4">
            <Building2 className="h-6 w-6" />
          </div>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
            HR Profile Setup
          </h2>
          <p className="mt-2 text-sm text-zinc-550 dark:text-zinc-400">
            Tell us about yourself and your organization.
          </p>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700 dark:bg-red-950/30 dark:text-red-400 flex items-start gap-3 mb-6">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-450 flex items-start gap-3 mb-6">
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Section: Personal Information */}
          <div className="space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 border-b border-zinc-100 pb-2 dark:border-zinc-800">
              Personal Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Full Name */}
              <div>
                <label htmlFor="fullName" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <User className="h-4 w-4 text-zinc-400" />
                  </div>
                  <input
                    id="fullName"
                    type="text"
                    className="block w-full rounded-lg border border-zinc-300 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    placeholder="Alex Johnson"
                    disabled={loading || !userId}
                    {...register("fullName", { required: "Full name is required" })}
                  />
                </div>
                {errors.fullName && (
                  <p className="mt-1 text-xs text-red-500">{errors.fullName.message}</p>
                )}
              </div>

              {/* Email Address */}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Mail className="h-4 w-4 text-zinc-400" />
                  </div>
                  <input
                    id="email"
                    type="email"
                    className="block w-full rounded-lg border border-zinc-300 bg-zinc-50 min-h-[44px] py-2.5 pl-10 pr-3 text-base text-zinc-500 dark:border-zinc-800 dark:bg-zinc-800 dark:text-zinc-450 cursor-not-allowed"
                    readOnly
                    disabled
                    {...register("email")}
                  />
                </div>
              </div>

              {/* Phone Number */}
              <div>
                <label htmlFor="phoneNumber" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Contact Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Phone className="h-4 w-4 text-zinc-400" />
                  </div>
                  <input
                    id="phoneNumber"
                    type="tel"
                    className="block w-full rounded-lg border border-zinc-300 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    placeholder="+1 (555) 000-0000"
                    disabled={loading || !userId}
                    {...register("phoneNumber", { required: "Phone number is required" })}
                  />
                </div>
                {errors.phoneNumber && (
                  <p className="mt-1 text-xs text-red-500">{errors.phoneNumber.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Section: Company Information */}
          <div className="space-y-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 border-b border-zinc-100 pb-2 dark:border-zinc-800">
              Company Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Company Name */}
              <div>
                <label htmlFor="companyName" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Company Name <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Building2 className="h-4 w-4 text-zinc-400" />
                  </div>
                  <input
                    id="companyName"
                    type="text"
                    className="block w-full rounded-lg border border-zinc-300 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    placeholder="Acme Corp"
                    disabled={loading || !userId}
                    {...register("companyName", { required: "Company name is required" })}
                  />
                </div>
                {errors.companyName && (
                  <p className="mt-1 text-xs text-red-500">{errors.companyName.message}</p>
                )}
              </div>

              {/* Company Website */}
              <div>
                <label htmlFor="companyWebsite" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Company Website
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Globe className="h-4 w-4 text-zinc-400" />
                  </div>
                  <input
                    id="companyWebsite"
                    type="text"
                    className="block w-full rounded-lg border border-zinc-300 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base placeholder-zinc-450 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    placeholder="https://acme.com"
                    disabled={loading || !userId}
                    {...register("companyWebsite", {
                      pattern: {
                        value: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/,
                        message: "Please enter a valid URL format",
                      },
                    })}
                  />
                </div>
                {errors.companyWebsite && (
                  <p className="mt-1 text-xs text-red-500">{errors.companyWebsite.message}</p>
                )}
              </div>

              {/* Company Size */}
              <div>
                <label htmlFor="companySize" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Company Size
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <User className="h-4 w-4 text-zinc-400" />
                  </div>
                  <select
                    id="companySize"
                    className="block w-full rounded-lg border border-zinc-300 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    disabled={loading || !userId}
                    {...register("companySize")}
                  >
                    <option value="">Select size...</option>
                    <option value="1-10">1-10 employees</option>
                    <option value="11-50">11-50 employees</option>
                    <option value="51-200">51-200 employees</option>
                    <option value="201-500">201-500 employees</option>
                    <option value="500+">500+ employees</option>
                  </select>
                </div>
              </div>

              {/* Industry */}
              <div>
                <label htmlFor="industry" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Industry / Sector
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Briefcase className="h-4 w-4 text-zinc-400" />
                  </div>
                  <select
                    id="industry"
                    className="block w-full rounded-lg border border-zinc-300 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    disabled={loading || !userId}
                    {...register("industry")}
                  >
                    <option value="">Select sector...</option>
                    <option value="Technology">Technology</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Finance">Finance</option>
                    <option value="Retail">Retail</option>
                    <option value="Education">Education</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Address */}
              <div className="md:col-span-2">
                <label htmlFor="companyAddress" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Company Address / Location
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <MapPin className="h-4 w-4 text-zinc-400" />
                  </div>
                  <input
                    id="companyAddress"
                    type="text"
                    className="block w-full rounded-lg border border-zinc-300 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    placeholder="123 Science Park Drive, Boston, USA"
                    disabled={loading || !userId}
                    {...register("companyAddress")}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Action */}
          <div className="border-t border-zinc-150 pt-6 dark:border-zinc-800 flex justify-end">
            <button
              type="submit"
              disabled={loading || !userId}
              className="flex w-full md:w-auto min-w-[200px] items-center justify-center gap-2 rounded-xl bg-indigo-600 min-h-[44px] py-2.5 px-6 text-base font-semibold text-white shadow-md hover:bg-indigo-550 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving profile...
                </>
              ) : (
                "Save Profile & Continue"
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
