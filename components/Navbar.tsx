"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { 
  LayoutDashboard, 
  Search,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface NavbarUser {
  name: string;
  email: string;
  role: string;
}

export default function Navbar() {
  const [user, setUser] = useState<NavbarUser | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const isActive = (path: string) => {
    return pathname === path || (path !== "/" && pathname.startsWith(path));
  };

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        const { data: profile } = await supabase
          .from("users")
          .select("full_name, email, role")
          .eq("id", authUser.id)
          .single();

        if (profile) {
          setUser({
            name: profile.full_name,
            email: profile.email,
            role: profile.role,
          });
        }
      } else {
        setUser(null);
      }
    };

    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      checkUser();
    });

    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);

    // Detect dark mode using MutationObserver on documentElement
    setIsDark(document.documentElement.classList.contains("dark"));
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      subscription.unsubscribe();
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, []);

  const getDashboardUrl = () => {
    if (!user) return "/login";
    if (user.role === "hr") return "/dashboard/hr";
    if (user.role === "superadmin") return "/dashboard/superadmin";
    return "/dashboard/seeker";
  };

  return (
    <header className="sticky top-0 z-50 w-full transition-all duration-300 py-3 bg-transparent pointer-events-none">
      <div 
        className={`mx-auto flex items-center justify-between transition-all duration-300 pointer-events-auto ${
          scrolled 
            ? "max-w-5xl rounded-full border border-zinc-200/80 bg-white/70 shadow-md backdrop-blur-xl px-6 md:px-8 py-2.5 dark:border-zinc-800/85 dark:bg-zinc-950/70"
            : "max-w-7xl border-b border-transparent bg-transparent px-4 sm:px-6 lg:px-8 py-4"
        }`}
      >
        {/* Logo */}
        <Link href="/" className="flex items-center group">
          <div className="relative flex items-center justify-center overflow-hidden bg-transparent p-0">
            <Image 
              src="/logo.png" 
              alt="HireLens Logo" 
              width={40}
              height={40}
              className="h-10 w-auto object-contain transition-all duration-500" 
              priority
            />
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-6">
          {!user ? (
            <>
              <a
                href="/#home"
                className="text-xs font-bold uppercase tracking-widest text-zinc-700 hover:text-indigo-655 dark:text-zinc-300 dark:hover:text-indigo-400 px-3.5 py-1.5 rounded-xl transition-all hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40"
              >
                Home
              </a>
              <a
                href="/#about"
                className="text-xs font-bold uppercase tracking-widest text-zinc-700 hover:text-indigo-655 dark:text-zinc-300 dark:hover:text-indigo-400 px-3.5 py-1.5 rounded-xl transition-all hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40"
              >
                About
              </a>
              <a
                href="/#vision"
                className="text-xs font-bold uppercase tracking-widest text-zinc-700 hover:text-indigo-655 dark:text-zinc-300 dark:hover:text-indigo-400 px-3.5 py-1.5 rounded-xl transition-all hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40"
              >
                Our Vision
              </a>
              <a
                href="/#features"
                className="text-xs font-bold uppercase tracking-widest text-zinc-700 hover:text-indigo-655 dark:text-zinc-300 dark:hover:text-indigo-400 px-3.5 py-1.5 rounded-xl transition-all hover:bg-zinc-100/60 dark:hover:bg-zinc-800/40"
              >
                Features
              </a>
            </>
          ) : (
            <Link
              href={getDashboardUrl()}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                isActive("/dashboard")
                  ? "text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/20"
                  : "text-zinc-700 hover:bg-zinc-100/60 dark:text-zinc-350 dark:hover:bg-zinc-800/40 hover:text-indigo-600 dark:hover:text-indigo-400"
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              Dashboard
            </Link>
          )}
        </nav>

        {/* Desktop Auth Actions */}
        <div className="hidden md:flex items-center gap-4">
          {!user && (
            <a
              href="https://wa.me/923484477949"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-zinc-200/80 bg-white/50 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-zinc-700 hover:text-indigo-650 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:text-indigo-400 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              Support
            </a>
          )}
        </div>

        {/* Mobile View Controls */}
        <div className="flex md:hidden items-center gap-3">
          {user ? (
            <Link
              href={getDashboardUrl()}
              className="flex items-center gap-1.5 rounded-xl border border-zinc-200/80 bg-white/50 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-zinc-700 hover:text-indigo-650 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:text-indigo-400 transition-all"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              Dashboard
            </Link>
          ) : (
            /* Hamburger Menu Toggle */
            <button
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Toggle Navigation Menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-200/80 bg-white/50 text-zinc-700 hover:bg-white hover:text-indigo-655 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:text-indigo-400 dark:hover:bg-zinc-950/50 transition-all pointer-events-auto cursor-pointer"
            >
              <div className="relative w-5 h-5 flex items-center justify-center">
                <span className={`absolute left-0 w-5 h-0.5 bg-current rounded-full transition-all duration-300 ${isOpen ? "rotate-45" : "-translate-y-1.5"}`} />
                <span className={`absolute left-0 w-5 h-0.5 bg-current rounded-full transition-all duration-300 ${isOpen ? "opacity-0" : "opacity-100"}`} />
                <span className={`absolute left-0 w-5 h-0.5 bg-current rounded-full transition-all duration-300 ${isOpen ? "-rotate-45" : "translate-y-1.5"}`} />
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Drawer Overlay & Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs z-40 md:hidden pointer-events-auto"
            />

            {/* Slide-out Sidebar Drawer */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed top-0 right-0 bottom-0 h-screen w-[280px] bg-white/95 dark:bg-zinc-950/95 backdrop-blur-xl border-l border-zinc-200/80 dark:border-zinc-850/80 shadow-2xl z-50 p-6 flex flex-col gap-6 md:hidden pointer-events-auto"
            >
              {/* Drawer Header with Close Button */}
              <div className="flex items-center justify-end pb-4 border-b border-zinc-200/60 dark:border-zinc-850/60">
                <button
                  onClick={() => setIsOpen(false)}
                  aria-label="Close Menu"
                  className="p-1.5 rounded-lg border border-zinc-200/80 hover:bg-zinc-50 text-zinc-700 dark:border-zinc-800 dark:hover:bg-zinc-900 dark:text-zinc-300 transition-all cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Navigation Links */}
              <div className="flex flex-col gap-2.5">
                <a
                  href="/#home"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 p-3 rounded-xl text-xs font-bold uppercase tracking-wider text-zinc-700 hover:bg-zinc-100/60 dark:text-zinc-300 dark:hover:bg-zinc-800/40 transition-all"
                >
                  Home
                </a>
                <a
                  href="/#about"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 p-3 rounded-xl text-xs font-bold uppercase tracking-wider text-zinc-700 hover:bg-zinc-100/60 dark:text-zinc-300 dark:hover:bg-zinc-800/40 transition-all"
                >
                  About
                </a>
                <a
                  href="/#vision"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 p-3 rounded-xl text-xs font-bold uppercase tracking-wider text-zinc-700 hover:bg-zinc-100/60 dark:text-zinc-300 dark:hover:bg-zinc-800/40 transition-all"
                >
                  Our Vision
                </a>
                <a
                  href="/#features"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 p-3 rounded-xl text-xs font-bold uppercase tracking-wider text-zinc-700 hover:bg-zinc-100/60 dark:text-zinc-300 dark:hover:bg-zinc-800/40 transition-all"
                >
                  Features
                </a>
                {user && (
                  <>
                    <Link
                      href="/jobs"
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center gap-3 p-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                        isActive("/jobs")
                          ? "bg-indigo-50/80 text-indigo-655 dark:bg-indigo-950/40 dark:text-indigo-400"
                          : "text-zinc-700 hover:bg-zinc-100/60 dark:text-zinc-300 dark:hover:bg-zinc-800/40"
                      }`}
                    >
                      <Search className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                      Browse Jobs
                    </Link>

                    <Link
                      href={getDashboardUrl()}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center gap-3 p-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                        isActive("/dashboard")
                          ? "bg-indigo-50/80 text-indigo-655 dark:bg-indigo-950/40 dark:text-indigo-400"
                          : "text-zinc-700 hover:bg-zinc-100/60 dark:text-zinc-300 dark:hover:bg-zinc-800/40"
                      }`}
                    >
                      <LayoutDashboard className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                      Dashboard
                    </Link>
                  </>
                )}
                <a
                  href="https://wa.me/923484477949"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 p-3 rounded-xl text-xs font-bold uppercase tracking-wider text-indigo-650 bg-indigo-50/50 hover:bg-indigo-100/50 dark:text-indigo-400 dark:bg-indigo-950/20 dark:hover:bg-indigo-950/40 transition-all mt-4 justify-center"
                >
                  Support
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
