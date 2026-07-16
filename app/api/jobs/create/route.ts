import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

async function callGroq(systemPrompt: string, userContent: string) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY environment variable is not defined");
  }

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent },
      ],
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Groq API request failed: ${res.status} ${res.statusText} - ${errorText}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("Groq API returned an empty completion content");
  }

  return JSON.parse(content);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { 
      hrId, 
      title, 
      description,
      preAnalyzed,
      auto_generated_filters,
      min_experience,
      min_education,
      moderation_status,
      moderation_reason,
      // Extra fields to map into jsonb auto_generated_filters
      location,
      company_name,
      salary,
      created_at,
      employmentType,
      category,
      salaryMin,
      salaryMax,
      openings,
      deadline,
      keyResponsibilities
    } = body;

    if (!hrId || !title || !description) {
      return NextResponse.json(
        { error: "hrId, title, and description are required" },
        { status: 400 }
      );
    }

    let finalMinExperience = min_experience || 0;
    let finalMinEducation = min_education || "Bachelors";
    let finalModStatus = moderation_status || "approved";
    let finalModReason = moderation_reason || null;
    let skillsArray: string[] = [];

    if (preAnalyzed) {
      skillsArray = Array.isArray(auto_generated_filters) 
        ? auto_generated_filters 
        : (auto_generated_filters?.skills || []);
    } else {
      const filterPrompt = `You are an AI assistant that extracts structured filters from a job description. You must return a strict JSON object with this shape: { "filters": ["skill1", "skill2", ...], "min_experience": number | null, "min_education": string | null }. Do not include any other text, markdown block, or explanations.`;
      const moderationPrompt = `You are an AI content moderator. You must review the job description for hate speech, discrimination, offensive content, or inappropriate material. You must return a strict JSON object with this shape: { "status": "approved" | "rejected", "reason": "short explanation of rejection or null" }. Do not include any other text, markdown block, or explanations.`;

      const [filterRes, moderationRes] = await Promise.all([
        callGroq(filterPrompt, description),
        callGroq(moderationPrompt, description),
      ]);

      skillsArray = filterRes.filters || [];
      finalMinExperience = filterRes.min_experience !== null ? filterRes.min_experience : 0;
      finalMinEducation = filterRes.min_education || "Bachelors";
      finalModStatus = moderationRes.status || "approved";
      finalModReason = moderationRes.reason || null;
    }

    const responsibilitiesArray = keyResponsibilities
      ? (typeof keyResponsibilities === 'string'
          ? keyResponsibilities.split("\n").map((line: string) => line.trim()).filter(Boolean)
          : keyResponsibilities)
      : [];

    // Bundle all extra parameters into the auto_generated_filters jsonb column
    const mergedFilters = {
      skills: skillsArray,
      responsibilities: responsibilitiesArray,
      employmentType: employmentType || "Full-time",
      location: location || "",
      salary: salary || "",
      company_name: company_name || "",
      category: category || "Other",
      salaryMin: salaryMin || null,
      salaryMax: salaryMax || null,
      openings: openings || null,
      deadline: deadline || null,
    };

    const { data: job, error: dbError } = await supabaseAdmin
      .from("jobs")
      .insert({
        hr_id: hrId,
        title,
        description,
        auto_generated_filters: mergedFilters,
        min_experience: finalMinExperience,
        min_education: finalMinEducation,
        status: "open",
        moderation_status: finalModStatus,
        moderation_reason: finalModReason,
        created_at: created_at || new Date().toISOString(),
      })
      .select()
      .single();

    if (dbError) {
      return NextResponse.json(
        { error: dbError.message || "Failed to save job listing to database" },
        { status: 500 }
      );
    }

    return NextResponse.json(job, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
