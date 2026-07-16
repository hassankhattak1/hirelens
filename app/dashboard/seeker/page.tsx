import type { Metadata } from "next";
import SeekerDashboard from "./SeekerDashboard";

export const metadata: Metadata = {
  title: "Candidate Dashboard - HireLens",
  description: "Track your job applications, view status updates, and manage your profile.",
};

export default function SeekerDashboardPage() {
  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <SeekerDashboard />
    </div>
  );
}
