import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, otp } = body;

    if (!email || !otp) {
      return NextResponse.json(
        { error: "Email and OTP are required" },
        { status: 400 }
      );
    }

    const emailQuery = email.toLowerCase().trim();

    // 1. Get the most recent unverified row matching this email
    const { data: verificationRow, error: selectError } = await supabaseAdmin
      .from("otp_verifications")
      .select("*")
      .eq("email", emailQuery)
      .eq("verified", false)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (selectError) {
      return NextResponse.json({ error: selectError.message }, { status: 500 });
    }

    if (!verificationRow) {
      return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 400 });
    }

    // Check code matching
    if (verificationRow.otp_code !== otp.trim()) {
      return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 400 });
    }

    // Check expiration
    const expiryTime = new Date(verificationRow.expires_at).getTime();
    if (Date.now() > expiryTime) {
      return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 400 });
    }

    // Extract registration metadata
    const metadata = verificationRow.metadata as any;
    if (!metadata || !metadata.fullName || !metadata.role || !metadata.password) {
      return NextResponse.json({ error: "Verification session data is missing or corrupted." }, { status: 500 });
    }

    const { fullName, phone, role, password } = metadata;

    // 2. Concurrency check: Ensure email or phone was not registered while user was verifying
    const { data: existingUser } = await supabaseAdmin
      .from("users")
      .select("email")
      .or(`email.eq.${emailQuery},phone.eq.${phone}`)
      .maybeSingle();

    if (existingUser) {
      return NextResponse.json({ error: "Email or phone number is already registered." }, { status: 400 });
    }

    // Clean up any orphan auth records to avoid Auth errors
    const { data: listData } = await supabaseAdmin.auth.admin.listUsers();
    const existingAuthUser = listData?.users?.find(u => u.email?.toLowerCase() === emailQuery);
    if (existingAuthUser) {
      await supabaseAdmin.auth.admin.deleteUser(existingAuthUser.id);
    }

    // 3. Create auth user with email_confirm: true
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: emailQuery,
      password,
      email_confirm: true,
    });

    if (authError || !authData?.user) {
      return NextResponse.json({ error: authError?.message || "Failed to create authentication user." }, { status: 500 });
    }

    const userId = authData.user.id;

    // 4. Insert user into users table with email_verified: true
    const { error: dbError } = await supabaseAdmin
      .from("users")
      .insert({
        id: userId,
        email: emailQuery,
        role,
        full_name: fullName,
        phone: phone || null,
        email_verified: true,
        saved_password: password,
      });

    if (dbError) {
      await supabaseAdmin.auth.admin.deleteUser(userId);
      return NextResponse.json({ error: dbError.message || "Failed to save profile record." }, { status: 500 });
    }

    // 5. Insert into role-specific profile tables mapping the detailed signup form inputs
    if (role === "hr") {
      const { error: hrError } = await supabaseAdmin
        .from("hr_profiles")
        .insert({
          user_id: userId,
          company_name: metadata.companyName || `${fullName}'s Company`,
          company_website: metadata.companyWebsite || null,
        });

      if (hrError) {
        await supabaseAdmin.from("users").delete().eq("id", userId);
        await supabaseAdmin.auth.admin.deleteUser(userId);
        return NextResponse.json({ error: hrError.message || "Failed to save Recruiter profile." }, { status: 500 });
      }
    } else {
      const skillsArray = Array.isArray(metadata.skills)
        ? metadata.skills
        : (typeof metadata.skills === 'string'
            ? metadata.skills.split(",").map((s: string) => s.trim()).filter(Boolean)
            : []);

      const { error: seekerError } = await supabaseAdmin
        .from("job_seeker_profiles")
        .insert({
          user_id: userId,
          experience_years: parseInt(metadata.experienceYears || "0", 10),
          education: metadata.education || "Bachelors",
          skills: skillsArray,
          age: parseInt(metadata.age || "25", 10),
          location: metadata.location || "Remote",
        });

      if (seekerError) {
        await supabaseAdmin.from("users").delete().eq("id", userId);
        await supabaseAdmin.auth.admin.deleteUser(userId);
        return NextResponse.json({ error: seekerError.message || "Failed to save Candidate profile." }, { status: 500 });
      }
    }

    // Mark verification row as verified
    await supabaseAdmin
      .from("otp_verifications")
      .update({ verified: true })
      .eq("id", verificationRow.id);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
