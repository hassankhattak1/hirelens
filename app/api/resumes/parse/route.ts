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
    const { resumeText, userEducation } = body;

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

    // 2. Extract education: form-entered free-text value takes priority when available
    let education = "Not specified";

    if (userEducation && typeof userEducation === "string" && userEducation.trim()) {
      education = userEducation.trim();
    } else {
      // Fallback: try extracting exact degree regex patterns from resume text
      const degreeRegex = /(Bachelor|Master|Doctor|Ph\.?D|B\.?S|M\.?S|B\.?E|B\.?Tech|Associate)\s+(of|in)?\s+([A-Za-z\s]{3,30})/i;
      const degreeMatch = resumeText.match(degreeRegex);

      if (degreeMatch) {
        education = degreeMatch[0].trim();
      } else if (textLower.includes("phd") || textLower.includes("ph.d") || textLower.includes("doctorate")) {
        education = "Doctor of Philosophy (PhD)";
      } else if (
        textLower.includes("master") ||
        textLower.includes("m.s.") ||
        /\bms\b/.test(textLower) ||
        textLower.includes("mba")
      ) {
        education = "Master's Degree";
      } else if (
        textLower.includes("bachelor") ||
        textLower.includes("b.s.") ||
        /\bbs\b/.test(textLower) ||
        textLower.includes("btech") ||
        textLower.includes("b.e.") ||
        textLower.includes("degree")
      ) {
        education = "Bachelor's Degree";
      } else if (textLower.includes("high school")) {
        education = "High School Diploma";
      }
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
