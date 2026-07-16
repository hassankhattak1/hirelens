import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | HireLens",
  description: "Learn how we handle, process, and secure your personal and resume data.",
};

export default function PrivacyPolicy() {
  return (
    <div className="min-grow py-20 px-6 sm:py-28 lg:px-8 bg-zinc-50 dark:bg-zinc-950 transition-colors duration-1000">
      <div className="mx-auto max-w-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 sm:p-12 shadow-sm">
        
        {/* Navigation Back */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 mb-8 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        {/* Title */}
        <div className="flex items-center gap-4 mb-8">
          <div className="h-12 w-12 rounded-xl bg-indigo-50 text-indigo-650 flex items-center justify-center dark:bg-indigo-950/40 dark:text-indigo-400">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-zinc-900 dark:text-white sm:text-4xl">
              Privacy Policy
            </h1>
            <p className="text-xs text-zinc-400 mt-1 uppercase tracking-widest font-semibold">
              Last Updated: July 16, 2026
            </p>
          </div>
        </div>

        {/* Contents */}
        <div className="prose prose-zinc dark:prose-invert max-w-none text-sm text-zinc-650 dark:text-zinc-300 space-y-6 leading-relaxed">
          <p>
            Welcome to HireLens. We respect your privacy and are committed to protecting the personal data of both our job seekers and recruiting partners. This policy explains how we collect, store, and process candidate resumes and matching analytics.
          </p>

          <h3 className="text-lg font-bold text-zinc-900 dark:text-white pt-4 border-t border-zinc-100 dark:border-zinc-850">
            1. Information Collection & AI Extraction
          </h3>
          <p>
            When you register, upload a resume, or apply for jobs, we collect your contact details (full name, email, phone) and resume content. Our parsed extraction logic automatically determines years of experience, education rank, and core skills. AI-generated match summaries are processed securely via transient API nodes.
          </p>

          <h3 className="text-lg font-bold text-zinc-900 dark:text-white pt-4 border-t border-zinc-100 dark:border-zinc-850">
            2. Data Sharing and Employer Access
          </h3>
          <p>
            Your application metadata, parsing hashes, eligibility metrics, and AI scores are shared exclusively with the HR managers and recruitment partners listing the specific roles you apply to. We do not sell candidate profile information to third-party databases.
          </p>

          <h3 className="text-lg font-bold text-zinc-900 dark:text-white pt-4 border-t border-zinc-100 dark:border-zinc-850">
            3. Security Ledger Policy
          </h3>
          <p>
            Every submission transaction creates a cryptographically secured metadata package inside our database clusters. Your credentials and file vaults are protected by Row Level Security (RLS) layers through Supabase PostgreSQL protocols.
          </p>

          <h3 className="text-lg font-bold text-zinc-900 dark:text-white pt-4 border-t border-zinc-100 dark:border-zinc-850">
            4. Support Contacts
          </h3>
          <p>
            For privacy inquiries, database records removal, or data rectification, you can initiate immediate support by contacting our service team directly on our active support WhatsApp line.
          </p>
        </div>

      </div>
    </div>
  );
}
