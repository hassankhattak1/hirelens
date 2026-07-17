import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

export async function GET(request: Request) {
  try {
    // 1. Auto-seed check: if database is empty, seed 4 sample tech jobs linked to a registered HR Recruiter
    const { count: initialCount } = await supabaseAdmin
      .from("jobs")
      .select("*", { count: "exact", head: true });

    if (initialCount === 0) {
      // Find the first user with role 'hr'
      const { data: hrUser } = await supabaseAdmin
        .from("users")
        .select("id")
        .eq("role", "hr")
        .limit(1);

      const targetHrId = hrUser && hrUser.length > 0 ? hrUser[0].id : null;

      if (targetHrId) {
        const todayDate = new Date();
        const getOffsetDate = (days: number) => {
          const d = new Date();
          d.setDate(todayDate.getDate() + days);
          return d.toISOString().split("T")[0];
        };

        const dummyJobs = [
          {
            hr_id: targetHrId,
            title: "React Developer",
            description: "We are looking for a skilled React Developer with experience in Next.js, state management, TailwindCSS, and integrating RESTful APIs to build premium, modern web applications.",
            min_experience: 2,
            min_education: "Bachelors",
            status: "open",
            moderation_status: "approved",
            created_at: getOffsetDate(0) + "T10:00:00Z",
            auto_generated_filters: {
              location: "Islamabad, Pakistan",
              salary: "PKR 250,000 / month",
              employmentType: "Full-time",
              deadline: getOffsetDate(14),
              skills: ["React", "Next.js", "TailwindCSS", "JavaScript"]
            }
          },
          {
            hr_id: targetHrId,
            title: "Next.js & Laravel Engineer",
            description: "Looking for a full stack engineer proficient in Next.js and Laravel. You will develop backend REST APIs, design database schemas, and build responsive frontend user interfaces.",
            min_experience: 3,
            min_education: "Bachelors",
            status: "open",
            moderation_status: "approved",
            created_at: getOffsetDate(-2) + "T09:00:00Z",
            auto_generated_filters: {
              location: "Remote",
              salary: "$3,500 / month",
              employmentType: "Full-time",
              deadline: getOffsetDate(30),
              skills: ["Next.js", "Laravel", "PHP", "React", "PostgreSQL"]
            }
          },
          {
            hr_id: targetHrId,
            title: "AI Chatbot Developer",
            description: "Join us to design and deploy AI-driven chatbots. Requires strong knowledge of Python, LangChain, Groq/OpenAI APIs, and Next.js frontend integrations.",
            min_experience: 2,
            min_education: "Bachelors",
            status: "open",
            moderation_status: "approved",
            created_at: getOffsetDate(-15) + "T14:30:00Z",
            auto_generated_filters: {
              location: "Lahore, Pakistan",
              salary: "PKR 300,000 / month",
              employmentType: "Full-time",
              deadline: getOffsetDate(-1), // EXPIRED yesterday!
              skills: ["Python", "LangChain", "OpenAI", "Next.js", "Chatbots"]
            }
          },
          {
            hr_id: targetHrId,
            title: "Full Stack Developer",
            description: "Seeking a developer who can handle Laravel backends and Next.js frontends. Experience in database query optimization and clean code principles is required.",
            min_experience: 1,
            min_education: "High School",
            status: "open",
            moderation_status: "approved",
            created_at: getOffsetDate(-1) + "T11:00:00Z",
            auto_generated_filters: {
              location: "Karachi, Pakistan",
              salary: "PKR 200,000 / month",
              employmentType: "Full-time",
              deadline: getOffsetDate(7),
              skills: ["Laravel", "Next.js", "PHP", "React"]
            }
          }
        ];

        await supabaseAdmin.from("jobs").insert(dummyJobs);
      }
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const pageSize = parseInt(searchParams.get("pageSize") || "10", 10);

    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    const today = new Date().toISOString().split("T")[0];

    // 2. Fetch jobs with range pagination
    const { data: jobs, error, count } = await supabaseAdmin
      .from("jobs")
      .select(`
        *,
        users!hr_id (
          full_name,
          hr_profiles (
            company_name,
            company_website
          )
        )
      `, { count: "exact" })
      .neq("moderation_status", "rejected")
      .eq("status", "open")
      .or(`auto_generated_filters->>deadline.gte.${today},auto_generated_filters->>deadline.is.null`)
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      jobs: jobs || [],
      totalCount: count || 0
    }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
