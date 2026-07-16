"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Calendar, Clock, DollarSign, ArrowRight, Briefcase } from "lucide-react";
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

function JobCardSkeleton() {
  return (
    <div className="flex flex-col justify-between rounded-2xl border border-zinc-200/85 bg-white/60 dark:border-zinc-800/80 dark:bg-zinc-900/60 p-6 shadow-xs animate-pulse">
      <div>
        <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-1/4 mb-3" />
        <div className="h-6 bg-zinc-250 dark:bg-zinc-700 rounded w-3/4 mb-2" />
        <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-1/2 mb-4" />
        <div className="space-y-2 mt-4">
          <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-full" />
          <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-5/6" />
        </div>
      </div>
      <div className="mt-6 border-t border-zinc-100 dark:border-zinc-850 pt-4 flex justify-between">
        <div className="flex gap-3">
          <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-12" />
          <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-16" />
        </div>
        <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-20" />
      </div>
    </div>
  );
}

export default function JobList() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await fetch("/api/jobs/list");
        if (res.ok) {
          const data = await res.json();
          setJobs(data);
        }
      } catch (err) {
        console.error("Failed to load jobs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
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
    initial: { opacity: 0, y: 20 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring", stiffness: 260, damping: 22 }
    },
    hover: {
      y: -4,
      scale: 1.015,
      borderColor: "rgba(99, 102, 241, 0.35)",
      boxShadow: "0 12px 20px -5px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.04)",
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 18
      }
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="md:flex md:items-center md:justify-between mb-10">
          <div className="min-w-0 flex-1">
            <div className="h-8 bg-zinc-200 dark:bg-zinc-800 rounded w-1/3 mb-2 animate-pulse" />
            <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-1/2 animate-pulse" />
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <JobCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
      {/* Header section */}
      <div className="md:flex md:items-center md:justify-between mb-10">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-extrabold leading-7 text-zinc-900 dark:text-white sm:text-4xl tracking-tight">
            Explore Careers
          </h1>
          <p className="mt-2 text-lg text-zinc-500 dark:text-zinc-400">
            Find the perfect opportunity matching your skill set and aspirations.
          </p>
        </div>
      </div>

      {jobs.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-zinc-250 p-12 text-center dark:border-zinc-800">
          <Briefcase className="mx-auto h-12 w-12 text-zinc-400" />
          <h3 className="mt-4 text-lg font-semibold text-zinc-900 dark:text-white">No jobs available</h3>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">Check back later or post a new job opening.</p>
        </div>
      ) : (
        <motion.div 
          className="grid gap-6 md:grid-cols-2"
          variants={listContainer}
          initial="initial"
          animate="animate"
        >
          {jobs.map((job) => (
            <motion.div
              key={job.id}
              variants={itemVariant}
              whileHover="hover"
              className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white/60 backdrop-blur-md p-6 shadow-xs dark:border-zinc-800 dark:bg-zinc-900/60 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-flex items-center rounded-md bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-705 ring-1 ring-indigo-700/10 ring-inset dark:bg-indigo-950/30 dark:text-indigo-400 dark:ring-indigo-500/20">
                      {job.auto_generated_filters?.location || "Remote"}
                    </span>
                    <h2 className="mt-2 text-xl font-bold text-zinc-900 dark:text-white">
                      {job.title}
                    </h2>
                    <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                      {job.auto_generated_filters?.company_name || (Array.isArray(job.users?.hr_profiles) ? job.users?.hr_profiles[0] : job.users?.hr_profiles)?.company_name || job.users?.full_name || "HireLens Employer"}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm text-zinc-650 line-clamp-3 dark:text-zinc-300 leading-relaxed">
                  {job.description}
                </p>
              </div>

              <div className="mt-6 border-t border-zinc-100 pt-4 dark:border-zinc-800">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      {job.auto_generated_filters?.location || "Remote"}
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="h-3.5 w-3.5" />
                      {job.auto_generated_filters?.salary || "Competitive"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {job.auto_generated_filters?.created_at || (job.created_at ? job.created_at.split("T")[0] : "")}
                    </span>
                  </div>

                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link
                      href={`/jobs/${job.id}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-550 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
                    >
                      View Details
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
