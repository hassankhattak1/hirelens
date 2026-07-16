import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnimatedBackground from "@/components/AnimatedBackground";
import PageTransition from "@/components/PageTransition";
import CustomCursor from "@/components/CustomCursor";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HireLens - Next-Gen Hiring & Job Application Platform",
  description: "HireLens connects HR professionals with high-caliber job seekers. Streamline your hiring pipeline or apply for next-gen roles with a single, elegant platform.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://hirelens.co"),
  openGraph: {
    title: "HireLens - Next-Gen Hiring & Job Application Platform",
    description: "HireLens connects HR professionals with high-caliber job seekers. Streamline your hiring pipeline or apply for next-gen roles with a single, elegant platform.",
    type: "website",
    url: "https://hirelens.co",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "HireLens Platform Preview",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased relative`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col bg-white text-zinc-900 transition-colors duration-1000 dark:bg-zinc-950 dark:text-zinc-50 relative"
        suppressHydrationWarning
      >
        <AnimatedBackground />
        <CustomCursor />
        <Navbar />
        <main className="flex-grow flex flex-col relative z-10 pt-20 pb-16">
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer />
      </body>
    </html>
  );
}
