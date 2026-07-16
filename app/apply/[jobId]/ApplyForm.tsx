"use client";

import { useForm } from "react-hook-form";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Loader2, FileText, Upload, CheckCircle2, AlertCircle, Plus, X, Globe, Link2, User, Mail, Phone, Briefcase, Calendar, GraduationCap, MapPin } from "lucide-react";
import { extractTextFromPdf } from "@/lib/client-pdf-parser";

interface ApplyFormProps {
  jobId: string;
  jobTitle: string;
}

interface ApplyInputs {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  dob?: string;
  currentJobTitle?: string;
  experienceYears: number;
  currentEmployer?: string;
  expectedSalary?: number;
  noticePeriod?: string;
  education: string;
  fieldOfStudy?: string;
  institutionName?: string;
  coverLetter?: string;
  linkedinUrl?: string;
  portfolioUrl?: string;
  workAuthorized: boolean;
  terms: boolean;
  resume: FileList;
}

export default function ApplyForm({ jobId, jobTitle }: ApplyFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  
  // Custom skills tag state
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [skillsError, setSkillsError] = useState("");

  // Live character counter state
  const [coverLetterCharCount, setCoverLetterCharCount] = useState(0);

  // Selected file details state
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string } | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ApplyInputs>({
    defaultValues: {
      education: "Bachelors",
      noticePeriod: "Immediate",
    }
  });

  const resumeFile = watch("resume");
  const coverLetterValue = watch("coverLetter");

  // Pre-fill user data
  useEffect(() => {
    async function getSession() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
        setValue("email", user.email || "");
        
        // Fetch profile details if available
        const { data: profile } = await supabase
          .from("users")
          .select("full_name, phone")
          .eq("id", user.id)
          .maybeSingle();

        if (profile) {
          setValue("fullName", profile.full_name || "");
          setValue("phone", profile.phone || "");
        }
      } else {
        setErrorMsg("Please log in as a Job Seeker to apply for this job.");
      }
    }
    getSession();
  }, [setValue]);

  // File selection updates
  useEffect(() => {
    if (resumeFile && resumeFile.length > 0) {
      const file = resumeFile[0];
      const sizeInMB = (file.size / (1024 * 1024)).toFixed(2);
      setSelectedFile({
        name: file.name,
        size: `${sizeInMB} MB`
      });
    } else {
      setSelectedFile(null);
    }
  }, [resumeFile]);

  // Live character counter updates
  useEffect(() => {
    setCoverLetterCharCount(coverLetterValue?.length || 0);
  }, [coverLetterValue]);

  // Skill Tag Handlers
  const handleAddSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const cleaned = skillInput.trim().replace(/,/g, "");
      if (cleaned) {
        if (skills.includes(cleaned)) {
          setSkillsError("Skill tag already exists.");
        } else {
          setSkills(prev => [...prev, cleaned]);
          setSkillInput("");
          setSkillsError("");
        }
      }
    }
  };

  const addSkillBtn = () => {
    const cleaned = skillInput.trim().replace(/,/g, "");
    if (cleaned) {
      if (skills.includes(cleaned)) {
        setSkillsError("Skill tag already exists.");
      } else {
        setSkills(prev => [...prev, cleaned]);
        setSkillInput("");
        setSkillsError("");
      }
    }
  };

  const handleRemoveSkill = (tagToRemove: string) => {
    setSkills(prev => prev.filter(tag => tag !== tagToRemove));
  };

  // Submit Application handler
  const onSubmit = async (data: ApplyInputs) => {
    if (!userId) {
      setErrorMsg("You must be logged in to submit an application.");
      return;
    }

    if (skills.length === 0) {
      setSkillsError("At least one key skill must be added.");
      return;
    }

    const file = data.resume[0];
    if (!file) {
      setErrorMsg("Please upload your resume.");
      return;
    }

    // Client-side file type and size validation
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setErrorMsg("Invalid file format. Only PDF documents are allowed.");
      return;
    }

    const MAX_SIZE = 5 * 1024 * 1024; // 5MB
    if (file.size > MAX_SIZE) {
      setErrorMsg("File exceeds maximum size limit of 5MB.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");
    setPdfError(null);

    let resumeText = "";
    try {
      setLoadingStep("Extracting resume text client-side...");
      resumeText = await extractTextFromPdf(file);
      if (!resumeText.trim()) {
        throw new Error("Empty text");
      }
    } catch (err: any) {
      setPdfError("Could not read text from this PDF. Please ensure it's a text-based PDF, not a scanned image.");
      setErrorMsg("Could not read text from this PDF. Please ensure it's a text-based PDF, not a scanned image.");
      setLoading(false);
      return;
    }

    try {
      // Step 1: Upload resume file
      setLoadingStep("Uploading resume...");
      const uploadFormData = new FormData();
      uploadFormData.append("file", file);
      uploadFormData.append("userId", userId);

      const uploadRes = await fetch("/api/resumes/upload", {
        method: "POST",
        body: uploadFormData,
      });

      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) {
        throw new Error(uploadData.error || "Failed to upload resume to storage.");
      }

      const resumeUrl = uploadData.url;

      // Step 2: Parse resume content with AI (fallback)
      setLoadingStep("Analyzing resume...");
      let parsedResponse = { years_experience: 0, education: "High School", skills: [] as string[] };
      try {
        const parseRes = await fetch("/api/resumes/parse", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ resumeText }),
        });
        if (parseRes.ok) {
          const parsed = await parseRes.json();
          parsedResponse = parsed;
        }
      } catch (parseErr) {
        console.warn("Resume parsing failed, using form values:", parseErr);
      }

      // Step 3: Call applications apply endpoint with merged details
      setLoadingStep("Submitting application...");
      
      const payloadParsedData = {
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        location: data.location,
        dob: data.dob || null,
        currentJobTitle: data.currentJobTitle || null,
        currentEmployer: data.currentEmployer || null,
        expectedSalary: data.expectedSalary || null,
        noticePeriod: data.noticePeriod || null,
        fieldOfStudy: data.fieldOfStudy || null,
        institutionName: data.institutionName || null,
        coverLetter: data.coverLetter || null,
        linkedinUrl: data.linkedinUrl || null,
        portfolioUrl: data.portfolioUrl || null,
        workAuthorized: data.workAuthorized,
        // Merged / overridden values
        years_experience: data.experienceYears !== undefined ? Number(data.experienceYears) : parsedResponse.years_experience,
        education: data.education || parsedResponse.education,
        skills: skills.length > 0 ? skills : parsedResponse.skills,
      };

      const applyRes = await fetch("/api/applications/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobId,
          jobSeekerId: userId,
          resumeUrl,
          parsedData: payloadParsedData,
        }),
      });

      const applyData = await applyRes.json();
      if (!applyRes.ok) {
        throw new Error(applyData.error || "Failed to finalize job application.");
      }

      setSuccessMsg("Application submitted successfully!");
      setShowSuccessModal(true);
      setLoading(false);
      setLoadingStep("");
    } catch (err: any) {
      setErrorMsg(err?.message || "An unexpected error occurred during submission.");
      setLoading(false);
      setLoadingStep("");
    }
  };

  return (
    <div className="mx-auto w-full max-w-3xl rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl dark:border-zinc-800 dark:bg-zinc-950 sm:p-10">
      <div className="mb-8 border-b border-zinc-150 pb-6 dark:border-zinc-800">
        <h3 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest">
          Application Form
        </h3>
        <h2 className="text-3xl font-black text-zinc-900 dark:text-white mt-1">
          {jobTitle}
        </h2>
      </div>

      {errorMsg && (
        <div className="mb-8 flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm font-semibold text-red-700 dark:bg-red-950/30 dark:text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="mb-8 flex items-start gap-3 rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-450">
          <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {/* Section: Personal Information */}
        <div className="space-y-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 border-b border-zinc-100 pb-2 dark:border-zinc-800">
            Personal Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="fullName" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <User className="h-4 w-4 text-zinc-400" />
                </div>
                <input
                  id="fullName"
                  type="text"
                  className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  placeholder="John Doe"
                  disabled={loading || !userId}
                  {...register("fullName", { required: "Full name is required" })}
                />
              </div>
              {errors.fullName && (
                <p className="mt-1 text-xs text-red-500">{errors.fullName.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Email Address <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Mail className="h-4 w-4 text-zinc-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  placeholder="john@example.com"
                  disabled={loading || !userId}
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email address format",
                    },
                  })}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Phone className="h-4 w-4 text-zinc-400" />
                </div>
                <input
                  id="phone"
                  type="tel"
                  className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  placeholder="+1 (555) 000-0000"
                  disabled={loading || !userId}
                  {...register("phone", {
                    required: "Phone number is required",
                    pattern: {
                      value: /^(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/,
                      message: "Invalid phone number format",
                    },
                  })}
                />
              </div>
              {errors.phone && (
                <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="location" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Location / City <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <MapPin className="h-4 w-4 text-zinc-400" />
                </div>
                <input
                  id="location"
                  type="text"
                  className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  placeholder="San Francisco, USA"
                  disabled={loading || !userId}
                  {...register("location", { required: "Location is required" })}
                />
              </div>
              {errors.location && (
                <p className="mt-1 text-xs text-red-500">{errors.location.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="dob" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Date of Birth
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Calendar className="h-4 w-4 text-zinc-400" />
                </div>
                <input
                  id="dob"
                  type="date"
                  className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  disabled={loading || !userId}
                  {...register("dob")}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section: Professional Information */}
        <div className="space-y-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 border-b border-zinc-100 pb-2 dark:border-zinc-800">
            Professional Information
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="currentJobTitle" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Current Job Title
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Briefcase className="h-4 w-4 text-zinc-400" />
                </div>
                <input
                  id="currentJobTitle"
                  type="text"
                  className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3 text-sm placeholder-zinc-455 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  placeholder="Frontend Engineer"
                  disabled={loading || !userId}
                  {...register("currentJobTitle")}
                />
              </div>
            </div>

            <div>
              <label htmlFor="experienceYears" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Years of Experience <span className="text-red-500">*</span>
              </label>
              <input
                id="experienceYears"
                type="number"
                min={0}
                className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white py-2.5 px-3.5 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                placeholder="2"
                disabled={loading || !userId}
                {...register("experienceYears", {
                  required: "Experience years is required",
                  min: { value: 0, message: "Experience cannot be negative" }
                })}
              />
              {errors.experienceYears && (
                <p className="mt-1 text-xs text-red-500">{errors.experienceYears.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="currentEmployer" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Current / Last Employer
              </label>
              <input
                id="currentEmployer"
                type="text"
                className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white py-2.5 px-3.5 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                placeholder="Google Inc"
                disabled={loading || !userId}
                {...register("currentEmployer")}
              />
            </div>

            <div>
              <label htmlFor="expectedSalary" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Expected Salary (USD/yr)
              </label>
              <input
                id="expectedSalary"
                type="number"
                className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white py-2.5 px-3.5 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                placeholder="100000"
                disabled={loading || !userId}
                {...register("expectedSalary")}
              />
            </div>

            <div>
              <label htmlFor="noticePeriod" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Notice Period / Availability
              </label>
              <select
                id="noticePeriod"
                className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white py-2.5 px-3.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                disabled={loading || !userId}
                {...register("noticePeriod")}
              >
                <option value="Immediate">Immediate</option>
                <option value="2 Weeks">2 Weeks</option>
                <option value="1 Month">1 Month</option>
                <option value="2+ Months">2+ Months</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section: Education */}
        <div className="space-y-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 border-b border-zinc-100 pb-2 dark:border-zinc-800">
            Education
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="education" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Highest Education Level <span className="text-red-500">*</span>
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <GraduationCap className="h-4 w-4 text-zinc-400" />
                </div>
                <select
                  id="education"
                  className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  disabled={loading || !userId}
                  {...register("education", { required: "Education level is required" })}
                >
                  <option value="High School">High School</option>
                  <option value="Bachelors">Bachelors</option>
                  <option value="Masters">Masters</option>
                  <option value="PhD">PhD</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="fieldOfStudy" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Field of Study / Degree
              </label>
              <input
                id="fieldOfStudy"
                type="text"
                className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white py-2.5 px-3.5 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                placeholder="Computer Science"
                disabled={loading || !userId}
                {...register("fieldOfStudy")}
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="institutionName" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Institution Name
              </label>
              <input
                id="institutionName"
                type="text"
                className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white py-2.5 px-3.5 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                placeholder="Stanford University"
                disabled={loading || !userId}
                {...register("institutionName")}
              />
            </div>
          </div>
        </div>

        {/* Section: Skills */}
        <div className="space-y-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 border-b border-zinc-100 pb-2 dark:border-zinc-800">
            Skills
          </h3>
          
          <div>
            <label htmlFor="skills" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              Key Skills <span className="text-red-500">*</span>
            </label>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Press Enter or type a comma to add a skill tag. At least 1 skill is required.
            </p>
            <div className="relative mt-2 flex items-center gap-2">
              <input
                id="skills"
                type="text"
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                onKeyDown={handleAddSkill}
                placeholder="React, Python, AWS..."
                className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 px-3.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                disabled={loading || !userId}
              />
              <button
                type="button"
                onClick={addSkillBtn}
                className="rounded-lg bg-zinc-900 p-2.5 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100 transition-colors"
                disabled={loading || !userId}
              >
                <Plus className="h-5 w-5" />
              </button>
            </div>
            {skillsError && (
              <p className="mt-1 text-xs text-red-500">{skillsError}</p>
            )}
            
            {/* Tag chips */}
            {skills.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {skills.map(tag => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-750 dark:bg-indigo-950/40 dark:text-indigo-350"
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

        {/* Section: Application Details */}
        <div className="space-y-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 border-b border-zinc-100 pb-2 dark:border-zinc-800">
            Application Details
          </h3>
          
          <div className="space-y-6">
            {/* Resume Upload */}
            <div>
              <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                Resume Upload (PDF only, Max 5MB) <span className="text-red-500">*</span>
              </label>
              <div className="mt-2 flex justify-center rounded-xl border-2 border-dashed border-zinc-300 px-6 py-6 dark:border-zinc-800">
                <div className="space-y-1 text-center">
                  <Upload className="mx-auto h-10 w-10 text-zinc-400" />
                  <div className="flex text-sm text-zinc-650 dark:text-zinc-400 justify-center">
                    <label
                      htmlFor="resume"
                      className="relative cursor-pointer rounded-md font-semibold text-indigo-600 focus-within:outline-none hover:text-indigo-550 dark:text-indigo-400"
                    >
                      <span>Upload a file</span>
                      <input
                        id="resume"
                        type="file"
                        accept=".pdf"
                        className="sr-only"
                        disabled={loading || !userId}
                        {...register("resume", { required: "Resume file is required" })}
                      />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-zinc-550">PDF up to 5MB</p>
                </div>
              </div>
              {selectedFile && (
                <div className="mt-3 flex items-center justify-between rounded-lg bg-zinc-50 px-3 py-2 text-xs font-medium text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-indigo-500" />
                    <span className="truncate max-w-[200px] sm:max-w-md">{selectedFile.name}</span>
                  </div>
                  <span className="text-zinc-400">{selectedFile.size}</span>
                </div>
              )}
              {errors.resume && (
                <p className="mt-1 text-xs text-red-500">{errors.resume.message}</p>
              )}
              {pdfError && (
                <p className="mt-1 text-xs text-red-500">{pdfError}</p>
              )}
            </div>

            {/* Cover Letter */}
            <div>
              <div className="flex justify-between items-center">
                <label htmlFor="coverLetter" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Cover Letter (Optional)
                </label>
                <span className="text-xs text-zinc-400">
                  {coverLetterCharCount} / 1000 characters
                </span>
              </div>
              <textarea
                id="coverLetter"
                rows={5}
                maxLength={1000}
                placeholder="Tell the employer why you are a great fit..."
                className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white py-2.5 px-3.5 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                disabled={loading || !userId}
                {...register("coverLetter")}
              />
            </div>

            {/* Social Links */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="linkedinUrl" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  LinkedIn Profile URL
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Link2 className="h-4 w-4 text-zinc-400" />
                  </div>
                  <input
                    id="linkedinUrl"
                    type="text"
                    className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    placeholder="https://linkedin.com/in/username"
                    disabled={loading || !userId}
                    {...register("linkedinUrl", {
                      pattern: {
                        value: /^(https?:\/\/)?(www\.)?linkedin\.com\/in\/[a-zA-Z0-9_-]+\/?$/,
                        message: "Please enter a valid LinkedIn profile URL",
                      },
                    })}
                  />
                </div>
                {errors.linkedinUrl && (
                  <p className="mt-1 text-xs text-red-500">{errors.linkedinUrl.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="portfolioUrl" className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">
                  Portfolio / GitHub URL
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Globe className="h-4 w-4 text-zinc-400" />
                  </div>
                  <input
                    id="portfolioUrl"
                    type="text"
                    className="block w-full rounded-lg border border-zinc-300 bg-white py-2.5 pl-10 pr-3 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    placeholder="https://github.com/username"
                    disabled={loading || !userId}
                    {...register("portfolioUrl", {
                      pattern: {
                        value: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/,
                        message: "Please enter a valid portfolio URL",
                      },
                    })}
                  />
                </div>
                {errors.portfolioUrl && (
                  <p className="mt-1 text-xs text-red-500">{errors.portfolioUrl.message}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Section: Consent */}
        <div className="space-y-4 border-t border-zinc-150 pt-6 dark:border-zinc-800">
          <div className="flex items-start">
            <div className="flex h-5 items-center">
              <input
                id="workAuthorized"
                type="checkbox"
                className="h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
                disabled={loading || !userId}
                {...register("workAuthorized", { required: "Work authorization consent is required" })}
              />
            </div>
            <div className="ml-3 text-sm">
              <label htmlFor="workAuthorized" className="font-semibold text-zinc-650 dark:text-zinc-300">
                I am eligible to work in this location <span className="text-red-500">*</span>
              </label>
              {errors.workAuthorized && (
                <p className="mt-1 text-xs text-red-500">{errors.workAuthorized.message}</p>
              )}
            </div>
          </div>

          <div className="flex items-start">
            <div className="flex h-5 items-center">
              <input
                id="terms"
                type="checkbox"
                className="h-4 w-4 rounded border-zinc-300 text-indigo-600 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
                disabled={loading || !userId}
                {...register("terms", { required: "You must accept the terms & privacy policy" })}
              />
            </div>
            <div className="ml-3 text-sm">
              <label htmlFor="terms" className="font-semibold text-zinc-655 dark:text-zinc-300">
                I agree to the Terms &amp; Conditions and Privacy Policy <span className="text-red-500">*</span>
              </label>
              {errors.terms && (
                <p className="mt-1 text-xs text-red-500">{errors.terms.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Submit Section */}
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
              "Submit Application"
            )}
          </button>
        </div>
      </form>

      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl text-center border border-zinc-200">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500 mb-4" />
            <h3 className="text-xl font-bold text-zinc-900">Application Submitted!</h3>
            <p className="text-sm text-zinc-500 mt-2">
              Your application for &quot;{jobTitle}&quot; has been received successfully. Our team will review your qualifications.
            </p>
            <button
              onClick={() => {
                setShowSuccessModal(false);
                router.push("/dashboard/seeker");
              }}
              className="mt-6 w-full rounded-xl bg-indigo-650 py-3 text-sm font-semibold text-white shadow-md hover:bg-indigo-500 transition-colors"
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
