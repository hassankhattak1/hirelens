import type { Metadata } from "next";
import PostJobForm from "./PostJobForm";

export const metadata: Metadata = {
  title: "Create Job Listing - HireLens",
  description: "Publish a new job listing on HireLens. Describe requirements, salary ranges, and attract top candidates.",
};

export default function PostJobPage() {
  return (
    <div className="flex flex-1 items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-zinc-50 dark:bg-zinc-950">
      <PostJobForm />
    </div>
  );
}
