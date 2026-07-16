"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { MapPin, Calendar, DollarSign, Briefcase, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

interface Job {
  id: string;
  title: string;
  description: string;
  created_at: string;
  auto_generated_filters?: {
    location?: string;
    salary?: string;
    created_at?: string;
    company_name?: string;
  } | null;
  users?: {
    full_name: string;
    hr_profiles?: {
      company_name: string;
      company_website: string;
    }[] | null;
  } | null;
}

interface JobDetailsProps {
  id: string;
  initialJob?: Job | null;
}

function JobDetailsSkeleton() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 animate-pulse">
      <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-20 mb-8" />
      <div className="rounded-2xl border border-zinc-200/85 bg-white/60 dark:border-zinc-800/80 dark:bg-zinc-900/60 p-6 sm:p-8">
        <div className="border-b border-zinc-150 pb-6 dark:border-zinc-800">
          <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-16 mb-4" />
          <div className="h-8 bg-zinc-250 dark:bg-zinc-700 rounded w-2/3 mb-2" />
          <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-1/3 mb-6" />
          <div className="flex gap-4">
            <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-24" />
            <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-24" />
            <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-24" />
          </div>
        </div>
        <div className="py-8 space-y-4">
          <div className="h-4 bg-zinc-250 dark:bg-zinc-750 rounded w-32 mb-2" />
          <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-full" />
          <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-5/6" />
          <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-full" />
        </div>
        <div className="border-t border-zinc-150 pt-6 dark:border-zinc-800 flex justify-between items-center">
          <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-1/3" />
          <div className="h-10 bg-zinc-200 dark:bg-zinc-800 rounded w-28" />
        </div>
      </div>
    </div>
  );
}

export default function JobDetails({ id, initialJob }: JobDetailsProps) {
  const [job, setJob] = useState<Job | null>(initialJob || null);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(!initialJob);

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        const res = await fetch(`/api/jobs/${id}`);
        if (res.ok) {
          const data = await res.json();
          setJob(data);
        }
      } catch (err) {
        console.error("Failed to load job details:", err);
      } finally {
        setLoading(false);
      }
    };

    const fetchUserRole = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        const { data: profile } = await supabase
          .from("users")
          .select("role")
          .eq("id", authUser.id)
          .single();
        if (profile) {
          setUserRole(profile.role);
        }
      } else {
        setUserRole(null);
      }
    };

    if (!job) {
      fetchJobDetails();
    }
    fetchUserRole();
  }, [id, job]);

  if (loading) {
    return <JobDetailsSkeleton />;
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <Briefcase className="mx-auto h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-white">Job not found</h3>
        <p className="mt-2 text-sm text-zinc-550">The position you are looking for might have been filled or removed.</p>
        <div className="mt-6">
          <Link href="/jobs" className="text-sm font-semibold text-indigo-650 hover:text-indigo-550">
            Back to job listings
          </Link>
        </div>
      </div>
    );
  }

  // Schema.org JobPosting Structured Data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    "title": job.title,
    "description": job.description,
    "datePosted": job.created_at || new Date().toISOString(),
    "employmentType": "FULL_TIME",
    "hiringOrganization": {
      "@type": "Organization",
      "name": job.users?.hr_profiles?.[0]?.company_name || job.users?.full_name || "HireLens Employer",
      "sameAs": job.users?.hr_profiles?.[0]?.company_website || "https://hirelens.co"
    },
    "jobLocation": {
      "@type": "Place",
      "address": {
        "@type": "PostalAddress",
        "addressLocality": "Remote",
        "addressCountry": "US"
      }
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Back link */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Link
          href="/jobs"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300 mb-8 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Jobs
        </Link>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        className="rounded-2xl border border-zinc-200 bg-white/60 backdrop-blur-md p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/60 sm:p-8"
      >
        {/* Header */}
        <div className="border-b border-zinc-150 pb-6 dark:border-zinc-800">
          <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-750 ring-1 ring-indigo-700/10 ring-inset dark:bg-indigo-950/30 dark:text-indigo-400 dark:ring-indigo-500/20">
            {job.auto_generated_filters?.location || "Remote"}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white sm:text-4xl">
            {job.title}
          </h1>
          <p className="mt-2 text-lg font-semibold text-indigo-650 dark:text-indigo-400">
            {job.auto_generated_filters?.company_name || (Array.isArray(job.users?.hr_profiles) ? job.users?.hr_profiles[0] : job.users?.hr_profiles)?.company_name || job.users?.full_name || "HireLens Employer"}
          </p>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-550 dark:text-zinc-405">
            <span className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-zinc-400" />
              {job.auto_generated_filters?.location || "Remote"}
            </span>
            <span className="flex items-center gap-1.5">
              <DollarSign className="h-4 w-4 text-zinc-400" />
              {job.auto_generated_filters?.salary || "Competitive"}
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-zinc-400" />
              Posted on {job.auto_generated_filters?.created_at || (job.created_at ? job.created_at.split("T")[0] : "")}
            </span>
          </div>
        </div>

        {/* Description */}
        <div className="py-8">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-4">Job Description</h2>
          <div className="prose dark:prose-invert max-w-none text-zinc-650 dark:text-zinc-350 space-y-4 whitespace-pre-line leading-relaxed">
            {job.description}
          </div>
        </div>

        {/* Footer actions */}
        <div className="border-t border-zinc-150 pt-6 dark:border-zinc-800 flex items-center justify-between gap-4 flex-wrap">
          <div className="text-xs text-zinc-500 dark:text-zinc-400">
            {userRole === "hr" ? (
              <span>Logged in as HR. Postings can be managed on your dashboard.</span>
            ) : userRole === null ? (
              <span>Sign in as a Job Seeker to apply for this position.</span>
            ) : null}
          </div>

          <div>
            {userRole === "hr" ? (
              <button
                disabled
                className="rounded-xl bg-zinc-100 px-6 py-3.5 text-sm font-semibold text-zinc-400 cursor-not-allowed dark:bg-zinc-800 dark:text-zinc-650"
              >
                Apply (HR Role)
              </button>
            ) : userRole === "job_seeker" ? (
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href={`/jobs/${job.id}/apply`}
                  className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-650 to-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-all"
                >
                  Apply Now
                </Link>
              </motion.div>
            ) : (
              <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}>
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-indigo-650 to-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-all"
                >
                  Sign In to Apply
                </Link>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
