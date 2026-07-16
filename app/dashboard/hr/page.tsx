import type { Metadata } from "next";
import HRDashboard from "./HRDashboard";

export const metadata: Metadata = {
  title: "HR Recruiter Dashboard - HireLens",
  description: "Manage posted job listings, track candidate applications, and publish new roles.",
};

export default function HRDashboardPage() {
  return (
    <div className="flex-1 bg-zinc-50 dark:bg-zinc-950">
      <HRDashboard />
    </div>
  );
}
