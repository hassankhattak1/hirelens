import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { callGroq, cleanJsonResponse } from "@/lib/groq";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;

    if (!id) {
      return NextResponse.json(
        { error: "Job ID is required" },
        { status: 400 }
      );
    }

    const { data: job, error } = await supabaseAdmin
      .from("jobs")
      .select(`
        *,
        users!hr_id (
          full_name,
          hr_profiles (
            company_name,
            company_website
          )
        )
      `)
      .eq("id", id)
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.message || "Job listing not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(job, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const hrId = searchParams.get("hrId");

    if (!id || !hrId) {
      return NextResponse.json(
        { error: "Job ID and hrId are required" },
        { status: 400 }
      );
    }

    // Check ownership
    const { data: job, error: fetchError } = await supabaseAdmin
      .from("jobs")
      .select("hr_id")
      .eq("id", id)
      .single();

    if (fetchError || !job) {
      return NextResponse.json(
        { error: fetchError?.message || "Job not found" },
        { status: 404 }
      );
    }

    if (job.hr_id !== hrId) {
      return NextResponse.json(
        { error: "Unauthorized: You do not own this job listing" },
        { status: 403 }
      );
    }

    // Delete job (cascades to applications in database)
    const { error: deleteError } = await supabaseAdmin
      .from("jobs")
      .delete()
      .eq("id", id);

    if (deleteError) {
      return NextResponse.json(
        { error: deleteError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { hrId, title, description, min_experience, min_education, status } = body;

    if (!id || !hrId) {
      return NextResponse.json(
        { error: "Job ID and hrId are required" },
        { status: 400 }
      );
    }

    // Check ownership
    const { data: job, error: fetchError } = await supabaseAdmin
      .from("jobs")
      .select("hr_id, description, auto_generated_filters")
      .eq("id", id)
      .single();

    if (fetchError || !job) {
      return NextResponse.json(
        { error: fetchError?.message || "Job not found" },
        { status: 404 }
      );
    }

    if (job.hr_id !== hrId) {
      return NextResponse.json(
        { error: "Unauthorized: You do not own this job listing" },
        { status: 403 }
      );
    }

    // Formulate update fields
    const updates: any = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (min_experience !== undefined) updates.min_experience = parseInt(min_experience, 10) || 0;
    if (min_education !== undefined) updates.min_education = min_education;
    if (status !== undefined) updates.status = status;

    // If description is changed, re-run moderation and auto-filters using Groq
    if (description !== undefined && description !== job.description) {
      try {
        const filterPrompt = `You are an AI assistant that extracts structured filters from a job description. Return ONLY valid JSON, no explanation or formatting: { "filters": ["skill1", "skill2", ...], "min_experience": number | null, "min_education": string | null }`;
        const moderationPrompt = `You are an AI content moderator. Review for hate speech, bias, or scams. Return ONLY valid JSON: { "status": "approved" | "rejected", "reason": "explanation or null" }`;

        const [rawFilters, rawMod] = await Promise.all([
          callGroq(filterPrompt, description),
          callGroq(moderationPrompt, description),
        ]);

        const parsedFilters = JSON.parse(cleanJsonResponse(rawFilters));
        const parsedMod = JSON.parse(cleanJsonResponse(rawMod));

        const currentFilters = job.auto_generated_filters && typeof job.auto_generated_filters === "object" ? (job.auto_generated_filters as any) : {};
        updates.auto_generated_filters = {
          ...currentFilters,
          skills: parsedFilters.filters || [],
        };
        updates.moderation_status = parsedMod.status || "approved";
        updates.moderation_reason = parsedMod.reason || null;
      } catch (aiErr) {
        console.error("AI re-filtering/moderating failed during patch:", aiErr);
      }
    }

    const { data: updatedJob, error: updateError } = await supabaseAdmin
      .from("jobs")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json(
        { error: updateError.message },
        { status: 500 }
      );
    }

    return NextResponse.json(updatedJob, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
