import { NextResponse } from "next/server";

export const runtime = "nodejs";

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
    const { resumeText } = body;

    if (!resumeText) {
      return NextResponse.json(
        { error: "resumeText is required" },
        { status: 400 }
      );
    }

    const textLower = resumeText.toLowerCase();

    // 1. Extract years of experience using regex
    const experienceRegex = /(\d+)\+?\s*years?/gi;
    let years_experience = 0;
    let match;

    while ((match = experienceRegex.exec(textLower)) !== null) {
      const val = parseInt(match[1], 10);
      if (val > years_experience && val < 40) {
        years_experience = val;
      }
    }

    // 2. Extract education using keyword matching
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

    // 3. Extract skills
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
