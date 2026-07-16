import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    // Strictly enforce credentials
    if (email !== "hassankhattak144@gmail.com" || password !== "P@kgdpgdp8809") {
      return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
    }

    // 1. Check if user already exists in Auth
    let userId = "";
    const { data: listData, error: listError } = await supabaseAdmin.auth.admin.listUsers();
    const existingAuthUser = listData?.users?.find(u => u.email === email);

    if (existingAuthUser) {
      userId = existingAuthUser.id;
      // Force update password to ensure it matches P@kgdpgdp8809
      const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(userId, {
        password: password
      });
      if (updateError) {
        console.error("Failed to update existing admin auth password:", updateError.message);
      }
    } else {
      // 2. Create the user in Auth if not existing
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

      if (authError) {
        return NextResponse.json({ error: authError.message }, { status: 500 });
      }
      userId = authData?.user?.id;
    }

    if (!userId) {
      return NextResponse.json({ error: "Could not provision user ID" }, { status: 500 });
    }

    // 3. Upsert into database users table as superadmin
    const { error: dbError } = await supabaseAdmin
      .from("users")
      .upsert({
        id: userId,
        email,
        role: "superadmin",
        full_name: "Hassan Khattak",
        phone: "03000000000",
      }, { onConflict: "id" });

    if (dbError) {
      return NextResponse.json({ error: dbError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Superadmin initialized successfully." }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Internal Server Error" }, { status: 500 });
  }
}
