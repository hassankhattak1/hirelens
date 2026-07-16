import emailjs from "@emailjs/nodejs";

export async function sendOtpEmail(toEmail: string, otpCode: string): Promise<void> {
  try {
    const serviceId = process.env.EMAILJS_SERVICE_ID || "";
    const templateId = process.env.EMAILJS_TEMPLATE_ID || "";
    const publicKey = process.env.EMAILJS_PUBLIC_KEY || "";
    const privateKey = process.env.EMAILJS_PRIVATE_KEY || "";

    if (!serviceId || !templateId || !publicKey) {
      throw new Error("Missing EmailJS environment configuration variables (EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY).");
    }

    const options: any = { publicKey };
    if (privateKey) {
      options.privateKey = privateKey;
    }

    // Pass multiple common parameter variants to match whatever is configured in the EmailJS template fields
    await emailjs.send(
      serviceId,
      templateId,
      {
        to_email: toEmail,
        email: toEmail,
        to: toEmail,
        user_email: toEmail,
        otp_code: otpCode,
        code: otpCode,
        otp: otpCode,
        token: otpCode,
        Token: otpCode,
        ".Token": otpCode,
      },
      options
    );
  } catch (error: any) {
    const detailedError = error?.text || error?.message || JSON.stringify(error);
    console.error("EmailJS dispatch failed with details:", error);
    throw new Error(`EmailJS delivery failed: ${detailedError}`);
  }
}
