import { supabaseAdmin } from "@/lib/supabase";
import ApplyForm from "./ApplyForm";
import { notFound } from "next/navigation";

interface PageParams {
  params: Promise<{ jobId: string }>;
}

export default async function ApplyPage({ params }: PageParams) {
  const { jobId } = await params;

  if (!jobId) {
    notFound();
  }

  // Fetch job details for display (title, description)
  const { data: job, error } = await supabaseAdmin
    .from("jobs")
    .select("title, description")
    .eq("id", jobId)
    .single();

  if (error || !job) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <ApplyForm jobId={jobId} jobTitle={job.title} />
      </div>
    </main>
  );
}
