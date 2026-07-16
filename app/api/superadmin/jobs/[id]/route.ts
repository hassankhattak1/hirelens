import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

interface RouteParams {
  params: Promise<{ id: string }>;
}

async function verifySuperadmin(request: Request) {
  const authHeader = request.headers.get("Authorization");
  const token = authHeader?.replace("Bearer ", "");
  if (!token) return null;

  try {
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !user) return null;

    if (user.email === "hassankhattak144@gmail.com") {
      return user;
    }

    const { data: profile } = await supabaseAdmin
      .from("users")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role === "superadmin") {
      return user;
    }
  } catch (err) {
    console.error("Token verification error:", err);
  }
  return null;
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const adminUser = await verifySuperadmin(request);
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const { title, description, min_experience, min_education, status, moderation_status, moderation_reason } = body;

    if (!id) {
      return NextResponse.json({ error: "Job ID is required" }, { status: 400 });
    }

    const updates: any = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (min_experience !== undefined) updates.min_experience = parseInt(min_experience, 10) || 0;
    if (min_education !== undefined) updates.min_education = min_education;
    if (status !== undefined) updates.status = status;
    if (moderation_status !== undefined) updates.moderation_status = moderation_status;
    if (moderation_reason !== undefined) updates.moderation_reason = moderation_reason;

    const { data: updatedJob, error: updateError } = await supabaseAdmin
      .from("jobs")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json(updatedJob, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const adminUser = await verifySuperadmin(request);
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: "Job ID is required" }, { status: 400 });
    }

    const { error: deleteError } = await supabaseAdmin
      .from("jobs")
      .delete()
      .eq("id", id);

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
