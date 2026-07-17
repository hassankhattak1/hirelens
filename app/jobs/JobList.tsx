"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { MapPin, Clock, DollarSign, ArrowRight, Briefcase } from "lucide-react";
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
    employmentType?: string;
  } | null;
  users?: {
    full_name: string;
    hr_profiles?: {
      company_name: string;
      company_website: string;
    }[] | null;
  } | null;
}

function JobListRowSkeleton() {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between py-4 px-2 border-b border-zinc-100 dark:border-zinc-800/60 animate-pulse">
      <div className="flex flex-col md:flex-row md:items-center md:gap-6 flex-1 min-w-0">
        <div className="min-w-0 md:w-1/3 pr-4">
          <div className="h-5 bg-zinc-200 dark:bg-zinc-800 rounded w-3/4 mb-2" />
          <div className="h-3.5 bg-zinc-200 dark:bg-zinc-800 rounded w-1/2" />
        </div>
        <div className="flex gap-4 mt-2 md:mt-0 md:w-1/3">
          <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-20" />
          <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-24" />
        </div>
        <div className="mt-2 md:mt-0 md:w-1/4">
          <div className="h-5 bg-zinc-200 dark:bg-zinc-800 rounded w-16" />
        </div>
      </div>
      <div className="mt-3 md:mt-0 flex-shrink-0 flex items-center justify-between md:justify-end gap-4 w-full md:w-auto">
        <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-16" />
        <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-24" />
      </div>
    </div>
  );
}

export default function JobList() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const pageParam = searchParams.get("page");
  const currentPage = pageParam ? parseInt(pageParam, 10) : 1;

  const [jobs, setJobs] = useState<Job[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/jobs/list?page=${currentPage}&pageSize=10`);
        if (res.ok) {
          const data = await res.json();
          setJobs(data.jobs || []);
          setTotalCount(data.totalCount || 0);
        }
      } catch (err) {
        console.error("Failed to load jobs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, [currentPage]);

  const totalPages = Math.ceil(totalCount / 10) || 1;

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`${pathname}?${params.toString()}`);
  };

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
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <JobListRowSkeleton key={i} />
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
        <>
          <motion.div 
            className="flex flex-col border-t border-zinc-200 dark:border-zinc-800/80"
            variants={listContainer}
            initial="initial"
            animate="animate"
          >
            {jobs.map((job) => (
              <motion.div
                key={job.id}
                variants={itemVariant}
                className="flex flex-col md:flex-row md:items-center justify-between py-4 px-2 hover:bg-zinc-150/40 dark:hover:bg-zinc-900/30 transition-colors border-b border-zinc-100 dark:border-zinc-800/60"
              >
                {/* Left & Middle Info */}
                <div className="flex flex-col md:flex-row md:items-center md:gap-6 flex-1 min-w-0">
                  {/* Title and Company */}
                  <div className="min-w-0 md:w-1/3 pr-4">
                    <h2 className="text-base md:text-lg font-bold text-zinc-900 dark:text-white truncate">
                      {job.title}
                    </h2>
                    <p className="text-sm font-semibold text-indigo-650 dark:text-indigo-400 truncate">
                      {job.auto_generated_filters?.company_name || (Array.isArray(job.users?.hr_profiles) ? job.users?.hr_profiles[0] : job.users?.hr_profiles)?.company_name || job.users?.full_name || "HireLens Employer"}
                    </p>
                  </div>

                  {/* Location and Salary */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 md:mt-0 text-xs md:text-sm text-zinc-500 dark:text-zinc-400 md:w-1/3">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 flex-shrink-0 text-zinc-400" />
                      {job.auto_generated_filters?.location || "Remote"}
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="h-3.5 w-3.5 flex-shrink-0 text-zinc-400" />
                      {job.auto_generated_filters?.salary || "Competitive"}
                    </span>
                  </div>

                  {/* Employment Type Badge */}
                  <div className="mt-2 md:mt-0 md:w-1/4">
                    <span className="inline-flex items-center rounded-md bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 text-xs font-medium text-indigo-705 dark:text-indigo-305 ring-1 ring-indigo-700/10 dark:ring-indigo-500/30">
                      {job.auto_generated_filters?.employmentType || "Full-time"}
                    </span>
                  </div>
                </div>

                {/* Right Action */}
                <div className="mt-3 md:mt-0 md:pl-4 flex-shrink-0 flex items-center justify-between md:justify-end gap-4">
                  {/* For mobile, show date here */}
                  <span className="flex items-center gap-1 text-xs text-zinc-400 md:hidden">
                    <Clock className="h-3 w-3" />
                    {job.auto_generated_filters?.created_at || (job.created_at ? job.created_at.split("T")[0] : "")}
                  </span>
                  
                  <div className="flex items-center gap-4">
                    <span className="hidden md:flex items-center gap-1 text-xs text-zinc-400">
                      <Clock className="h-3.5 w-3.5" />
                      {job.auto_generated_filters?.created_at || (job.created_at ? job.created_at.split("T")[0] : "")}
                    </span>
                    <Link
                      href={`/jobs/${job.id}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-650 hover:text-indigo-550 dark:text-indigo-400 dark:hover:text-indigo-300 transition-colors"
                    >
                      View Details
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800/80 pt-6">
              <div className="flex flex-1 justify-between sm:hidden">
                {currentPage > 1 ? (
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    className="relative inline-flex items-center rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-350 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  >
                    Previous
                  </button>
                ) : (
                  <div />
                )}
                {currentPage < totalPages ? (
                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    className="relative ml-3 inline-flex items-center rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-700 dark:text-zinc-350 hover:bg-zinc-50 dark:hover:bg-zinc-800"
                  >
                    Next
                  </button>
                ) : (
                  <div />
                )}
              </div>
              <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-zinc-750 dark:text-zinc-300">
                    Showing <span className="font-semibold text-zinc-900 dark:text-white">{(currentPage - 1) * 10 + 1}</span> to{" "}
                    <span className="font-semibold text-zinc-900 dark:text-white">
                      {Math.min(currentPage * 10, totalCount)}
                    </span>{" "}
                    of <span className="font-semibold text-zinc-900 dark:text-white">{totalCount}</span> results
                  </p>
                </div>
                <div>
                  <nav className="isolate inline-flex -space-x-px rounded-md shadow-xs bg-white dark:bg-zinc-900" aria-label="Pagination">
                    {currentPage > 1 && (
                      <button
                        onClick={() => handlePageChange(currentPage - 1)}
                        className="relative inline-flex items-center rounded-l-md px-2 py-2 text-zinc-400 ring-1 ring-inset ring-zinc-300 dark:ring-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 focus:z-20 focus:outline-offset-0"
                      >
                        <span className="sr-only">Previous</span>
                        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
                        </svg>
                      </button>
                    )}
                    {Array.from({ length: totalPages }).map((_, i) => {
                      const pageNumber = i + 1;
                      const isCurrent = pageNumber === currentPage;
                      return (
                        <button
                          key={pageNumber}
                          onClick={() => handlePageChange(pageNumber)}
                          aria-current={isCurrent ? "page" : undefined}
                          className={`relative inline-flex items-center px-4 py-2 text-sm font-semibold focus:z-20 ${
                            isCurrent
                              ? "z-10 bg-indigo-600 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                              : "text-zinc-900 dark:text-zinc-350 ring-1 ring-inset ring-zinc-300 dark:ring-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 focus:outline-offset-0"
                          }`}
                        >
                          {pageNumber}
                        </button>
                      );
                    })}
                    {currentPage < totalPages && (
                      <button
                        onClick={() => handlePageChange(currentPage + 1)}
                        className="relative inline-flex items-center rounded-r-md px-2 py-2 text-zinc-400 ring-1 ring-inset ring-zinc-300 dark:ring-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 focus:z-20 focus:outline-offset-0"
                      >
                        <span className="sr-only">Next</span>
                        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                          <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
                        </svg>
                      </button>
                    )}
                  </nav>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
