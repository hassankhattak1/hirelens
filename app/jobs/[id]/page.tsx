import type { Metadata } from "next";
import { INITIAL_JOBS } from "@/lib/mockData";
import JobDetails from "./JobDetails";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const job = INITIAL_JOBS.find((j) => j.id === id);
  return {
    title: job ? `${job.title} at ${job.company} - HireLens` : "Job Position - HireLens",
    description: job ? job.description.substring(0, 160) : "View details of this job opening on HireLens.",
  };
}

export default async function JobPage({ params }: Props) {
  const { id } = await params;
  const job = INITIAL_JOBS.find((j) => j.id === id);
  
  const initialJob = job
    ? {
        id: job.id,
        title: job.title,
        description: job.description,
        created_at: job.createdAt,
        hr_profiles: {
          company_name: job.company,
          company_website: "https://example.com",
        },
      }
    : null;

  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <JobDetails id={id} initialJob={initialJob} />
    </div>
  );
}
