import SuperadminDashboard from "./SuperadminDashboard";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Superadmin Control Center | HireLens",
  description: "Enterprise administration dashboard for user management, moderation, and career insights.",
};

export default function SuperadminPage() {
  return <SuperadminDashboard />;
}
