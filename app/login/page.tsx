import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Sign In - HireLens",
  description: "Access your dashboard to find jobs, apply, or manage job postings.",
};

export default function LoginPage() {
  return (
    <div className="flex flex-1 items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-zinc-50 dark:bg-zinc-950">
      <LoginForm />
    </div>
  );
}
