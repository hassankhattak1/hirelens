import type { MetadataRoute } from "next";
import { INITIAL_JOBS } from "@/lib/mockData";
import { supabaseAdmin } from "@/lib/supabase";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://hirelens.co";

  // Static routes
  const routes = ["", "/jobs", "/login", "/signup"].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1.0 : 0.8,
  }));

  // Fetch dynamic job routes
  let jobRoutes: any[] = [];
  try {
    const { data: jobs } = await supabaseAdmin
      .from("jobs")
      .select("id, created_at")
      .limit(100);

    if (jobs && jobs.length > 0) {
      jobRoutes = jobs.map((job) => ({
        url: `${baseUrl}/jobs/${job.id}`,
        lastModified: job.created_at ? new Date(job.created_at) : new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.6,
      }));
    }
  } catch (error) {
    // Fail silently in build environments
  }

  // Fallback to mock data if DB failed or returned empty
  if (jobRoutes.length === 0) {
    jobRoutes = INITIAL_JOBS.map((job) => ({
      url: `${baseUrl}/jobs/${job.id}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));
  }

  return [...routes, ...jobRoutes];
}
