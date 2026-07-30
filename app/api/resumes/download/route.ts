import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const path = searchParams.get("path");

    if (!path) {
      return NextResponse.json(
        { error: "Resume path or URL is required" },
        { status: 400 }
      );
    }

    let storagePath = path;
    if (storagePath.includes("/resumes/")) {
      storagePath = storagePath.split("/resumes/")[1];
    }
    storagePath = decodeURIComponent(storagePath.split("?")[0]);

    // Create signed URL with 1 hour expiration
    const { data, error } = await supabaseAdmin.storage
      .from("resumes")
      .createSignedUrl(storagePath, 3600, { download: true });

    if (error || !data?.signedUrl) {
      console.error("Error creating signed URL:", error);
      return NextResponse.json(
        { error: error?.message || "Failed to generate signed download URL" },
        { status: 500 }
      );
    }

    return NextResponse.redirect(data.signedUrl);
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
