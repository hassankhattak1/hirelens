import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { generateOtp } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/emailjs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const emailQuery = email.toLowerCase().trim();

    // 1. Get the most recent unverified verification session for this email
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
      return NextResponse.json({ error: "No active verification session found. Please register again." }, { status: 400 });
    }

    // 2. Generate a new OTP code
    const newOtpCode = generateOtp();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    // 3. Update the existing verification row with new code and expiration time
    const { error: updateError } = await supabaseAdmin
      .from("otp_verifications")
      .update({
        otp_code: newOtpCode,
        expires_at: expiresAt,
      })
      .eq("id", verificationRow.id);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    // 4. Dispatch verification code using EmailJS
    await sendOtpEmail(emailQuery, newOtpCode);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
