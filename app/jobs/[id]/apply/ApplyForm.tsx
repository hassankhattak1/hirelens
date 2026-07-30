"use client";

import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Briefcase, ArrowLeft, Loader2, FileText, AlertCircle, X } from "lucide-react";
import Link from "next/link";
import { extractTextFromPdf } from "@/lib/client-pdf-parser";

interface ApplyInputs {
  name: string;
  email: string;
  phone: string;
  resume: FileList;
}

interface Job {
  id: string;
  title: string;
  description: string;
  hr_profiles?: {
    company_name: string;
  } | null;
}

interface ApplyFormProps {
  id: string;
  initialJob?: Job | null;
}

export default function ApplyForm({ id, initialJob }: ApplyFormProps) {
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(initialJob || null);
  const [unauthorized, setUnauthorized] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ApplyInputs>();

  const resumeValue = watch("resume");
  const selectedFile = resumeValue?.[0];

  useEffect(() => {
    const checkUserAndJob = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) {
        setUnauthorized(true);
        setMounted(true);
        return;
      }

      const { data: profile } = await supabase
        .from("users")
        .select("full_name, email, role, phone")
        .eq("id", authUser.id)
        .single();

      if (!profile || profile.role !== "job_seeker") {
        setUnauthorized(true);
        setMounted(true);
        return;
      }

      // Prepopulate form
      setValue("name", profile.full_name);
      setValue("email", profile.email);
      if (profile.phone) {
        setValue("phone", profile.phone);
      }

      // Fetch job details if not provided
      if (!job) {
        try {
          const res = await fetch(`/api/jobs/${id}`);
          if (res.ok) {
            const data = await res.json();
            setJob(data);
          }
        } catch (err) {
          console.error(err);
        }
      }

      setMounted(true);
    };

    checkUserAndJob();
  }, [id, job]);

  const onSubmit = async (data: ApplyInputs) => {
    if (!job) return;

    setLoading(true);
    setPdfError(null);
    setUploadProgress(0);
    setStatusMsg("Reading resume text client-side...");
    
    let resumeText = "";
    try {
      const file = data.resume[0];
      resumeText = await extractTextFromPdf(file);
      if (!resumeText.trim()) {
        throw new Error("Empty text");
      }
    } catch (err: any) {
      setPdfError("Could not read text from this PDF. Please ensure it's a text-based PDF, not a scanned image.");
      setLoading(false);
      setStatusMsg("");
      setUploadProgress(null);
      return;
    }

    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (!authUser) return;

      // 1. Upload resume PDF to Supabase Storage via our upload API with progress monitoring
      const formData = new FormData();
      formData.append("file", data.resume[0]);
      formData.append("userId", authUser.id);

      const uploadPromise = new Promise<{ path: string } | null>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded / event.total) * 100);
            setUploadProgress(percent);
            setStatusMsg(`Uploading resume... ${percent}%`);
          }
        };

        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              const res = JSON.parse(xhr.responseText);
              resolve(res);
            } catch (e) {
              reject(new Error("Failed to parse upload response."));
            }
          } else {
            try {
              const res = JSON.parse(xhr.responseText);
              reject(new Error(res.error || "Failed to upload resume."));
            } catch (e) {
              reject(new Error("Failed to upload resume."));
            }
          }
        };

        xhr.onerror = () => reject(new Error("Network error during upload."));
        xhr.open("POST", "/api/resumes/upload");
        xhr.send(formData);
      });

      const uploadJson = await uploadPromise;
      if (!uploadJson) {
        setLoading(false);
        setStatusMsg("");
        setUploadProgress(null);
        return;
      }

      setUploadProgress(null); // Clear upload progress before parsing
      const resumeUrl = uploadJson.path;

      // 2. Parse the resume to extract skills, experience, and education
      setStatusMsg("Parsing resume using AI...");
      const parseRes = await fetch("/api/resumes/parse", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ resumeText }),
      });

      const parsedData = await parseRes.json();
      if (!parseRes.ok) {
        alert(parsedData.error || "Failed to parse resume.");
        setLoading(false);
        setStatusMsg("");
        return;
      }

      // 3. Submit application (determine eligibility & calculate match score)
      setStatusMsg("Calculating match compatibility & submitting...");
      const applyRes = await fetch("/api/applications/apply", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jobId: job.id,
          jobSeekerId: authUser.id,
          resumeUrl,
          parsedData,
          resumeText,
        }),
      });

      const applyJson = await applyRes.json();
      if (!applyRes.ok) {
        alert(applyJson.error || "Failed to submit application.");
        setLoading(false);
        setStatusMsg("");
        return;
      }

      // 4. Optionally score semantic fit via Groq LLM in parallel/background for eligible candidates only
      if (applyJson.eligibility_status === "eligible") {
        try {
          const textToMatch = `Skills: ${parsedData.skills?.join(", ") || ""}. Experience: ${parsedData.years_experience} years. Education: ${parsedData.education || ""}.`;
          
          const matchRes = await fetch("/api/ai/match-resume", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              jobDescription: job.description,
              resumeText: textToMatch,
            }),
          });

          if (matchRes.ok) {
            const matchJson = await matchRes.json();
            // Update application with AI Score and Explanation (including missing entities & modification ideas)
            await supabase
              .from("applications")
              .update({
                ai_score: matchJson.score,
                ai_explanation: JSON.stringify({
                  explanation: matchJson.explanation,
                  missing_entities: matchJson.missing_entities || [],
                  modification_ideas: matchJson.modification_ideas || [],
                }),
              })
              .eq("id", applyJson.id);
          }
        } catch (aiErr) {
          console.error("AI matching failed in background:", aiErr);
        }
      }

      router.push(`/dashboard/seeker?justApplied=true&status=${applyJson.eligibility_status}&score=${applyJson.match_score || ""}`);
    } catch (err: any) {
      console.error(err);
      alert("An unexpected error occurred during submission.");
    } finally {
      setLoading(false);
      setStatusMsg("");
      setUploadProgress(null);
    }
  };

  if (!mounted) {
    return (
      <div className="flex-1 flex items-center justify-center p-12 bg-zinc-50 dark:bg-zinc-950">
        <span className="text-sm text-zinc-500">Loading application...</span>
      </div>
    );
  }

  if (unauthorized) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
        <h3 className="mt-4 text-lg font-bold text-zinc-900 dark:text-white">Unauthorized Access</h3>
        <p className="mt-2 text-sm text-zinc-500">You must be signed in as a Job Seeker to apply for roles.</p>
        <div className="mt-6 flex justify-center gap-4">
          <Link
            href="/login"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            Create Account
          </Link>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-zinc-400" />
        <h3 className="mt-4 text-lg font-bold text-zinc-900 dark:text-white">Listing Not Found</h3>
        <p className="mt-2 text-sm text-zinc-500">This job listing could not be found.</p>
        <Link href="/jobs" className="mt-6 inline-flex text-indigo-600 hover:text-indigo-550">
          Back to Jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl space-y-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl dark:border-zinc-800 dark:bg-zinc-950 sm:p-10 relative">
      
      {/* Upload & AI Processing Progress Loader Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-zinc-950/50 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 w-full max-w-md shadow-2xl text-center space-y-6">
            <div className="flex justify-center">
              <div className="relative h-24 w-24 flex items-center justify-center">
                {/* Circular Outer Progress Ring */}
                <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="currentColor"
                    className="text-zinc-100 dark:text-zinc-800"
                    strokeWidth="5"
                    fill="transparent"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="currentColor"
                    className="text-indigo-600 dark:text-indigo-400 transition-all duration-300 ease-out"
                    strokeWidth="5"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 40}
                    strokeDashoffset={2 * Math.PI * 40 * (1 - (uploadProgress !== null ? uploadProgress : 100) / 100)}
                  />
                </svg>
                {/* Center text/icon */}
                <div className="text-base font-extrabold text-zinc-900 dark:text-white">
                  {uploadProgress !== null ? `${uploadProgress}%` : <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />}
                </div>
              </div>
            </div>
            
            <div className="space-y-1">
              <h4 className="text-lg font-bold text-zinc-900 dark:text-white">Processing Application</h4>
              <p className="text-xs text-zinc-550 dark:text-zinc-400 font-semibold">{statusMsg}</p>
            </div>
            
            {/* Linear Progress Bar */}
            {uploadProgress !== null && (
              <div className="w-full bg-zinc-100 dark:bg-zinc-800 h-2.5 rounded-full overflow-hidden shadow-inner">
                <div 
                  className="bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600 h-full rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            )}
          </div>
        </div>
      )}
      <div>
        <Link
          href={`/jobs/${job.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300 mb-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Job Details
        </Link>
        <h2 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Submit Application
        </h2>
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-zinc-50 p-3.5 dark:bg-zinc-900 border border-zinc-150 dark:border-zinc-800">
          <Briefcase className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-white">{job.title}</p>
            <p className="text-xs text-zinc-500">{job.hr_profiles?.company_name || "HireLens Employer"}</p>
          </div>
        </div>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
        {/* Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Full Name
          </label>
          <input
            id="name"
            type="text"
            className="mt-1 block w-full rounded-xl border border-zinc-350 bg-white min-h-[44px] py-2.5 px-3 text-base placeholder-zinc-450 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
            placeholder="John Doe"
            {...register("name", { required: "Full name is required" })}
          />
          {errors.name && (
            <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
          )}
        </div>

        {/* Email Address */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            className="mt-1 block w-full rounded-xl border border-zinc-350 bg-white min-h-[44px] py-2.5 px-3 text-base placeholder-zinc-450 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
            placeholder="john@example.com"
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Invalid email address format",
              },
            })}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Phone Number
          </label>
          <input
            id="phone"
            type="tel"
            className="mt-1 block w-full rounded-xl border border-zinc-350 bg-white min-h-[44px] py-2.5 px-3 text-base placeholder-zinc-455 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
            placeholder="+1 (555) 123-4567"
            {...register("phone", { required: "Phone number is required" })}
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>
          )}
        </div>

        {/* Resume PDF File Input */}
        <div>
          <label htmlFor="resume" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Upload Resume (PDF format only)
          </label>

          <div className="mt-1.5 rounded-xl border border-dashed border-zinc-350 px-6 py-6 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-colors">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-4 space-y-3">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <p className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                  {statusMsg || "Processing resume file..."}
                </p>
                {uploadProgress !== null && (
                  <div className="w-48 bg-zinc-200 dark:bg-zinc-800 rounded-full h-1.5 overflow-hidden mt-1">
                    <div
                      className="bg-blue-600 h-1.5 transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                )}
              </div>
            ) : selectedFile ? (
              <div className="flex items-center justify-between p-3 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40 rounded-xl">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg text-blue-600 dark:text-blue-400 shrink-0">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready for submission
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="resume"
                    className="text-xs font-semibold text-blue-600 underline hover:text-blue-800 cursor-pointer"
                  >
                    Change file
                  </label>
                  <button
                    type="button"
                    onClick={() => setValue("resume", undefined as any, { shouldValidate: true })}
                    className="p-1 rounded-md text-zinc-400 hover:text-red-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                    title="Remove file"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-center">
                <FileText className="mx-auto h-10 w-10 text-zinc-400" />
                <div className="flex text-sm text-zinc-650 justify-center items-center gap-1">
                  <label
                    htmlFor="resume"
                    className="relative cursor-pointer rounded-md font-semibold text-blue-600 underline hover:text-blue-800 transition-colors"
                  >
                    <span>Upload a file</span>
                    <input
                      id="resume"
                      type="file"
                      accept=".pdf"
                      className="sr-only"
                      {...register("resume", {
                        required: "Resume is required",
                        validate: (fileList) => {
                          if (!fileList || fileList.length === 0) return "Resume is required";
                          const file = fileList[0];
                          const isValidType = file.type === "application/pdf" || file.name.endsWith(".pdf");
                          return isValidType || "Only PDF files are allowed";
                        },
                      })}
                    />
                  </label>
                  <span className="text-zinc-500">or drag and drop</span>
                </div>
                <p className="text-xs text-zinc-400">PDF format up to 10MB</p>
              </div>
            )}
          </div>
          {errors.resume && (
            <p className="mt-1 text-xs text-red-500">{errors.resume.message}</p>
          )}
          {pdfError && (
            <p className="mt-1 text-xs text-red-500">{pdfError}</p>
          )}
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-between pt-4">
          <span className="text-xs text-indigo-650 dark:text-indigo-400 font-semibold">
            {statusMsg}
          </span>
          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-8 min-h-[44px] text-base font-semibold text-white shadow-md hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Application"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
