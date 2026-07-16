import { NextResponse } from "next/server";
import { callGroq, cleanJsonResponse } from "@/lib/groq";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { jobDescription, resumeText } = body;

    if (!jobDescription || !resumeText) {
      return NextResponse.json(
        { error: "jobDescription and resumeText are required" },
        { status: 400 }
      );
    }

    const systemPrompt = `You are a recruiting assistant judging semantic fit between a resume and a job description, catching implied skills/experience even when exact keywords don't match.
You must be strict and critical. If the resume's field, industry, or core skill set does not genuinely align with the job's field (e.g. a marketing resume for a software engineering role), you must give a low score (below 20) regardless of soft skills, years of experience, or generic qualifications mentioned. Do not be lenient or generous — false positives (marking an unrelated candidate as a good fit) are worse than false negatives.
As the first criterion, before evaluating anything else, you must explicitly check for field/domain mismatch.
Return ONLY valid JSON, no explanation or formatting outside the JSON object.`;
    const userPrompt = `Job description:
"${jobDescription}"

Candidate Resume text:
"${resumeText}"

Return ONLY valid JSON in this exact structure:
{
  "score": number,
  "explanation": string,
  "missing_entities": string[],
  "modification_ideas": string[]
}`;

    const rawResponse = await callGroq(systemPrompt, userPrompt);
    
    try {
      const cleaned = cleanJsonResponse(rawResponse);
      const parsed = JSON.parse(cleaned);
      return NextResponse.json(parsed, { status: 200 });
    } catch (parseErr) {
      console.error("Failed to parse Groq resume match response:", rawResponse, parseErr);
      return NextResponse.json(
        {
          score: 0,
          explanation: "Could not evaluate",
          missing_entities: [],
          modification_ideas: [],
        },
        { status: 200 }
      );
    }
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
