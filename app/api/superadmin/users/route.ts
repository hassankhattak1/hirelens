import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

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

// GET /api/superadmin/users - List all users with profiles
export async function GET(request: Request) {
  try {
    const adminUser = await verifySuperadmin(request);
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    // Fetch all users
    const { data: users, error: usersError } = await supabaseAdmin
      .from("users")
      .select(`
        *,
        hr_profiles (
          id,
          company_name,
          company_website
        ),
        job_seeker_profiles (
          id,
          experience_years,
          education,
          skills,
          location
        )
      `)
      .order("created_at", { ascending: false });

    if (usersError) {
      return NextResponse.json({ error: usersError.message }, { status: 500 });
    }

    return NextResponse.json(users || [], { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

// POST /api/superadmin/users - Create a new user (HR or Seeker) from Superadmin Panel
export async function POST(request: Request) {
  try {
    const adminUser = await verifySuperadmin(request);
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const body = await request.json();
    const { email, password, role, fullName, phone, companyName, companyWebsite, experienceYears, education, skills, location } = body;

    if (!email || !password || !role || !fullName) {
      return NextResponse.json(
        { error: "email, password, role, and fullName are required" },
        { status: 400 }
      );
    }

    if (role !== "hr" && role !== "job_seeker" && role !== "superadmin") {
      return NextResponse.json(
        { error: "Invalid role. Must be 'hr', 'job_seeker', or 'superadmin'" },
        { status: 400 }
      );
    }

    // 1. Create auth user
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: authError?.message || "Failed to create authentication user" },
        { status: 500 }
      );
    }

    const userId = authData.user.id;

    // 2. Insert into users table
    const { error: dbError } = await supabaseAdmin
      .from("users")
      .insert({
        id: userId,
        email,
        role,
        full_name: fullName,
        phone: phone || null,
        saved_password: password,
      });

    if (dbError) {
      await supabaseAdmin.auth.admin.deleteUser(userId);
      return NextResponse.json(
        { error: dbError.message || "Failed to insert user profile" },
        { status: 500 }
      );
    }

    // 3. Create role-specific profiles
    if (role === "hr") {
      const { error: hrError } = await supabaseAdmin
        .from("hr_profiles")
        .insert({
          user_id: userId,
          company_name: companyName || `${fullName}'s Company`,
          company_website: companyWebsite || "https://example.com",
        });

      if (hrError) {
        await supabaseAdmin.from("users").delete().eq("id", userId);
        await supabaseAdmin.auth.admin.deleteUser(userId);
        return NextResponse.json({ error: hrError.message }, { status: 500 });
      }
    } else if (role === "job_seeker") {
      const { error: seekerError } = await supabaseAdmin
        .from("job_seeker_profiles")
        .insert({
          user_id: userId,
          experience_years: parseInt(experienceYears, 10) || 0,
          education: education || "High School",
          skills: skills || [],
          age: 25,
          location: location || "Remote",
        });

      if (seekerError) {
        await supabaseAdmin.from("users").delete().eq("id", userId);
        await supabaseAdmin.auth.admin.deleteUser(userId);
        return NextResponse.json({ error: seekerError.message }, { status: 500 });
      }
    }

    return NextResponse.json({ success: true, userId }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
