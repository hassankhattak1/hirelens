import type { Metadata } from "next";
import SignupForm from "./SignupForm";

export const metadata: Metadata = {
  title: "Join HireLens - Sign Up",
  description: "Create an account on HireLens as an HR recruiter or Job Seeker to match jobs and talent.",
};

export default function SignupPage() {
  return (
    <div className="flex flex-1 items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-zinc-50 dark:bg-zinc-950">
      <SignupForm />
    </div>
  );
}
