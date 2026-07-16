import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { callGroq, cleanJsonResponse } from "@/lib/groq";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { jobId, jobSeekerId, resumeUrl, parsedData, resumeText } = body;

    if (!jobId || !jobSeekerId || !resumeUrl || !parsedData) {
      return NextResponse.json(
        { error: "Missing required fields (jobId, jobSeekerId, resumeUrl, parsedData)" },
        { status: 450 }
      );
    }

    const { years_experience = 0, education = "High School", skills = [] } = parsedData;

    // Fetch the job's full details
    const { data: job, error: jobError } = await supabaseAdmin
      .from("jobs")
      .select("title, description, min_experience, min_education, auto_generated_filters")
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
      : ((rawFilters && typeof rawFilters === "object" && Array.isArray((rawFilters as any).skills))
          ? (rawFilters as any).skills
          : []);

    let eligibility_status: "eligible" | "rejected_initial" = "rejected_initial";
    let match_score = 0;
    let ai_explanation = "Could not evaluate";

    // 1. Construct LLM inputs
    const jobRequirements = `
Job Title: ${job.title}
Job Description: ${job.description}
Required Skills: ${jobFilters.join(", ")}
Required Experience: ${minExperience} years
Required Education: ${minEducation}
`;

    const candidateProfile = `
Candidate Experience: ${years_experience} years
Candidate Education: ${education}
Candidate Skills: ${skills.join(", ")}
Candidate Raw Resume Text Context:
${resumeText || "No raw resume text available"}
`;

    const systemPrompt = `You are a strict, fair recruiting screener. Evaluate this candidate's complete resume profile against the complete job requirements. Consider skills alignment, relevant experience (years AND field relevance), education fit, and overall domain/industry match. Score holistically as a single overall match percentage from 0-100, where 100 means a perfect match and 0 means completely unrelated. Be strict about field/domain mismatch (e.g. a marketing resume for a software engineering role should score very low, and vice versa), but be fair and comprehensive in recognizing genuine relevant experience even if exact keywords differ. Return ONLY valid JSON: { "match_percentage": number, "summary": string (2-3 sentences explaining the score) }`;

    const userPrompt = `
### JOB REQUIREMENTS
${jobRequirements}

### CANDIDATE RESUME PROFILE
${candidateProfile}
`;

    // 2. Perform holistic evaluation using Groq
    try {
      const llmResult = await callGroq(systemPrompt, userPrompt);
      const cleanedJson = cleanJsonResponse(llmResult);
      const evaluation = JSON.parse(cleanedJson);

      match_score = typeof evaluation.match_percentage === "number" ? evaluation.match_percentage : 0;
      ai_explanation = evaluation.summary || "No summary provided";
    } catch (evalError) {
      console.error("AI application evaluation failed:", evalError);
      match_score = 0;
      ai_explanation = "Evaluation failed due to LLM error.";
    }

    // 3. Set eligibility based solely on 50% match score threshold
    if (match_score >= 50) {
      eligibility_status = "eligible";
    } else {
      eligibility_status = "rejected_initial";
    }

    // Insert application
    const { data: application, error: appError } = await supabaseAdmin
      .from("applications")
      .insert({
        job_id: jobId,
        job_seeker_id: jobSeekerId,
        resume_url: resumeUrl,
        parsed_data: parsedData,
        eligibility_status,
        match_score,
        ai_score: null,
        ai_explanation,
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
