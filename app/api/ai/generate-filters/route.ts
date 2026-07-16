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

    const systemPrompt = `You are a recruiting assistant that extracts structured hiring filters from a job description. Return ONLY valid JSON, no explanation, markdown formatting, or other text outside the JSON object.`;
    const userPrompt = `Job description:
"${description}"

Return ONLY valid JSON, no other text, in this exact shape:
{
  "filters": string[],
  "min_experience": number | null,
  "min_education": string | null
}`;

    const rawResponse = await callGroq(systemPrompt, userPrompt);
    
    try {
      const cleaned = cleanJsonResponse(rawResponse);
      const parsed = JSON.parse(cleaned);
      return NextResponse.json(parsed, { status: 200 });
    } catch (parseErr) {
      console.error("Failed to parse Groq response to JSON:", rawResponse, parseErr);
      return NextResponse.json(
        {
          filters: [],
          min_experience: null,
          min_education: null,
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
