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

export async function GET(request: Request) {
  try {
    const adminUser = await verifySuperadmin(request);
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const { data: jobs, error } = await supabaseAdmin
      .from("jobs")
      .select(`
        *,
        users!hr_id (
          full_name,
          email,
          hr_profiles (
            company_name,
            company_website
          )
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(jobs || [], { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
