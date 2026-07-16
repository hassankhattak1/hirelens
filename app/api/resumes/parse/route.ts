import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
// Polyfill missing browser DOM globals for PDF.js inside Vercel's Node.js environment
if (typeof global.DOMMatrix === "undefined") {
  // @ts-ignore
  global.DOMMatrix = class DOMMatrix {
    constructor() {}
  };
}
if (typeof global.Path2D === "undefined") {
  // @ts-ignore
  global.Path2D = class Path2D {
    constructor() {}
  };
}
if (typeof global.ImageData === "undefined") {
  // @ts-ignore
  global.ImageData = class ImageData {
    constructor() {}
  };
}

const COMMON_SKILLS = [
  "React",
  "Next.js",
  "TypeScript",
  "JavaScript",
  "HTML",
  "CSS",
  "Tailwind CSS",
  "Node.js",
  "Python",
  "SQL",
  "PostgreSQL",
  "AWS",
  "Docker",
  "Kubernetes",
  "Git",
  "Java",
  "C++",
  "Ruby",
  "Go",
  "Figma",
  "UI/UX",
  "GraphQL",
  "REST API",
  "CI/CD",
  "Terraform",
  "Redux",
  "Express",
  "MongoDB",
];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { resumeUrl, rawText } = body;

    let text = "";

    if (rawText) {
      text = rawText;
    } else if (resumeUrl) {
      let arrayBuf: ArrayBuffer;

      if (resumeUrl.startsWith("http")) {
        const fetchRes = await fetch(resumeUrl);
        if (!fetchRes.ok) {
          return NextResponse.json(
            { error: `Failed to fetch resume from URL: ${fetchRes.statusText}` },
            { status: 400 }
          );
        }
        arrayBuf = await fetchRes.arrayBuffer();
      } else {
        const { data, error } = await supabaseAdmin.storage
          .from("resumes")
          .download(resumeUrl);

        if (error || !data) {
          return NextResponse.json(
            { error: error?.message || "Failed to download resume from Supabase storage" },
            { status: 400 }
          );
        }
        arrayBuf = await data.arrayBuffer();
      }

      // Parse PDF to text using the serverless unpdf library dynamically
      const { getDocumentProxy, extractText } = await import("unpdf");
      const pdf = await getDocumentProxy(new Uint8Array(arrayBuf));
      const { text: extractedText } = await extractText(pdf, { mergePages: true });
      text = extractedText || "";
    } else {
      return NextResponse.json(
        { error: "Either resumeUrl or rawText is required" },
        { status: 400 }
      );
    }

    // 1. Extract years of experience using regex in O(n)
    const textLower = text.toLowerCase();
    const experienceRegex = /(\d+)\+?\s*years?/gi;
    let years_experience = 0;
    let match;

    while ((match = experienceRegex.exec(textLower)) !== null) {
      const val = parseInt(match[1], 10);
      if (val > years_experience && val < 40) { // Limit to 40 years to avoid false phone number matches
        years_experience = val;
      }
    }

    // 2. Extract education using O(n) keyword matching
    let education = "High School";
    if (textLower.includes("phd") || textLower.includes("ph.d") || textLower.includes("doctorate")) {
      education = "PhD";
    } else if (
      textLower.includes("master") ||
      textLower.includes("m.s.") ||
      /\bms\b/.test(textLower) ||
      textLower.includes("mba")
    ) {
      education = "Masters";
    } else if (
      textLower.includes("bachelor") ||
      textLower.includes("b.s.") ||
      /\bbs\b/.test(textLower) ||
      textLower.includes("btech") ||
      textLower.includes("b.e.") ||
      textLower.includes("degree")
    ) {
      education = "Bachelors";
    }

    // 3. Extract skills in O(n) constant factor
    const matchedSkills: string[] = [];
    for (let i = 0; i < COMMON_SKILLS.length; i++) {
      const skill = COMMON_SKILLS[i];
      if (textLower.includes(skill.toLowerCase())) {
        matchedSkills.push(skill);
      }
    }

    return NextResponse.json(
      {
        years_experience,
        education,
        skills: matchedSkills,
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
