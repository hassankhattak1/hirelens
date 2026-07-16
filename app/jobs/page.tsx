import type { Metadata } from "next";
import JobList from "./JobList";

export const metadata: Metadata = {
  title: "Open Job Positions - HireLens",
  description: "Browse the latest career opportunities. Apply to startups and tech companies today.",
};

export default function JobsPage() {
  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <JobList />
    </div>
  );
}
