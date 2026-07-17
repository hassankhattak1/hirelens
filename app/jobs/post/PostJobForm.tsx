"use client";

import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Briefcase, AlertCircle, Loader2, ArrowLeft } from "lucide-react";
import Link from "next/link";

interface PostJobInputs {
  title: string;
  company_name: string;
  description: string;
  location: string;
  salary: string;
  created_at: string;
  expiration_days: string;
}

export default function PostJobForm() {
  const router = useRouter();
  const [unauthorized, setUnauthorized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hrProfileId, setHrProfileId] = useState<string | null>(null);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        setUnauthorized(true);
        setMounted(true);
        return;
      }

      const { data: profile } = await supabase
        .from("users")
        .select("role")
        .eq("id", authUser.id)
        .single();

      if (!profile || profile.role !== "hr") {
        setUnauthorized(true);
        setMounted(true);
        return;
      }

      // In the SQL schema, jobs.hr_id references users.id directly
      setHrProfileId(authUser.id);

      setMounted(true);
    };

    checkUser();
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PostJobInputs>();

  const onSubmit = async (data: PostJobInputs) => {
    if (!hrProfileId) {
      alert("Recruiter profile ID could not be loaded.");
      return;
    }
    
    setLoading(true);
    try {
      const expDays = parseInt(data.expiration_days, 10) || 30;
      const baseDate = data.created_at ? new Date(data.created_at) : new Date();
      const deadlineDate = new Date(baseDate.getTime() + expDays * 24 * 60 * 60 * 1000);
      const deadlineStr = deadlineDate.toISOString().split("T")[0];

      // Create job listing via backend API
      const res = await fetch("/api/jobs/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          hrId: hrProfileId,
          title: data.title,
          company_name: data.company_name,
          description: data.description,
          location: data.location || "",
          salary: data.salary || "",
          created_at: data.created_at || baseDate.toISOString(),
          deadline: deadlineStr,
        }),
      });

      const resJson = await res.json();

      if (!res.ok) {
        alert(resJson.error || "Failed to post job listing.");
        setLoading(false);
        return;
      }

      router.push("/dashboard/hr");
    } catch (err: any) {
      console.error(err);
      alert("An unexpected error occurred while posting the job.");
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return (
      <div className="flex-1 flex items-center justify-center p-12 bg-zinc-50 dark:bg-zinc-950">
        <span className="text-sm text-zinc-500">Loading form...</span>
      </div>
    );
  }

  if (unauthorized) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
        <h3 className="mt-4 text-lg font-bold text-zinc-900 dark:text-white">Unauthorized Access</h3>
        <p className="mt-2 text-sm text-zinc-500">You must be signed in as an HR Recruiter to post a new job.</p>
        <div className="mt-6 flex justify-center gap-4">
          <Link
            href="/login"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500"
          >
            Sign In
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl space-y-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-950 sm:p-10">
      <div>
        <Link
          href="/dashboard/hr"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300 mb-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Dashboard
        </Link>
        <h2 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Post a New Position
        </h2>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Create a detailed job listing to find your next great hire. Filters and moderation are computed automatically.
        </p>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        <div className="space-y-6">
          {/* Job Title */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Job Title
            </label>
            <input
              id="title"
              type="text"
              className="mt-1 block w-full rounded-xl border border-zinc-300 bg-white dark:bg-white text-zinc-900 dark:text-zinc-900 min-h-[44px] py-2.5 px-3 text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              placeholder="e.g. Senior React Developer"
              {...register("title", { required: "Job title is required" })}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>
            )}
          </div>

          {/* Company Name */}
          <div>
            <label htmlFor="company_name" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Company Name
            </label>
            <input
              id="company_name"
              type="text"
              placeholder="e.g. Hassan Khattak's Company"
              className="mt-1 block w-full rounded-xl border border-zinc-300 bg-white dark:bg-white text-zinc-900 dark:text-zinc-900 min-h-[44px] py-2.5 px-3 text-base placeholder-zinc-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              {...register("company_name", { required: "Company Name is required" })}
            />
            {errors.company_name && (
              <p className="mt-1 text-xs text-red-500">{errors.company_name.message}</p>
            )}
          </div>

          {/* Job Meta Fields (Location, Salary, Date Posted, Expiration Period) */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-4">
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Location
              </label>
              <input
                id="location"
                type="text"
                placeholder="e.g. Remote, San Francisco"
                className="mt-1 block w-full rounded-xl border border-zinc-300 bg-white dark:bg-white text-zinc-900 dark:text-zinc-900 min-h-[44px] py-2.5 px-3 text-base placeholder-zinc-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                {...register("location", { required: "Location is required" })}
              />
              {errors.location && (
                <p className="mt-1 text-xs text-red-500">{errors.location.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="salary" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Salary
              </label>
              <input
                id="salary"
                type="text"
                placeholder="e.g. $90k - $120k, Competitive"
                className="mt-1 block w-full rounded-xl border border-zinc-300 bg-white dark:bg-white text-zinc-900 dark:text-zinc-900 min-h-[44px] py-2.5 px-3 text-base placeholder-zinc-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                {...register("salary", { required: "Salary is required" })}
              />
              {errors.salary && (
                <p className="mt-1 text-xs text-red-500">{errors.salary.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="created_at" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Date Posted
              </label>
              <input
                id="created_at"
                type="date"
                defaultValue={new Date().toISOString().split("T")[0]}
                className="mt-1 block w-full rounded-xl border border-zinc-300 bg-white dark:bg-white text-zinc-900 dark:text-zinc-900 min-h-[44px] py-2.5 px-3 text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                {...register("created_at", { required: "Date Posted is required" })}
              />
              {errors.created_at && (
                <p className="mt-1 text-xs text-red-500">{errors.created_at.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="expiration_days" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                Expiration (Days)
              </label>
              <select
                id="expiration_days"
                defaultValue="30"
                className="mt-1 block w-full rounded-xl border border-zinc-300 bg-white dark:bg-white text-zinc-900 dark:text-zinc-900 min-h-[44px] py-2.5 px-3 text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                {...register("expiration_days", { required: "Expiration period is required" })}
              >
                <option value="7">7 Days</option>
                <option value="14">14 Days</option>
                <option value="30">30 Days</option>
                <option value="60">60 Days</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Job Description (includes skills, required experience, and education levels)
            </label>
            <textarea
              id="description"
              rows={8}
              className="mt-1 block w-full rounded-xl border border-zinc-350 bg-white dark:bg-white text-zinc-900 dark:text-zinc-900 py-2.5 px-3 text-base placeholder-zinc-450 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-700"
              placeholder="Outline the responsibilities, required skills (e.g. React, TypeScript), minimum experience years (e.g. 3 years), minimum education requirements, and benefits..."
              {...register("description", { required: "Job description is required" })}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>
            )}
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-8 min-h-[44px] text-base font-semibold text-white shadow-md hover:bg-indigo-500 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 transition-all cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Publishing Listing...
              </>
            ) : (
              "Publish Listing"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
