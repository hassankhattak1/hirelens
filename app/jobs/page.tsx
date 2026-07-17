import type { Metadata } from "next";
import { Suspense } from "react";
import JobList from "./JobList";

export const metadata: Metadata = {
  title: "Open Job Positions - HireLens",
  description: "Browse the latest career opportunities. Apply to startups and tech companies today.",
};

export default function JobsPage() {
  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <Suspense fallback={
        <div className="w-full max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <div className="md:flex md:items-center md:justify-between mb-10">
            <div className="min-w-0 flex-1">
              <div className="h-8 bg-zinc-200 dark:bg-zinc-800 rounded w-1/3 mb-2 animate-pulse" />
              <div className="h-4 bg-zinc-200 dark:bg-zinc-800 rounded w-1/2 animate-pulse" />
            </div>
          </div>
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 bg-zinc-100 dark:bg-zinc-900 rounded-lg animate-pulse" />
            ))}
          </div>
        </div>
      }>
        <JobList />
      </Suspense>
    </div>
  );
}
