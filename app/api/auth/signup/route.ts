import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { generateOtp } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/emailjs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, role, fullName, phone } = body;

    if (!email || !password || !role || !fullName || !phone) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const normalizedRole = role === "seeker" ? "job_seeker" : role;
    if (normalizedRole !== "hr" && normalizedRole !== "job_seeker") {
      return NextResponse.json(
        { error: "Invalid role. Must be 'hr' or 'job_seeker'" },
        { status: 400 }
      );
    }

    // 1. Strict Duplication Check in users table
    const { data: existingUser } = await supabaseAdmin
      .from("users")
      .select("email, phone")
      .or(`email.eq.${email.toLowerCase().trim()},phone.eq.${phone.trim()}`)
      .maybeSingle();

    if (existingUser) {
      if (existingUser.email?.toLowerCase() === email.toLowerCase().trim()) {
        return NextResponse.json(
          { error: "This email address is already registered." },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: "This phone number is already registered." },
        { status: 400 }
      );
    }

    // 2. Generate OTP details
    const otpCode = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    // 3. Store in otp_verifications with user registration metadata
    const { error: otpError } = await supabaseAdmin
      .from("otp_verifications")
      .insert({
        email: email.toLowerCase().trim(),
        otp_code: otpCode,
        expires_at: expiresAt,
        metadata: {
          fullName,
          phone,
          role: normalizedRole,
          password
        }
      });

    if (otpError) {
      return NextResponse.json({ error: otpError.message }, { status: 500 });
    }

    // 4. Send email verification code
    await sendOtpEmail(email, otpCode);

    return NextResponse.json({ success: true, message: "OTP sent to email" }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
