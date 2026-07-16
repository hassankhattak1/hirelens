import { NextResponse } from "next/server";
import { callGroq, cleanJsonResponse } from "@/lib/groq";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { description } = body;

    if (!description) {
      return NextResponse.json(
        { error: "Description is required" },
        { status: 400 }
      );
    }

    const systemPrompt = `You are a content moderator checking job postings for hate speech, illegal discriminatory requirements (age/gender/religion bias beyond legitimate job needs), offensive language, or spam/scam patterns. Return ONLY valid JSON, no explanation or formatting outside the JSON object.`;
    const userPrompt = `Job description:
"${description}"

Return ONLY valid JSON:
{
  "status": "approved" | "rejected",
  "reason": string | null
}`;

    const rawResponse = await callGroq(systemPrompt, userPrompt);
    
    try {
      const cleaned = cleanJsonResponse(rawResponse);
      const parsed = JSON.parse(cleaned);
      return NextResponse.json(parsed, { status: 200 });
    } catch (parseErr) {
      console.error("Failed to parse Groq moderation response:", rawResponse, parseErr);
      return NextResponse.json(
        {
          status: "pending",
          reason: "Could not verify content",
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
