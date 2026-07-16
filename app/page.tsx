import type { Metadata } from "next";
import HomeClient from "@/components/HomeClient";

export const metadata: Metadata = {
  title: "Next-Gen Recruitment Platform | HireLens",
  description: "Connect instantly with top talent or find your next career opportunity. Seamless applications, powerful role management, and elegant UI.",
  openGraph: {
    title: "Next-Gen Recruitment Platform | HireLens",
    description: "Connect instantly with top talent or find your next career opportunity. Seamless applications, powerful role management, and elegant UI.",
    type: "website",
    url: "https://hirelens.co",
    images: [
      {
        url: "/og-home.png",
        width: 1200,
        height: 630,
        alt: "HireLens Next-Gen Recruiting Portal",
      },
    ],
  },
};

export default function Home() {
  return <HomeClient />;
}
