import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { callGroq, cleanJsonResponse } from "@/lib/groq";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { applicationId } = body;

    if (!applicationId) {
      return NextResponse.json({ error: "applicationId is required" }, { status: 400 });
    }

    // Fetch application details and job requirements
    const { data: app, error: appError } = await supabaseAdmin
      .from("applications")
      .select(`
        id,
        eligibility_status,
        parsed_data,
        ai_score,
        ai_explanation,
        jobs (
          title,
          description,
          min_experience,
          min_education,
          auto_generated_filters
        )
      `)
      .eq("id", applicationId)
      .single();

    if (appError || !app) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    const job: any = app.jobs;
    const candidateData: any = app.parsed_data || {};
    
    // Identify gaps
    const minExperience = job?.min_experience || 0;
    const minEducation = job?.min_education || "High School";
    const candidateExp = candidateData?.years_experience || 0;
    const candidateEdu = candidateData?.education || "High School";
    
    // Construct base rejection reason
    let reason = "Your profile did not align with the minimum requirements for this specific role.";
    if (app.eligibility_status === "rejected_initial") {
      const expGap = minExperience > candidateExp ? `Requires ${minExperience} years of experience (your profile shows ${candidateExp} years). ` : "";
      const eduGap = minEducation !== candidateEdu ? `Requires a ${minEducation} degree level. ` : "";
      reason = `Minimum base criteria unmet: ${expGap}${eduGap}`.trim();
    } else if (app.ai_explanation) {
      try {
        const parsedReport = JSON.parse(app.ai_explanation);
        reason = parsedReport.explanation || "AI screening determined that your profile did not sufficiently align with the candidate profile requested for this position.";
      } catch (_) {
        reason = app.ai_explanation;
      }
    }

    // Prepare Groq prompt
    const systemPrompt = `You are a career development coach and recruiting consultant. You must analyze the gap between the candidate's profile and the job requirements, and output 2-3 short, specific, encouraging, actionable recommendations for the candidate to improve their future chances. Do not use generic advice; be specific to their skills/experience gap.
    Format your response as a strict JSON object with this shape: { "recommendations": ["idea 1", "idea 2", ...] }. Do not include any explanation or markdown formatting outside the JSON block.`;

    const userPrompt = `Job Title: ${job?.title}
    Required Experience: ${minExperience} years
    Required Education: ${minEducation}
    Required Skills: ${JSON.stringify(job?.auto_generated_filters || [])}
    
    Candidate Experience: ${candidateExp} years
    Candidate Education: ${candidateEdu}
    Candidate Skills: ${JSON.stringify(candidateData?.skills || [])}`;

    let recommendations = [
      "Gain more targeted experience in this role's domain.",
      "Highlight additional technical project links on your resume.",
      "Consider pursuing relevant industry certifications."
    ];

    try {
      const rawResult = await callGroq(systemPrompt, userPrompt);
      const parsedResult = JSON.parse(cleanJsonResponse(rawResult));
      if (parsedResult.recommendations && Array.isArray(parsedResult.recommendations)) {
        recommendations = parsedResult.recommendations;
      }
    } catch (groqErr) {
      console.error("Failed to generate custom AI recommendations via Groq:", groqErr);
    }

    return NextResponse.json({
      reason,
      recommendations
    }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
