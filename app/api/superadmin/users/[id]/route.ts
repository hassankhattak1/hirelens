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

// PATCH /api/superadmin/users/[id] - Edit user details and profiles
export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const adminUser = await verifySuperadmin(request);
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const { id } = await params;
    const body = await request.json();
    const { fullName, phone, companyName, companyWebsite, experienceYears, education, skills, location } = body;

    if (!id) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    // 1. Update basic user table info
    const userUpdates: any = {};
    if (fullName !== undefined) userUpdates.full_name = fullName;
    if (phone !== undefined) userUpdates.phone = phone || null;

    if (Object.keys(userUpdates).length > 0) {
      const { error: userError } = await supabaseAdmin
        .from("users")
        .update(userUpdates)
        .eq("id", id);

      if (userError) {
        return NextResponse.json({ error: userError.message }, { status: 500 });
      }
    }

    // Fetch user role to update specific profile
    const { data: userRecord, error: roleError } = await supabaseAdmin
      .from("users")
      .select("role")
      .eq("id", id)
      .single();

    if (roleError || !userRecord) {
      return NextResponse.json({ error: "User record not found" }, { status: 404 });
    }

    const { role } = userRecord;

    // 2. Update role-specific profile details
    if (role === "hr") {
      const hrUpdates: any = {};
      if (companyName !== undefined) hrUpdates.company_name = companyName;
      if (companyWebsite !== undefined) hrUpdates.company_website = companyWebsite;

      if (Object.keys(hrUpdates).length > 0) {
        const { error: hrError } = await supabaseAdmin
          .from("hr_profiles")
          .upsert({ user_id: id, ...hrUpdates }, { onConflict: "user_id" });

        if (hrError) {
          return NextResponse.json({ error: hrError.message }, { status: 500 });
        }
      }
    } else if (role === "job_seeker") {
      const seekerUpdates: any = {};
      if (experienceYears !== undefined) seekerUpdates.experience_years = parseInt(experienceYears, 10) || 0;
      if (education !== undefined) seekerUpdates.education = education;
      if (skills !== undefined) seekerUpdates.skills = skills;
      if (location !== undefined) seekerUpdates.location = location;

      if (Object.keys(seekerUpdates).length > 0) {
        const { error: seekerError } = await supabaseAdmin
          .from("job_seeker_profiles")
          .upsert({ user_id: id, ...seekerUpdates }, { onConflict: "user_id" });

        if (seekerError) {
          return NextResponse.json({ error: seekerError.message }, { status: 500 });
        }
      }
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

// DELETE /api/superadmin/users/[id] - Delete user from database and auth
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const adminUser = await verifySuperadmin(request);
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const { id } = await params;

    if (!id) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    // Do not allow deleting yourself
    if (id === adminUser.id) {
      return NextResponse.json({ error: "Unauthorized: You cannot delete your own account" }, { status: 400 });
    }

    // Delete from auth (auth.users cascade deletes users, hr_profiles, seeker_profiles, jobs, applications)
    const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(id);

    if (authError) {
      const { error: dbError } = await supabaseAdmin
        .from("users")
        .delete()
        .eq("id", id);

      if (dbError) {
        return NextResponse.json({ error: dbError.message || authError.message }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
