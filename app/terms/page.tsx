import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service | HireLens",
  description: "Read the terms of service governing your use of the HireLens recruitment and matching platform.",
};

export default function TermsOfService() {
  return (
    <div className="min-grow py-20 px-6 sm:py-28 lg:px-8 bg-zinc-50 dark:bg-zinc-950 transition-colors duration-1000">
      <div className="mx-auto max-w-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-8 sm:p-12 shadow-sm">
        
        {/* Navigation Back */}
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-550 hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400 mb-8 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        {/* Title */}
        <div className="flex items-center gap-4 mb-8">
          <div className="h-12 w-12 rounded-xl bg-indigo-550/10 text-indigo-650 flex items-center justify-center dark:bg-indigo-950/40 dark:text-indigo-400">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-zinc-900 dark:text-white sm:text-4xl">
              Terms of Service
            </h1>
            <p className="text-xs text-zinc-400 mt-1 uppercase tracking-widest font-semibold">
              Last Updated: July 16, 2026
            </p>
          </div>
        </div>

        {/* Contents */}
        <div className="prose prose-zinc dark:prose-invert max-w-none text-sm text-zinc-650 dark:text-zinc-300 space-y-6 leading-relaxed">
          <p>
            By accessing or submitting information to HireLens, you agree to comply with the terms and conditions outlined below.
          </p>

          <h3 className="text-lg font-bold text-zinc-900 dark:text-white pt-4 border-t border-zinc-100 dark:border-zinc-850">
            1. User Registration & Verification
          </h3>
          <p>
            Users are required to register using their authentic email addresses. Verification codes (OTP) will be sent via system channels to confirm user authentication prior to dashboard access.
          </p>

          <h3 className="text-lg font-bold text-zinc-900 dark:text-white pt-4 border-t border-zinc-100 dark:border-zinc-850">
            2. CV Submission Integrity
          </h3>
          <p>
            Applicants must upload genuine, authentic CV files representing their actual professional credentials. Any falsification or attempt to bypass eligibility match filters will result in automated candidate profile flagging or portal suspension.
          </p>

          <h3 className="text-lg font-bold text-zinc-900 dark:text-white pt-4 border-t border-zinc-100 dark:border-zinc-850">
            3. HR Postings and Moderation
          </h3>
          <p>
            Employers agree that all posted job descriptions will be moderated by system administrators. Listings that fail standard industry guidelines or contain discriminatory filtering rules will be rejected.
          </p>

          <h3 className="text-lg font-bold text-zinc-900 dark:text-white pt-4 border-t border-zinc-100 dark:border-zinc-850">
            4. Service Inquiries
          </h3>
          <p>
            For any dispute resolution, system access issues, or general account questions, support is available directly via our designated WhatsApp support channel.
          </p>
        </div>

      </div>
    </div>
  );
}
