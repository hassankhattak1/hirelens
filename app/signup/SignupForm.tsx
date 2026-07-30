"use client";

import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import {
  User,
  Briefcase,
  Mail,
  Phone,
  Lock,
  UserCheck,
  Loader2,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowLeft,
  KeyRound,
  Building2,
  Globe,
  GraduationCap,
  Sparkles,
  MapPin,
  Calendar
} from "lucide-react";
import Link from "next/link";

interface SignupInputs {
  name: string;
  email: string;
  phone: string;
  role: "hr" | "seeker";
  password?: string;
  // HR Extra details
  companyName?: string;
  companyWebsite?: string;
  // Seeker Extra details
  experienceYears?: string;
  education?: string;
  skills?: string;
  age?: string;
  location?: string;
}

interface OtpInputs {
  otp: string;
}

export default function SignupForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  // OTP step state
  const [showOtpStep, setShowOtpStep] = useState(false);
  const [savedFormData, setSavedFormData] = useState<SignupInputs | null>(null);
  const [resending, setResending] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    const checkSessionAndRedirect = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase
            .from("users")
            .select("role")
            .eq("id", user.id)
            .single();

          if (profile) {
            const dest = (profile.role === "superadmin" || user.email === "hassankhattak144@gmail.com")
              ? "/dashboard/superadmin"
              : (profile.role === "hr" ? "/dashboard/hr" : "/dashboard/seeker");
            router.replace(dest);
            return;
          }
        }
      } catch (err) {
        console.error("Session check failed:", err);
      }
      setCheckingSession(false);
    };
    checkSessionAndRedirect();
  }, [router]);


  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<SignupInputs>({
    defaultValues: {
      role: "seeker",
      education: "Bachelors",
      experienceYears: "0",
      age: "25",
    },
  });

  const {
    register: registerOtp,
    handleSubmit: handleOtpSubmit,
    formState: { errors: otpErrors },
  } = useForm<OtpInputs>();

  const selectedRole = watch("role");

  const onRegisterInitiate = async (data: SignupInputs) => {
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          role: data.role,
          fullName: data.name,
          phone: data.phone,
          // HR Extra details
          companyName: data.companyName,
          companyWebsite: data.companyWebsite,
          // Seeker Extra details
          experienceYears: data.experienceYears,
          education: data.education,
          skills: data.skills,
          age: data.age,
          location: data.location,
        }),
      });

      const resJson = await res.json();

      if (!res.ok) {
        setErrorMsg(resJson.error || "Failed to create account. Please try again.");
        setLoading(false);
        return;
      }

      setSavedFormData(data);
      setShowOtpStep(true);
      setSuccessMsg("Registration initiated. Please check your email for the verification code.");
    } catch (err: any) {
      setErrorMsg(err?.message || "An error occurred during registration. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const onOtpVerify = async (data: OtpInputs) => {
    if (!savedFormData) return;
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const verifyRes = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: savedFormData.email,
          otp: data.otp,
        }),
      });

      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) {
        setErrorMsg(verifyData.error || "Incorrect OTP code.");
        setLoading(false);
        return;
      }

      setSuccessMsg("Verification successful! You can now log in.");
      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err?.message || "An error occurred during account verification.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!savedFormData?.email) return;
    setResending(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: savedFormData.email }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to resend code.");
      }
      setSuccessMsg("A new verification code has been sent to your email.");
    } catch (err: any) {
      setErrorMsg(err.message || "Could not resend code.");
    } finally {
      setResending(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="flex flex-col items-center justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-605" />
      </div>
    );
  }

  if (showOtpStep && savedFormData) {
    return (
      <div className="w-full max-w-3xl space-y-8 rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl sm:p-10">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-650 mb-4">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-zinc-900">
            Verify Email
          </h2>
          <p className="mt-2 text-sm text-zinc-550">
            We sent a verification code to <span className="font-semibold text-zinc-850">{savedFormData.email}</span>.
          </p>
        </div>

        {errorMsg && (
          <div className="rounded-lg bg-red-50 p-4 text-xs font-semibold text-red-700 dark:bg-red-950/30 dark:text-red-400">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="rounded-lg bg-emerald-50 p-4 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-450">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleOtpSubmit(onOtpVerify)} className="space-y-6">
          <div>
            <label htmlFor="otp" className="block text-xs font-bold text-zinc-500 uppercase tracking-wider mb-2">
              Verification Code (6-digit)
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                <KeyRound className="h-4.5 w-4.5 text-zinc-400" />
              </div>
              <input
                id="otp"
                type="text"
                maxLength={6}
                placeholder="123456"
                className="block w-full rounded-xl border border-zinc-350 bg-white py-3 pl-11 pr-4 text-center text-lg font-black tracking-widest placeholder-zinc-300 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                {...registerOtp("otp", {
                  required: "Verification code is required",
                  pattern: {
                    value: /^\d{6}$/,
                    message: "Code must be exactly 6 digits, numeric only",
                  },
                })}
              />
            </div>
            {otpErrors.otp && (
              <p className="mt-1 text-xs text-red-500">{otpErrors.otp.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-violet-600 via-zinc-500 to-sky-500 min-h-[44px] py-2.5 text-base font-semibold text-white transition-all shadow-[0_0_20px_rgba(99,102,241,0.25)] hover:shadow-[0_0_35px_rgba(147,51,234,0.45)] dark:from-blue-400 dark:via-violet-400 dark:via-zinc-200 dark:to-sky-350 dark:text-zinc-950 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying OTP...
              </>
            ) : (
              "Verify & Complete Registration"
            )}
          </button>
        </form>

        <div className="flex flex-col items-center gap-3 mt-6 text-sm">
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={resending}
            className="font-semibold text-blue-605 hover:text-blue-700 disabled:opacity-50"
          >
            {resending ? "Resending code..." : "Resend code"}
          </button>

          <button
            type="button"
            onClick={() => {
              setShowOtpStep(false);
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className="flex items-center gap-1.5 text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300 font-semibold"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to registration details
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl space-y-8 rounded-2xl border border-zinc-200 bg-white p-8 shadow-xl sm:p-10">
      <div className="text-center">
        <h2 className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
          Create an account
        </h2>
        <p className="mt-2 text-sm text-zinc-550 dark:text-zinc-400">
          Join HireLens and configure your profile to get started.
        </p>
      </div>

      {errorMsg && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-400">
          {errorMsg}
        </div>
      )}

      <form className="space-y-5" onSubmit={handleSubmit(onRegisterInitiate)}>
        {/* Role Selector Tabs */}
        <div>
          <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">
            I want to register as:
          </label>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setValue("role", "seeker")}
              className={`flex items-center justify-center gap-2 rounded-xl border-2 min-h-[44px] py-2.5 text-base font-semibold transition-all ${selectedRole === "seeker"
                  ? "border-blue-600 bg-blue-50/50 text-blue-750"
                  : "border-zinc-200 text-zinc-505 hover:border-zinc-300 hover:text-zinc-700"
                }`}
            >
              <UserCheck className="h-4 w-4" />
              Job Seeker
            </button>
            <button
              type="button"
              onClick={() => setValue("role", "hr")}
              className={`flex items-center justify-center gap-2 rounded-xl border-2 min-h-[44px] py-2.5 text-base font-semibold transition-all ${selectedRole === "hr"
                  ? "border-blue-600 bg-blue-50/50 text-blue-750"
                  : "border-zinc-200 text-zinc-505 hover:border-zinc-300 hover:text-zinc-700"
                }`}
            >
              <Briefcase className="h-4 w-4" />
              HR / Employer
            </button>
          </div>
        </div>

        {/* Basic Information Section Header */}
        <div className="border-t border-zinc-150 pt-4 dark:border-zinc-800">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-4">
            Account Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Full Name */}
            <div>
              <label htmlFor="name" className="block text-xs font-bold text-zinc-650 dark:text-zinc-300 uppercase tracking-wide">
                Full Name
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <User className="h-4 w-4 text-zinc-400" />
                </div>
                <input
                  id="name"
                  type="text"
                  className="block w-full rounded-xl border border-zinc-350 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base placeholder-zinc-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  placeholder="Jane Doe"
                  {...register("name", { required: "Full name is required" })}
                />
              </div>
              {errors.name && (
                <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>
              )}
            </div>

            {/* Email Address */}
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-zinc-650 dark:text-zinc-300 uppercase tracking-wide">
                Email Address
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Mail className="h-4 w-4 text-zinc-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  className="block w-full rounded-xl border border-zinc-350 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base placeholder-zinc-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  placeholder="jane@company.com"
                  {...register("email", {
                    required: "Email is required",
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: "Invalid email format",
                    },
                  })}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label htmlFor="phone" className="block text-xs font-bold text-zinc-650 dark:text-zinc-300 uppercase tracking-wide">
                Phone Number
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Phone className="h-4 w-4 text-zinc-400" />
                </div>
                <input
                  id="phone"
                  type="tel"
                  className="block w-full rounded-xl border border-zinc-355 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base placeholder-zinc-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  placeholder="+1 (555) 000-0000"
                  {...register("phone", { required: "Phone number is required" })}
                />
              </div>
              {errors.phone && (
                <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-xs font-bold text-zinc-650 dark:text-zinc-300 uppercase tracking-wide">
                Password
              </label>
              <div className="relative mt-1">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Lock className="h-4 w-4 text-zinc-400" />
                </div>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="block w-full rounded-xl border border-zinc-350 bg-white min-h-[44px] py-2.5 pl-10 pr-11 text-base placeholder-zinc-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  placeholder="••••••••"
                  {...register("password", {
                    required: "Password is required",
                    minLength: {
                      value: 6,
                      message: "Password must be at least 6 characters",
                    },
                  })}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Dynamic HR Profile Section */}
        {selectedRole === "hr" && (
          <div className="border-t border-zinc-150 pt-4 dark:border-zinc-800 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Employer Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Company Name */}
              <div>
                <label htmlFor="companyName" className="block text-xs font-bold text-zinc-650 dark:text-zinc-300 uppercase tracking-wide">
                  Company Name
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Building2 className="h-4 w-4 text-zinc-400" />
                  </div>
                  <input
                    id="companyName"
                    type="text"
                    className="block w-full rounded-xl border border-zinc-350 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base placeholder-zinc-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    placeholder="Acme Corp"
                    {...register("companyName", { required: "Company name is required" })}
                  />
                </div>
                {errors.companyName && (
                  <p className="mt-1 text-xs text-red-500">{errors.companyName.message}</p>
                )}
              </div>

              {/* Company Website */}
              <div>
                <label htmlFor="companyWebsite" className="block text-xs font-bold text-zinc-650 dark:text-zinc-300 uppercase tracking-wide">
                  Company Website
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Globe className="h-4 w-4 text-zinc-400" />
                  </div>
                  <input
                    id="companyWebsite"
                    type="text"
                    className="block w-full rounded-xl border border-zinc-350 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base placeholder-zinc-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    placeholder="https://acme.com"
                    {...register("companyWebsite", {
                      pattern: {
                        value: /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([\/\w .-]*)*\/?$/,
                        message: "Please enter a valid URL format",
                      },
                    })}
                  />
                </div>
                {errors.companyWebsite && (
                  <p className="mt-1 text-xs text-red-500">{errors.companyWebsite.message}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Job Seeker Profile Section */}
        {selectedRole === "seeker" && (
          <div className="border-t border-zinc-150 pt-4 dark:border-zinc-800 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Professional Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Experience Years */}
              <div>
                <label htmlFor="experienceYears" className="block text-xs font-bold text-zinc-650 dark:text-zinc-300 uppercase tracking-wide">
                  Years of Experience
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Briefcase className="h-4 w-4 text-zinc-400" />
                  </div>
                  <input
                    id="experienceYears"
                    type="number"
                    min="0"
                    className="block w-full rounded-xl border border-zinc-350 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    {...register("experienceYears", { required: "Experience is required" })}
                  />
                </div>
                {errors.experienceYears && (
                  <p className="mt-1 text-xs text-red-500">{errors.experienceYears.message}</p>
                )}
              </div>

              {/* Education Free Text Input */}
              <div>
                <label htmlFor="education" className="block text-xs font-bold text-zinc-650 dark:text-zinc-300 uppercase tracking-wide">
                  Degree / Education
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <GraduationCap className="h-4 w-4 text-zinc-400" />
                  </div>
                  <input
                    id="education"
                    type="text"
                    placeholder="e.g. Bachelor of Science in Computer Science"
                    className="block w-full rounded-xl border border-zinc-350 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    {...register("education", { required: "Exact degree / education is required" })}
                  />
                </div>
                {errors.education && (
                  <p className="mt-1 text-xs text-red-500">{errors.education.message}</p>
                )}
              </div>

              {/* Age */}
              <div>
                <label htmlFor="age" className="block text-xs font-bold text-zinc-650 dark:text-zinc-300 uppercase tracking-wide">
                  Age
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Calendar className="h-4 w-4 text-zinc-400" />
                  </div>
                  <input
                    id="age"
                    type="number"
                    min="18"
                    max="100"
                    className="block w-full rounded-xl border border-zinc-350 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    {...register("age", { required: "Age is required" })}
                  />
                </div>
                {errors.age && (
                  <p className="mt-1 text-xs text-red-500">{errors.age.message}</p>
                )}
              </div>

              {/* Location */}
              <div>
                <label htmlFor="location" className="block text-xs font-bold text-zinc-650 dark:text-zinc-300 uppercase tracking-wide">
                  Location
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <MapPin className="h-4 w-4 text-zinc-400" />
                  </div>
                  <input
                    id="location"
                    type="text"
                    className="block w-full rounded-xl border border-zinc-350 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base placeholder-zinc-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    placeholder="New York, USA"
                    {...register("location", { required: "Location is required" })}
                  />
                </div>
                {errors.location && (
                  <p className="mt-1 text-xs text-red-500">{errors.location.message}</p>
                )}
              </div>

              {/* Skills Comma Separated */}
              <div className="md:col-span-2">
                <label htmlFor="skills" className="block text-xs font-bold text-zinc-650 dark:text-zinc-300 uppercase tracking-wide">
                  Skills (comma separated)
                </label>
                <div className="relative mt-1">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <Sparkles className="h-4 w-4 text-zinc-400" />
                  </div>
                  <input
                    id="skills"
                    type="text"
                    className="block w-full rounded-xl border border-zinc-350 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base placeholder-zinc-400 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    placeholder="React, TypeScript, Next.js, Node.js"
                    {...register("skills")}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-violet-600 via-zinc-500 to-sky-500 min-h-[44px] py-2.5 text-base font-semibold text-white transition-all shadow-[0_0_20px_rgba(99,102,241,0.25)] hover:shadow-[0_0_35px_rgba(147,51,234,0.45)] dark:from-blue-400 dark:via-violet-400 dark:via-zinc-200 dark:to-sky-350 dark:text-zinc-950 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer mt-4"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creating profile...
            </>
          ) : (
            "Create Account & Profile"
          )}
        </button>
      </form>

      <div className="text-center text-sm mt-6">
        <span className="text-zinc-550">Already have an account? </span>
        <Link href="/login" className="font-semibold text-blue-600 hover:text-blue-700">
          Sign In
        </Link>
      </div>
    </div>
  );
}
