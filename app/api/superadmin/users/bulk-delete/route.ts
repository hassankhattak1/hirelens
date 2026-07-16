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

export async function POST(request: Request) {
  try {
    const adminUser = await verifySuperadmin(request);
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 403 });
    }

    const body = await request.json();
    const { userIds } = body;

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json(
        { error: "userIds array is required" },
        { status: 400 }
      );
    }

    // Do not allow deleting yourself in bulk
    const filteredIds = userIds.filter((id) => id !== adminUser.id);
    if (filteredIds.length === 0) {
      return NextResponse.json({ error: "Cannot delete your own admin account" }, { status: 400 });
    }

    // Delete users from Supabase Auth in parallel
    const deletePromises = filteredIds.map(async (id) => {
      try {
        const { error } = await supabaseAdmin.auth.admin.deleteUser(id);
        if (error) {
          await supabaseAdmin.from("users").delete().eq("id", id);
        }
        return { id, success: true };
      } catch (err: any) {
        return { id, success: false, error: err.message };
      }
    });

    const results = await Promise.all(deletePromises);
    const failed = results.filter((r) => !r.success);

    if (failed.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Deleted ${filteredIds.length - failed.length} users. ${failed.length} failed.`,
          failures: failed,
        },
        { status: 200 }
      );
    }

    return NextResponse.json({ success: true, message: `Successfully deleted all ${filteredIds.length} selected users.` }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
