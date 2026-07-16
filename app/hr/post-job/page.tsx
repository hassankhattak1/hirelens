"use client";

import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  Loader2,
  Briefcase,
  MapPin,
  AlignLeft,
  ClipboardList,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  DollarSign,
  Users,
  Calendar,
  Sparkles,
  Award,
  GraduationCap,
  Plus,
  X
} from "lucide-react";

interface JobPostInputs {
  title: string;
  description: string;
  location: string;
  employmentType: "Full-time" | "Part-time" | "Contract" | "Internship";
  category?: string;
  salaryMin?: number;
  salaryMax?: number;
  openings?: number;
  deadline?: string;
  keyResponsibilities?: string;
}

export default function PostJobPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [userId, setUserId] = useState<string | null>(null);

  // Live character counters
  const [titleCharCount, setTitleCharCount] = useState(0);
  const [descriptionCharCount, setDescriptionCharCount] = useState(0);

  // Expandable group state
  const [showTimelineGroup, setShowTimelineGroup] = useState(false);

  // Two-step flow states
  const [step, setStep] = useState<1 | 2>(1);
  const [aiSuggestions, setAiSuggestions] = useState<{
    min_experience: number;
    min_education: string;
    filters: string[];
    moderation_status: "approved" | "rejected";
    moderation_reason: string | null;
  } | null>(null);

  // Step 2 Editable Fields
  const [editedMinExp, setEditedMinExp] = useState<number>(0);
  const [editedMinEdu, setEditedMinEdu] = useState<string>("Bachelors");
  const [editedSkills, setEditedSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<JobPostInputs>({
    defaultValues: {
      employmentType: "Full-time",
      category: "Engineering",
      openings: 1,
    },
  });

  const titleVal = watch("title");
  const descVal = watch("description");

  useEffect(() => {
    async function getSession() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
      } else {
        setErrorMsg("Please log in as an HR Recruiter to post a job.");
      }
    }
    getSession();
  }, []);

  // Character counters
  useEffect(() => {
    setTitleCharCount(titleVal?.length || 0);
  }, [titleVal]);

  useEffect(() => {
    setDescriptionCharCount(descVal?.length || 0);
  }, [descVal]);

  // Step 1: Submit to Analyze Description
  const onAnalyzeDescription = async (data: JobPostInputs) => {
    if (!userId) {
      setErrorMsg("You must be logged in to post a job.");
      return;
    }

    setLoading(true);
    setLoadingStep("Analyzing job description with AI content filters...");
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/jobs/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description: data.description,
        }),
      });

      const responseData = await res.json();
      if (!res.ok) {
        throw new Error(responseData.error || "Failed to analyze job listing.");
      }

      if (responseData.moderation_status === "rejected") {
        setErrorMsg(
          `Your job posting was flagged by AI moderation. Reason: ${
            responseData.moderation_reason || "Inappropriate content detected."
          }`
        );
        setLoading(false);
        return;
      }

      setAiSuggestions(responseData);
      setEditedMinExp(responseData.min_experience || 0);
      setEditedMinEdu(responseData.min_education || "Bachelors");
      setEditedSkills(responseData.filters || []);
      setStep(2);
    } catch (err: any) {
      setErrorMsg(err?.message || "An error occurred during analysis.");
    } finally {
      setLoading(false);
      setLoadingStep("");
    }
  };

  // Step 2: Confirm and Save final values
  const onFinalSubmit = async (data: JobPostInputs) => {
    if (!userId || !aiSuggestions) return;

    setLoading(true);
    setLoadingStep("Publishing job listing...");
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/jobs/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hrId: userId,
          title: data.title,
          description: data.description,
          preAnalyzed: true,
          auto_generated_filters: editedSkills,
          min_experience: Number(editedMinExp),
          min_education: editedMinEdu,
          moderation_status: aiSuggestions.moderation_status,
          moderation_reason: aiSuggestions.moderation_reason,
          // Optional timeline parameters stashed inside body for extension
          location: data.location,
          employmentType: data.employmentType,
          category: data.category,
          salaryMin: data.salaryMin || null,
          salaryMax: data.salaryMax || null,
          openings: data.openings || null,
          deadline: data.deadline || null,
          keyResponsibilities: data.keyResponsibilities || null,
        }),
      });

      const responseData = await res.json();
      if (!res.ok) {
        throw new Error(responseData.error || "Failed to save job listing.");
      }

      setSuccessMsg("Job listing published successfully!");
      setTimeout(() => {
        router.push("/dashboard/hr");
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to finalize job posting.");
    } finally {
      setLoading(false);
      setLoadingStep("");
    }
  };

  // Skill Add / Remove helpers
  const handleAddSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const cleaned = skillInput.trim().replace(/,/g, "");
      if (cleaned && !editedSkills.includes(cleaned)) {
        setEditedSkills(prev => [...prev, cleaned]);
        setSkillInput("");
      }
    }
  };

  const addSkillBtn = () => {
    const cleaned = skillInput.trim().replace(/,/g, "");
    if (cleaned && !editedSkills.includes(cleaned)) {
      setEditedSkills(prev => [...prev, cleaned]);
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (tagToRemove: string) => {
    setEditedSkills(prev => prev.filter(tag => tag !== tagToRemove));
  };

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="w-full max-w-3xl rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl dark:border-zinc-800 dark:bg-zinc-900 sm:p-10">
        <div className="mb-8 border-b border-zinc-150 pb-6 dark:border-zinc-800">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-650 dark:bg-indigo-950/40 dark:text-indigo-400 mb-4">
            <Briefcase className="h-6 w-6" />
          </div>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
            Post a New Job
          </h2>
          <p className="mt-2 text-sm text-zinc-550 dark:text-zinc-400">
            {step === 1 
              ? "Describe the role and requirements to generate AI screening filters." 
              : "Review and adjust AI-extracted filters before posting."}
          </p>
        </div>

        {errorMsg && (
          <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700 dark:bg-red-950/30 dark:text-red-400 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-450 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Step 1: Input Job Details */}
        {step === 1 && (
          <form onSubmit={handleSubmit(onAnalyzeDescription)} className="space-y-8">
            {/* Section: Core Details */}
            <div className="space-y-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 border-b border-zinc-100 pb-2 dark:border-zinc-800">
                Core Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <div className="flex justify-between items-center">
                    <label htmlFor="title" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                      Job Title <span className="text-red-500">*</span>
                    </label>
                    <span className="text-xs text-zinc-450">{titleCharCount} / 100 char</span>
                  </div>
                  <div className="relative mt-1">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <Briefcase className="h-4 w-4 text-zinc-400" />
                    </div>
                    <input
                      id="title"
                      type="text"
                      className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                      placeholder="Senior Full Stack Engineer"
                      disabled={loading || !userId}
                      {...register("title", {
                        required: "Job title is required",
                        maxLength: {
                          value: 100,
                          message: "Job title must not exceed 100 characters",
                        },
                      })}
                    />
                  </div>
                  {errors.title && (
                    <p className="mt-1 text-xs text-red-500">{errors.title.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="location" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                    Location <span className="text-red-500">*</span>
                  </label>
                  <div className="relative mt-1">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <MapPin className="h-4 w-4 text-zinc-400" />
                    </div>
                    <input
                      id="location"
                      type="text"
                      className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                      placeholder="San Francisco, CA or Remote"
                      disabled={loading || !userId}
                      {...register("location", { required: "Location is required" })}
                    />
                  </div>
                  {errors.location && (
                    <p className="mt-1 text-xs text-red-500">{errors.location.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="employmentType" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                    Employment Type <span className="text-red-500">*</span>
                  </label>
                  <div className="relative mt-1">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <ClipboardList className="h-4 w-4 text-zinc-400" />
                    </div>
                    <select
                      id="employmentType"
                      className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                      disabled={loading || !userId}
                      {...register("employmentType", { required: "Employment type is required" })}
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Internship">Internship</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="category" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                    Job Category / Department
                  </label>
                  <select
                    id="category"
                    className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white py-2.5 px-3.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    disabled={loading || !userId}
                    {...register("category")}
                  >
                    <option value="Engineering">Engineering</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Sales">Sales</option>
                    <option value="Design">Design</option>
                    <option value="Operations">Operations</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section: Job Description */}
            <div className="space-y-5">
              <div className="flex justify-between items-center border-b border-zinc-100 pb-2 dark:border-zinc-800">
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Job Description
                </h3>
                <span className="text-xs text-zinc-450">{descriptionCharCount} char (Min 50)</span>
              </div>
              
              <div>
                <label htmlFor="description" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Description Details <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-1">
                  <div className="absolute top-3 left-3 pointer-events-none">
                    <AlignLeft className="h-4 w-4 text-zinc-400" />
                  </div>
                  <textarea
                    id="description"
                    rows={8}
                    className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    placeholder="Describe the job responsibilities, required experience levels, tech stack..."
                    disabled={loading || !userId}
                    {...register("description", {
                      required: "Job description details are required",
                      minLength: { value: 50, message: "Description must be at least 50 characters" }
                    })}
                  />
                </div>
                {errors.description && (
                  <p className="mt-1 text-xs text-red-500">{errors.description.message}</p>
                )}
              </div>
            </div>

            {/* Section: Key Responsibilities */}
            <div className="space-y-5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-650 dark:text-indigo-400 border-b border-zinc-100 pb-2 dark:border-zinc-800">
                Key Responsibilities (Optional)
              </h3>
              <div>
                <label htmlFor="keyResponsibilities" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Responsibilities (one per line)
                </label>
                <textarea
                  id="keyResponsibilities"
                  rows={4}
                  className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white py-2.5 px-3.5 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  placeholder="Build high-performance web applications&#10;Write clean, reusable code&#10;Collaborate with design and product teams"
                  disabled={loading}
                  {...register("keyResponsibilities")}
                />
              </div>
            </div>

            {/* Section: Compensation & Timeline (De-emphasized/Collapsed Toggle) */}
            <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
              <button
                type="button"
                onClick={() => setShowTimelineGroup(!showTimelineGroup)}
                className="w-full flex items-center justify-between px-5 py-4 bg-zinc-50 dark:bg-zinc-900/50 hover:bg-zinc-100 dark:hover:bg-zinc-900 text-sm font-semibold text-zinc-700 dark:text-zinc-300 transition-colors"
              >
                <span>Add Compensation &amp; Deadline Details</span>
                {showTimelineGroup ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>

              {showTimelineGroup && (
                <div className="p-5 space-y-5 bg-white dark:bg-zinc-900 grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-zinc-200 dark:border-zinc-800">
                  <div>
                    <label htmlFor="salaryMin" className="block text-xs font-bold text-zinc-550 dark:text-zinc-450 uppercase tracking-wide">
                      Minimum Salary (USD/yr)
                    </label>
                    <div className="relative mt-1">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <DollarSign className="h-4 w-4 text-zinc-400" />
                      </div>
                      <input
                        id="salaryMin"
                        type="number"
                        className="block w-full rounded-lg border border-zinc-300 bg-white py-2 pl-10 pr-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                        disabled={loading}
                        {...register("salaryMin")}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="salaryMax" className="block text-xs font-bold text-zinc-550 dark:text-zinc-450 uppercase tracking-wide">
                      Maximum Salary (USD/yr)
                    </label>
                    <div className="relative mt-1">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <DollarSign className="h-4 w-4 text-zinc-400" />
                      </div>
                      <input
                        id="salaryMax"
                        type="number"
                        className="block w-full rounded-lg border border-zinc-300 bg-white py-2 pl-10 pr-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                        disabled={loading}
                        {...register("salaryMax")}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="openings" className="block text-xs font-bold text-zinc-550 dark:text-zinc-450 uppercase tracking-wide">
                      Number of Openings
                    </label>
                    <div className="relative mt-1">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <Users className="h-4 w-4 text-zinc-400" />
                      </div>
                      <input
                        id="openings"
                        type="number"
                        min={1}
                        className="block w-full rounded-lg border border-zinc-300 bg-white py-2 pl-10 pr-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                        disabled={loading}
                        {...register("openings")}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="deadline" className="block text-xs font-bold text-zinc-550 dark:text-zinc-450 uppercase tracking-wide">
                      Application Deadline
                    </label>
                    <div className="relative mt-1">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                        <Calendar className="h-4 w-4 text-zinc-400" />
                      </div>
                      <input
                        id="deadline"
                        type="date"
                        className="block w-full rounded-lg border border-zinc-300 bg-white py-2 pl-10 pr-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                        disabled={loading}
                        {...register("deadline")}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="border-t border-zinc-150 pt-6 dark:border-zinc-800 flex justify-end">
              <button
                type="submit"
                disabled={loading || !userId}
                className="flex w-full md:w-auto min-w-[200px] items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 px-6 text-sm font-semibold text-white shadow-md hover:bg-indigo-550 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{loadingStep}</span>
                  </>
                ) : (
                  "Analyze & Extract filters"
                )}
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Review and Adjust Extracted Filters */}
        {step === 2 && aiSuggestions && (
          <div className="space-y-8 animate-fadeIn">
            {/* Section: AI Extracted Screening Filters */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 border-b border-zinc-150 pb-2 dark:border-zinc-800">
                <Sparkles className="h-5 w-5 text-indigo-500" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-650 dark:text-indigo-400">
                  AI Screening Filters (Editable Review)
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Min Experience */}
                <div>
                  <label htmlFor="minExp" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                    Minimum Experience (Years)
                  </label>
                  <div className="relative mt-1">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <Award className="h-4 w-4 text-zinc-400" />
                    </div>
                    <input
                      id="minExp"
                      type="number"
                      min={0}
                      value={editedMinExp}
                      onChange={e => setEditedMinExp(Number(e.target.value))}
                      className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Min Education */}
                <div>
                  <label htmlFor="minEdu" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                    Minimum Education Level
                  </label>
                  <div className="relative mt-1">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <GraduationCap className="h-4 w-4 text-zinc-400" />
                    </div>
                    <select
                      id="minEdu"
                      value={editedMinEdu}
                      onChange={e => setEditedMinEdu(e.target.value)}
                      className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    >
                      <option value="High School">High School</option>
                      <option value="Bachelors">Bachelors</option>
                      <option value="Masters">Masters</option>
                      <option value="PhD">PhD</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                {/* Required Skills tags */}
                <div className="md:col-span-2">
                  <label htmlFor="skillsReview" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                    Required Candidate Skills
                  </label>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Adjust the AI suggestions. Type skill and press Enter.
                  </p>
                  
                  <div className="relative mt-2 flex items-center gap-2">
                    <input
                      id="skillsReview"
                      type="text"
                      value={skillInput}
                      onChange={e => setSkillInput(e.target.value)}
                      onKeyDown={handleAddSkill}
                      placeholder="React, CSS..."
                      className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 px-3.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    />
                    <button
                      type="button"
                      onClick={addSkillBtn}
                      className="rounded-lg bg-zinc-900 p-2.5 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 transition-colors"
                    >
                      <Plus className="h-5 w-5" />
                    </button>
                  </div>

                  {editedSkills.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {editedSkills.map(tag => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-750 dark:bg-indigo-950/40 dark:text-indigo-355"
                        >
                          {tag}
                          <button
                            type="button"
                            onClick={() => handleRemoveSkill(tag)}
                            className="hover:text-indigo-900 dark:hover:text-indigo-200"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Step 2 Actions */}
            <div className="border-t border-zinc-150 pt-6 dark:border-zinc-800 flex justify-between gap-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={loading}
                className="flex items-center justify-center rounded-xl border border-zinc-300 py-3 px-6 text-sm font-semibold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-350 dark:hover:bg-zinc-900 transition-colors"
              >
                Back to edit Details
              </button>

              <button
                type="button"
                onClick={handleSubmit(onFinalSubmit)}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 px-6 text-sm font-semibold text-white shadow-md hover:bg-indigo-550 disabled:opacity-50 disabled:cursor-not-allowed transition-all min-w-[200px]"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>{loadingStep}</span>
                  </>
                ) : (
                  "Confirm & Post Job"
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
