import { NextResponse } from "next/server";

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
    const { description } = body;

    if (!description) {
      return NextResponse.json({ error: "Job description is required" }, { status: 400 });
    }

    const filterPrompt = `You are an AI assistant that extracts structured filters from a job description. You must return a strict JSON object with this shape: { "filters": ["skill1", "skill2", ...], "min_experience": number | null, "min_education": string | null }. Do not include any other text, markdown block, or explanations.`;
    const moderationPrompt = `You are an AI content moderation agent. You must review the job description for hate speech, discrimination, offensive content, or inappropriate material. You must return a strict JSON object with this shape: { "status": "approved" | "rejected", "reason": "short explanation of rejection or null" }. Do not include any other text, markdown block, or explanations.`;

    const [filterRes, moderationRes] = await Promise.all([
      callGroq(filterPrompt, description),
      callGroq(moderationPrompt, description),
    ]);

    return NextResponse.json({
      filters: filterRes.filters || [],
      min_experience: filterRes.min_experience !== null ? filterRes.min_experience : 0,
      min_education: filterRes.min_education || "Bachelors",
      moderation_status: moderationRes.status || "pending",
      moderation_reason: moderationRes.reason || null,
    }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
