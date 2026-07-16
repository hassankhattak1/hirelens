import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

const EDUCATION_RANKS: Record<string, number> = {
  "High School": 1,
  "Bachelors": 2,
  "Masters": 3,
  "PhD": 4,
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { jobId, jobSeekerId, resumeUrl, parsedData } = body;

    if (!jobId || !jobSeekerId || !resumeUrl || !parsedData) {
      return NextResponse.json(
        { error: "Missing required fields (jobId, jobSeekerId, resumeUrl, parsedData)" },
        { status: 450 }
      );
    }

    const { years_experience = 0, education = "High School", skills = [] } = parsedData;

    // Fetch the job's minimum criteria
    const { data: job, error: jobError } = await supabaseAdmin
      .from("jobs")
      .select("min_experience, min_education, auto_generated_filters")
      .eq("id", jobId)
      .single();

    if (jobError || !job) {
      return NextResponse.json(
        { error: jobError?.message || "Job listing not found" },
        { status: 404 }
      );
    }

    const minExperience = job.min_experience || 0;
    const minEducation = job.min_education || "High School";
    const rawFilters = job.auto_generated_filters;
    const jobFilters = Array.isArray(rawFilters)
      ? rawFilters
      : ((rawFilters && typeof rawFilters === 'object' && Array.isArray((rawFilters as any).skills))
          ? (rawFilters as any).skills
          : []);

    let eligibility_status: "eligible" | "rejected_initial";
    let match_score = 0;
    let parsedDataToSave = { ...parsedData };

    if (!parsedData.skills || !Array.isArray(parsedData.skills) || parsedData.skills.length === 0) {
      match_score = 0;
      eligibility_status = "rejected_initial";
      parsedDataToSave = { ...parsedDataToSave, extraction_issue: true };
    } else {
      const jobFiltersSet = new Set(jobFilters.map((s: string) => s.toLowerCase().trim()));
      const seekerSkills = parsedData.skills;
      const uniqueSeekerSkills = new Set(seekerSkills.map((s: string) => s.toLowerCase().trim()));
      
      let skillOverlap = 0;
      for (const skill of uniqueSeekerSkills) {
        if (jobFiltersSet.has(skill)) {
          skillOverlap++;
        }
      }

      const jobRequiredCount = jobFilters.length;
      const skillOverlapPercent = jobRequiredCount > 0 ? skillOverlap / jobRequiredCount : 1;

      const reqEduRank = EDUCATION_RANKS[minEducation] || 1;
      const seekerEduRank = EDUCATION_RANKS[education] || 1;

      const meetsExperience = years_experience >= minExperience;
      const meetsEducation = seekerEduRank >= reqEduRank;
      const meetsSkills = skillOverlapPercent >= 0.3;

      if (meetsExperience && meetsEducation && meetsSkills) {
        eligibility_status = "eligible";
      } else {
        eligibility_status = "rejected_initial";
      }

      if (jobFilters.length > 0) {
        const seekerSkillsSet = new Set(skills.map((s: string) => s.toLowerCase().trim()));
        let overlapCount = 0;
        for (let i = 0; i < jobFilters.length; i++) {
          if (seekerSkillsSet.has(jobFilters[i].toLowerCase().trim())) {
            overlapCount++;
          }
        }
        match_score = parseFloat(((overlapCount / jobFilters.length) * 100).toFixed(1));
      } else {
        match_score = 100.0;
      }
    }

    // Insert application
    const { data: application, error: appError } = await supabaseAdmin
      .from("applications")
      .insert({
        job_id: jobId,
        job_seeker_id: jobSeekerId,
        resume_url: resumeUrl,
        parsed_data: parsedDataToSave,
        eligibility_status,
        match_score,
        ai_score: null,
        ai_explanation: null,
      })
      .select()
      .single();

    if (appError) {
      return NextResponse.json(
        { error: appError.message || "Failed to submit application" },
        { status: 500 }
      );
    }

    return NextResponse.json(application, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
