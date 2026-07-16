import type { Metadata } from "next";
import { INITIAL_JOBS } from "@/lib/mockData";
import ApplyForm from "./ApplyForm";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const job = INITIAL_JOBS.find((j) => j.id === id);
  return {
    title: job ? `Apply for ${job.title} at ${job.company} - HireLens` : "Apply for Job - HireLens",
    description: job ? `Submit your application for the ${job.title} position at ${job.company}.` : "Apply for this open job listing on HireLens.",
  };
}

export default async function ApplyPage({ params }: Props) {
  const { id } = await params;
  const initialJob = INITIAL_JOBS.find((j) => j.id === id) || null;

  return (
    <div className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-zinc-50 dark:bg-zinc-950">
      <ApplyForm id={id} initialJob={initialJob} />
    </div>
  );
}
