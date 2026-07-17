"use client";

import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Mail, Lock, Loader2, Eye, EyeOff, Briefcase, AlertCircle } from "lucide-react";
import Link from "next/link";

interface LoginInputs {
  email: string;
  password?: string;
}

export default function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
    formState: { errors },
  } = useForm<LoginInputs>();

  const onSubmit = async (data: LoginInputs) => {
    setLoading(true);
    setErrorMsg("");

    try {
      // Special self-healing check: auto-initialize Superadmin credentials on clean DBs
      if (data.email === "hassankhattak144@gmail.com" && data.password === "P@kgdpgdp8809") {
        try {
          await fetch("/api/auth/superadmin-init", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: data.email, password: data.password })
          });
        } catch (initErr) {
          console.error("Auto init superadmin error:", initErr);
        }
      }

      // 1. Authenticate with Supabase directly on the client side
      const { data: authData, error: loginError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password || "",
      });

      if (loginError) {
        setErrorMsg(loginError.message);
        setLoading(false);
        return;
      }

      if (!authData.user) {
        setErrorMsg("Failed to retrieve user session details.");
        setLoading(false);
        return;
      }

      // 2. Fetch the user's role from the database users table
      const { data: profile, error: profileError } = await supabase
        .from("users")
        .select("role")
        .eq("id", authData.user.id)
        .single();

      if (profileError || !profile) {
        setErrorMsg("User profile was not found in the database.");
        setLoading(false);
        return;
      }

      // 3. Redirect to dashboard
      if (profile.role === "superadmin" || data.email === "hassankhattak144@gmail.com") {
        router.replace("/dashboard/superadmin");
      } else if (profile.role === "hr") {
        router.replace("/dashboard/hr");
      } else {
        router.replace("/dashboard/seeker");
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to sign in. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="flex flex-col items-center justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-605" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-md bg-white border border-zinc-200 rounded-2xl shadow-md p-8 sm:p-10 mx-auto">
      {/* Google-Style Header */}
      <div className="flex flex-col items-center text-center mb-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm mb-3">
          <Briefcase className="h-6 w-6" />
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-zinc-950">
          Sign in to HireLens
        </h2>
        <p className="mt-1.5 text-sm text-zinc-550">
          Use your HireLens account to continue
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 flex items-start gap-3 rounded-xl bg-red-50 p-4 text-xs font-semibold text-red-700 border border-red-100">
          <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Email Field */}
        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-zinc-700">
            Email Address <span className="text-red-500">*</span>
          </label>
          <div className="relative mt-1.5">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Mail className="h-4 w-4 text-zinc-400" />
            </div>
            <input
              id="email"
              type="email"
              className="block w-full rounded-lg border border-zinc-300 bg-white min-h-[44px] py-2.5 pl-10 pr-3 text-base placeholder-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              placeholder="you@example.com"
              disabled={loading}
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

        {/* Password Field */}
        <div>
          <label htmlFor="password" className="block text-sm font-semibold text-zinc-700">
            Password <span className="text-red-500">*</span>
          </label>
          <div className="relative mt-1.5">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Lock className="h-4 w-4 text-zinc-400" />
            </div>
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              className="block w-full rounded-lg border border-zinc-300 bg-white min-h-[44px] py-2.5 pl-10 pr-11 text-base placeholder-zinc-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
              placeholder="••••••••"
              disabled={loading}
              {...register("password", { required: "Password is required" })}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-400 hover:text-zinc-650 transition-colors"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>
          )}
        </div>

        {/* Primary Submit Button - Google Style Blue */}
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-violet-600 via-zinc-500 to-sky-500 min-h-[44px] py-2.5 px-4 text-base font-semibold text-white transition-all shadow-[0_0_20px_rgba(99,102,241,0.25)] hover:shadow-[0_0_35px_rgba(147,51,234,0.45)] dark:from-blue-400 dark:via-violet-400 dark:via-zinc-200 dark:to-sky-350 dark:text-zinc-950 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="h-4.5 w-4.5 animate-spin" />
              Signing in...
            </>
          ) : (
            "Sign In"
          )}
        </button>
      </form>

      <div className="text-center text-sm mt-6 pt-4 border-t border-zinc-150">
        <span className="text-zinc-500">New to HireLens? </span>
        <Link href="/signup" className="font-semibold text-blue-600 hover:text-blue-700">
          Create an account
        </Link>
      </div>
    </div>
  );
}
