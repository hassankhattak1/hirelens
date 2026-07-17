"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowRight, Shield, Cpu, Zap, Target, Compass, Users, Award, Sparkles, Search, CheckCircle2 } from "lucide-react";
import { motion, useMotionValue, useSpring, useScroll, useTransform, useMotionTemplate } from "framer-motion";
import React, { useEffect, useState, useRef } from "react";
import InteractiveStars from "@/components/InteractiveStars";

export default function HomeClient() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [isBlack, setIsBlack] = useState(false);

  useEffect(() => {
    const checkSessionAndRedirect = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("users")
          .select("role")
          .eq("id", user.id)
          .single();
        if (profile) {
          const dest = (profile.role === "superadmin" || user.email === "hassankhattak144@gmail.com")
            ? "/dashboard/superadmin"
            : (profile.role === "hr" ? "/dashboard/hr" : "/dashboard/seeker");
          router.replace(dest);
        }
      }
    };
    checkSessionAndRedirect();
  }, [router]);
  const mouseX = useMotionValue(-500);
  const mouseY = useMotionValue(-500);

  const visionRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);

  // Toggle global dark mode class based on scrolling color states
  useEffect(() => {
    if (isBlack) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isBlack]);

  // 3D Carousel Scroll Animation Hooks based on global window scroll
  const { scrollY } = useScroll();
  const [featuresTop, setFeaturesTop] = useState(2500);
  const [featuresHeight, setFeaturesHeight] = useState(3500);

  useEffect(() => {
    const updateDimensions = () => {
      const el = document.getElementById("features");
      if (el) {
        setFeaturesTop(el.offsetTop);
        setFeaturesHeight(el.offsetHeight);
      }
    };
    updateDimensions();
    // Delay slightly to ensure layout rendering completes
    const timer = setTimeout(updateDimensions, 100);
    window.addEventListener("resize", updateDimensions);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updateDimensions);
    };
  }, []);

  const carouselProgress = useTransform(
    scrollY,
    [featuresTop, Math.max(featuresTop + 1, featuresTop + featuresHeight - 800)],
    [0, 1]
  );

  // Card 1 (Active at 0.0 to 0.15)
  const card1TranslateX = useTransform(carouselProgress, [0.0, 0.1, 0.2], [0, 0, -360]);
  const card1Scale = useTransform(carouselProgress, [0.0, 0.1, 0.2], [1.15, 1.15, 0.82]);
  const card1Opacity = useTransform(carouselProgress, [0.0, 0.1, 0.2, 0.25], [1, 1, 0.4, 0]);
  const card1BlurVal = useTransform(carouselProgress, [0.0, 0.1, 0.2], [0, 0, 6]);
  const card1Filter = useMotionTemplate`blur(${card1BlurVal}px)`;

  // Card 2 (Active at 0.2)
  const card2TranslateX = useTransform(carouselProgress, [0.05, 0.2, 0.35], [360, 0, -360]);
  const card2Scale = useTransform(carouselProgress, [0.05, 0.2, 0.35], [0.82, 1.15, 0.82]);
  const card2Opacity = useTransform(carouselProgress, [0.05, 0.12, 0.2, 0.28, 0.35], [0, 0.4, 1, 0.4, 0]);
  const card2BlurVal = useTransform(carouselProgress, [0.05, 0.2, 0.35], [6, 0, 6]);
  const card2Filter = useMotionTemplate`blur(${card2BlurVal}px)`;

  // Card 3 (Active at 0.4)
  const card3TranslateX = useTransform(carouselProgress, [0.25, 0.4, 0.55], [360, 0, -360]);
  const card3Scale = useTransform(carouselProgress, [0.25, 0.4, 0.55], [0.82, 1.15, 0.82]);
  const card3Opacity = useTransform(carouselProgress, [0.25, 0.32, 0.4, 0.48, 0.55], [0, 0.4, 1, 0.4, 0]);
  const card3BlurVal = useTransform(carouselProgress, [0.25, 0.4, 0.55], [6, 0, 6]);
  const card3Filter = useMotionTemplate`blur(${card3BlurVal}px)`;

  // Card 4 (Active at 0.6)
  const card4TranslateX = useTransform(carouselProgress, [0.45, 0.6, 0.75], [360, 0, -360]);
  const card4Scale = useTransform(carouselProgress, [0.45, 0.6, 0.75], [0.82, 1.15, 0.82]);
  const card4Opacity = useTransform(carouselProgress, [0.45, 0.52, 0.6, 0.68, 0.75], [0, 0.4, 1, 0.4, 0]);
  const card4BlurVal = useTransform(carouselProgress, [0.45, 0.6, 0.75], [6, 0, 6]);
  const card4Filter = useMotionTemplate`blur(${card4BlurVal}px)`;

  // Card 5 (Active at 0.8)
  const card5TranslateX = useTransform(carouselProgress, [0.65, 0.8, 0.95], [360, 0, -360]);
  const card5Scale = useTransform(carouselProgress, [0.65, 0.8, 0.95], [0.82, 1.15, 0.82]);
  const card5Opacity = useTransform(carouselProgress, [0.65, 0.72, 0.8, 0.88, 0.95], [0, 0.4, 1, 0.4, 0]);
  const card5BlurVal = useTransform(carouselProgress, [0.65, 0.8, 0.95], [6, 0, 6]);
  const card5Filter = useMotionTemplate`blur(${card5BlurVal}px)`;

  // Card 6 (Active at 1.0)
  const card6TranslateX = useTransform(carouselProgress, [0.85, 1.0, 1.0], [360, 0, 0]);
  const card6Scale = useTransform(carouselProgress, [0.85, 1.0, 1.0], [0.82, 1.15, 1.15]);
  const card6Opacity = useTransform(carouselProgress, [0.8, 0.88, 1.0, 1.0], [0, 0.4, 1, 1]);
  const card6BlurVal = useTransform(carouselProgress, [0.85, 1.0, 1.0], [6, 0, 0]);
  const card6Filter = useMotionTemplate`blur(${card6BlurVal}px)`;

  // Eased trailing motion for the mouse glow effect
  const springConfig = { damping: 30, stiffness: 120, mass: 0.6 };
  const glowX = useSpring(mouseX, springConfig);
  const glowY = useSpring(mouseY, springConfig);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left - 200);
    mouseY.set(e.clientY - rect.top - 200);
  };

  const handleMouseLeave = () => {
    mouseX.set(-500);
    mouseY.set(-500);
  };

  const buttonHover = {
    scale: 1.03,
    transition: { type: "spring", stiffness: 350, damping: 15 }
  };
  const buttonTap = { scale: 0.98 };

  const containerVariants = {
    initial: {},
    animate: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const childVariants = {
    initial: { opacity: 0, y: 30 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1]
      }
    },
  };

  return (
    <div 
      className={`relative flex-grow py-12 transition-colors duration-1000 ease-in-out ${
        isBlack ? "bg-zinc-950 text-white" : "bg-white text-zinc-900"
      }`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* Interactive starlights canvas (Fades in dynamically on dark slides) */}
      <InteractiveStars active={isBlack} />

      {/* Hero Section */}
      <motion.section 
        id="home"
        onViewportEnter={() => setIsBlack(false)}
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.15 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
        className="mx-auto max-w-7xl px-6 pt-4 pb-28 sm:pt-16 sm:pb-36 lg:px-8 relative z-10"
      >
        <motion.div 
          className="mx-auto max-w-4xl text-center"
          variants={containerVariants}
          initial="initial"
          animate="animate"
        >
          <motion.div 
            variants={childVariants}
            className="inline-flex items-center gap-x-2 rounded-full bg-indigo-50/80 px-4 py-1.5 text-xs font-semibold leading-6 text-indigo-755 ring-1 ring-indigo-755/10 ring-inset dark:bg-indigo-950/40 dark:text-indigo-300 dark:ring-indigo-500/20"
          >
            Now Live
            <span className="h-4 w-px bg-indigo-250 dark:bg-indigo-800" />
            <span className="flex items-center gap-1">
              Explore open roles <ArrowRight className="h-3 w-3" />
            </span>
          </motion.div>

          <motion.h1 
            variants={childVariants}
            className={`mt-8 text-5xl font-black tracking-tight sm:text-6xl md:text-7xl bg-gradient-to-r bg-clip-text text-transparent transition-all duration-1000 ${
              isBlack 
                ? "from-blue-400 via-violet-400 via-zinc-200 to-sky-350" 
                : "from-blue-600 via-violet-600 via-zinc-500 to-sky-500"
            }`}
          >
            Refining the Lens on Professional Recruitment
          </motion.h1>
          
          <motion.p 
            variants={childVariants}
            className="mt-8 text-lg md:text-xl leading-8 text-zinc-650 dark:text-zinc-300 max-w-2xl mx-auto"
          >
            HireLens bridges the gap between top-tier hiring managers and exceptional job seekers. Streamline your hiring pipeline or apply for next-gen roles with a single, elegant platform.
          </motion.p>

          <motion.div 
            variants={childVariants}
            className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-10"
          >
            <motion.div whileHover={buttonHover} whileTap={buttonTap}>
              <Link
                href="/login"
                className="group relative flex items-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 via-violet-600 via-zinc-500 to-sky-500 px-9 py-4.5 text-xs font-bold uppercase tracking-widest text-white transition-all shadow-[0_0_20px_rgba(99,102,241,0.25)] hover:shadow-[0_0_35px_rgba(147,51,234,0.45)] dark:from-blue-400 dark:via-violet-400 dark:via-zinc-200 dark:to-sky-350 dark:text-zinc-950"
              >
                Get Started
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>
            
            <motion.div whileHover={buttonHover} whileTap={buttonTap}>
              <Link
                href="/jobs"
                className="text-xs font-bold uppercase tracking-widest leading-6 text-zinc-700 hover:text-indigo-655 dark:text-zinc-300 dark:hover:text-indigo-400 transition-colors"
              >
                Browse Jobs <span aria-hidden="true" className="inline-block transition-transform group-hover:translate-x-1">→</span>
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>
      </motion.section>      {/* About Section */}
      <motion.section 
        id="about"
        onViewportEnter={() => setIsBlack(false)}
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.15 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
        className="mx-auto max-w-7xl px-6 py-28 lg:px-8 border-t border-zinc-200/60 dark:border-zinc-900 relative overflow-hidden z-10"
      >
        {/* Moonlight ambient glowlight behind the Moon */}
        <div className="absolute right-[0%] top-[0%] w-[500px] h-[500px] rounded-full bg-radial from-yellow-200/10 via-indigo-550/5 to-transparent blur-[120px] pointer-events-none -z-10" />

        {/* Parallax Moonlight / Moon in background */}
        <motion.div
          style={{
            x: useTransform(mouseX, [-1000, 1000], [-35, 35]),
            y: useTransform(mouseY, [-1000, 1000], [-35, 35]),
          }}
          className="absolute right-[5%] top-[10%] w-60 h-60 rounded-full bg-gradient-to-tr from-zinc-250 via-zinc-200 to-yellow-100/10 dark:from-zinc-850 dark:via-zinc-800 dark:to-yellow-100/10 shadow-[0_0_50px_rgba(251,191,36,0.1)] dark:shadow-[0_0_50px_rgba(255,255,255,0.05)] pointer-events-none -z-10 opacity-75"
        />

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16 items-center">
          <div className="space-y-6">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              About Us
            </span>
            <h2 className={`text-4xl font-extrabold tracking-tight sm:text-5xl bg-gradient-to-r bg-clip-text text-transparent transition-all duration-1000 ${
              isBlack 
                ? "from-blue-400 via-violet-400 via-zinc-200 to-sky-350" 
                : "from-blue-600 via-violet-600 via-zinc-500 to-sky-500"
            }`}>
              Pioneering Recruitment Optics
            </h2>
            <p className="text-base leading-relaxed text-zinc-655 dark:text-zinc-300">
              At <span className="text-indigo-600 dark:text-indigo-400 font-extrabold">HireLens</span>, we believe recruitment should be transparent, data-driven, and seamless. We design next-generation hiring systems that <span className="text-purple-600 dark:text-purple-450 font-extrabold">illuminate candidate qualifications</span> and optimize matching mechanics, enabling recruiters and applicants to connect with absolute clarity.
            </p>
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-zinc-200/60 dark:border-zinc-800">
              <div>
                <p className={`text-3xl font-black transition-colors duration-1000 ${
                  isBlack ? "text-indigo-400" : "text-indigo-600"
                }`}>10k+</p>
                <p className={`text-[10px] font-bold uppercase tracking-widest mt-1 transition-colors duration-1000 ${
                  isBlack ? "text-zinc-400" : "text-zinc-500"
                }`}>Applicants</p>
              </div>
              <div>
                <p className={`text-3xl font-black transition-colors duration-1000 ${
                  isBlack ? "text-purple-400" : "text-purple-600"
                }`}>98%</p>
                <p className={`text-[10px] font-bold uppercase tracking-widest mt-1 transition-colors duration-1000 ${
                  isBlack ? "text-zinc-400" : "text-zinc-500"
                }`}>Match Rate</p>
              </div>
              <div>
                <p className={`text-3xl font-black transition-colors duration-1000 ${
                  isBlack ? "text-indigo-400" : "text-indigo-600"
                }`}>500+</p>
                <p className={`text-[10px] font-bold uppercase tracking-widest mt-1 transition-colors duration-1000 ${
                  isBlack ? "text-zinc-400" : "text-zinc-500"
                }`}>Partners</p>
              </div>
            </div>

          </div>

          <div className="rounded-2xl border border-zinc-200/80 bg-white/60 dark:border-zinc-800 dark:bg-zinc-900/40 p-8 shadow-sm backdrop-blur-md">
            <h3 className="text-xl font-bold mb-4 text-zinc-900 dark:text-white">Core Principles</h3>
            <ul className="space-y-5 text-sm text-zinc-650 dark:text-zinc-300">
              <li className="flex gap-4">
                <Target className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span><strong>Precision Placement:</strong> No wasted applications or generic filtering. Every role is mapped to specific skills.</span>
              </li>
              <li className="flex gap-4">
                <Compass className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span><strong>Career Direction:</strong> Helping candidates align their aspirations with modern technical pipelines.</span>
              </li>
              <li className="flex gap-4">
                <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span><strong>Human Connection:</strong> AI-powered recommendations built to highlight human potential, not replace it.</span>
              </li>
            </ul>
          </div>
        </div>
      </motion.section>

      {/* Vision Section (Dark background active trigger) */}
      <motion.section
        id="vision"
        ref={visionRef}
        onViewportEnter={() => setIsBlack(true)}
        onViewportLeave={(entry) => {
          if (entry && entry.boundingClientRect.top > 0) {
            setIsBlack(false);
          }
        }}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: false, amount: 0.15 }}
        className="w-full py-32 relative border-t border-zinc-200/10 dark:border-zinc-800/10 transition-all duration-1000 overflow-hidden z-10 animate-stars"
      >
        <motion.div 
          className="mx-auto max-w-5xl px-6 text-center"
          variants={{
            initial: {},
            whileInView: {
              transition: {
                staggerChildren: 0.12,
              }
            }
          }}
          initial="initial"
          whileInView="whileInView"
          viewport={{ once: false, amount: 0.15 }}
        >
          <motion.span
            variants={{
              initial: { opacity: 0, y: 15 },
              whileInView: { opacity: 1, y: 0, transition: { duration: 0.5 } }
            }}
            className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400"
          >
            Our Vision
          </motion.span>
          
          <motion.h2
            variants={{
              initial: { opacity: 0, y: 20 },
              whileInView: { opacity: 1, y: 0, transition: { duration: 0.6 } }
            }}
            className="mt-4 text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-violet-400 via-zinc-200 to-sky-350 bg-clip-text text-transparent sm:text-5xl"
          >
            Future of Global Workforces
          </motion.h2>
          
          <motion.p
            variants={{
              initial: { opacity: 0, y: 20 },
              whileInView: { opacity: 1, y: 0, transition: { duration: 0.6 } }
            }}
            className="mt-6 text-lg text-zinc-150 max-w-2xl mx-auto leading-relaxed"
          >
            To empower global talent and enterprise builders with <span className="text-indigo-400 font-extrabold">smart recruiting optics</span>. We envision a future where skills, experience, and opportunity align effortlessly, removing matching friction.
          </motion.p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-16 max-w-4xl mx-auto">
            <motion.div
              variants={{
                initial: { opacity: 0, y: 25 },
                whileInView: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
              }}
              className="bg-zinc-900/50 border border-zinc-800/80 p-8 rounded-2xl text-left"
            >
              <Award className="h-8 w-8 text-indigo-400 mb-4" />
              <h3 className="text-lg font-bold text-white mb-2">Refining the Pipeline</h3>
              <p className="text-sm text-zinc-200 leading-relaxed">
                By offering high-contrast data insights, we filter out matching noise, allowing recruiters to target exactly who fits best.
              </p>
            </motion.div>
            
            <motion.div
              variants={{
                initial: { opacity: 0, y: 25 },
                whileInView: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
              }}
              className="bg-zinc-900/50 border border-zinc-800/80 p-8 rounded-2xl text-left"
            >
              <Sparkles className="h-8 w-8 text-indigo-400 mb-4" />
              <h3 className="text-lg font-bold text-white mb-2">Intelligent Matching</h3>
              <p className="text-sm text-zinc-200 leading-relaxed">
                Empowering applicants with transparent status updates and constructive AI analytics to improve their search trajectory.
              </p>
            </motion.div>
          </div>
        </motion.div>
      </motion.section>

      {/* Sticky Scroll-Pinned Horizontal Slider Section with 6 Swipe Cards (Right to Left) */}
      <div id="features" ref={carouselRef} className="relative h-[350vh] bg-transparent">
        {/* Invisible Viewport Trigger to activate dark mode when features section is visible */}
        <motion.div
          onViewportEnter={() => setIsBlack(true)}
          onViewportLeave={(entry) => {
            if (entry && entry.boundingClientRect.top > 0) {
              setIsBlack(false);
            }
          }}
          viewport={{ once: false, amount: 0.01 }}
          className="absolute top-0 left-0 right-0 h-10 pointer-events-none"
        />
        <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden z-10">
          <div className="max-w-7xl mx-auto px-6 text-center mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">Highlights</span>
            <h2 className="mt-4 text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 via-violet-400 via-zinc-200 to-sky-350 bg-clip-text text-transparent sm:text-5xl">
              Recruiting Features
            </h2>
            <p className="mt-4 text-xs text-zinc-550 uppercase tracking-wider">Scroll down to swipe through the 6 platform pillars</p>
          </div>

          {/* Horizontal side-by-side cards track with center zoom and side blurs (swiping right to left) */}
          <div className="relative w-full flex items-center justify-center h-[420px]">
            <div className="relative w-[290px] sm:w-[320px] h-[380px] flex items-center justify-center">
              
              {/* Card 1 (Odd) - Spectrum Glow (Active at 0.10) */}
              <motion.div
                style={{
                  x: card1TranslateX,
                  scale: card1Scale,
                  opacity: card1Opacity,
                  filter: card1Filter,
                }}
                className="absolute w-[290px] sm:w-[320px] h-[380px] bg-zinc-900 border border-indigo-500/40 rounded-2xl p-8 flex flex-col justify-between shadow-[0_0_35px_rgba(99,102,241,0.25)] backface-hidden"
              >
                <div className="space-y-4">
                  <div className="h-12 w-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                    <Cpu className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">AI Parsing</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Automated parsing reads candidate profile credentials and grades skill matching parameters instantly.
                  </p>
                </div>
                <div className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
                  Optics Pillar 01
                </div>
              </motion.div>

              {/* Card 2 (Even) - Moonlight White Glow (Active at 0.26) */}
              <motion.div
                style={{
                  x: card2TranslateX,
                  scale: card2Scale,
                  opacity: card2Opacity,
                  filter: card2Filter,
                }}
                className="absolute w-[290px] sm:w-[320px] h-[380px] bg-zinc-900 border border-white/20 rounded-2xl p-8 flex flex-col justify-between shadow-[0_0_35px_rgba(255,255,255,0.15)] backface-hidden"
              >
                <div className="space-y-4">
                  <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center text-white">
                    <Shield className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Integrity Ledger</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Secure application hashes ensure credential audits are fully compliant with HR poster standards.
                  </p>
                </div>
                <div className="text-xs font-bold text-white/70 uppercase tracking-widest">
                  Optics Pillar 02
                </div>
              </motion.div>

              {/* Card 3 (Odd) - Spectrum Glow (Active at 0.42) */}
              <motion.div
                style={{
                  x: card3TranslateX,
                  scale: card3Scale,
                  opacity: card3Opacity,
                  filter: card3Filter,
                }}
                className="absolute w-[290px] sm:w-[320px] h-[380px] bg-zinc-900 border border-purple-500/40 rounded-2xl p-8 flex flex-col justify-between shadow-[0_0_35px_rgba(168,85,247,0.25)] backface-hidden"
              >
                <div className="space-y-4">
                  <div className="h-12 w-12 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-400">
                    <Zap className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Instant Connect</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    A high-throughput matching layer speeds up candidate pipelines, bringing feedback loops down to minutes.
                  </p>
                </div>
                <div className="text-xs font-bold text-purple-400 uppercase tracking-widest">
                  Optics Pillar 03
                </div>
              </motion.div>

              {/* Card 4 (Even) - Moonlight White Glow (Active at 0.58) */}
              <motion.div
                style={{
                  x: card4TranslateX,
                  scale: card4Scale,
                  opacity: card4Opacity,
                  filter: card4Filter,
                }}
                className="absolute w-[290px] sm:w-[320px] h-[380px] bg-zinc-900 border border-white/20 rounded-2xl p-8 flex flex-col justify-between shadow-[0_0_35px_rgba(255,255,255,0.15)] backface-hidden"
              >
                <div className="space-y-4">
                  <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center text-white">
                    <Search className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Global Hunt</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Search candidates across borders with customizable location layers and skill tags automatically mapped.
                  </p>
                </div>
                <div className="text-xs font-bold text-white/70 uppercase tracking-widest">
                  Optics Pillar 04
                </div>
              </motion.div>

              {/* Card 5 (Odd) - Spectrum Glow (Active at 0.74) */}
              <motion.div
                style={{
                  x: card5TranslateX,
                  scale: card5Scale,
                  opacity: card5Opacity,
                  filter: card5Filter,
                }}
                className="absolute w-[290px] sm:w-[320px] h-[380px] bg-zinc-900 border border-blue-500/40 rounded-2xl p-8 flex flex-col justify-between shadow-[0_0_35px_rgba(59,130,246,0.25)] backface-hidden"
              >
                <div className="space-y-4">
                  <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400">
                    <Users className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Tailored Views</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Dedicated, clean dashboard layouts specifically structured for both active job seekers and recruiters.
                  </p>
                </div>
                <div className="text-xs font-bold text-blue-400 uppercase tracking-widest">
                  Optics Pillar 05
                </div>
              </motion.div>

              {/* Card 6 (Even) - Moonlight White Glow (Active at 0.90) */}
              <motion.div
                style={{
                  x: card6TranslateX,
                  scale: card6Scale,
                  opacity: card6Opacity,
                  filter: card6Filter,
                }}
                className="absolute w-[290px] sm:w-[320px] h-[380px] bg-zinc-900 border border-white/20 rounded-2xl p-8 flex flex-col justify-between shadow-[0_0_35px_rgba(255,255,255,0.15)] backface-hidden"
              >
                <div className="space-y-4">
                  <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center text-white">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="text-xl font-bold text-white">Smart Feedback</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Instantly request feedback, upload resumes, and track all verification hashes from one single spot.
                  </p>
                </div>
                <div className="text-xs font-bold text-white/70 uppercase tracking-widest">
                  Optics Pillar 06
                </div>
              </motion.div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
