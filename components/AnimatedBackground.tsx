"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function AnimatedBackground() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Only animate on the client to avoid SSR mismatch and respect prefers-reduced-motion
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 -z-50 overflow-hidden pointer-events-none select-none" aria-hidden="true">
      {/* Aurora Blob 1 (Blue/Indigo tint) */}
      <motion.div
        className="absolute w-[35rem] h-[35rem] rounded-full bg-blue-300/20 dark:bg-blue-900/10 blur-[100px] top-[-10%] left-[-10%]"
        animate={{
          x: [0, 60, -30, 0],
          y: [0, 80, 20, 0],
          scale: [1, 1.1, 0.95, 1],
        }}
        transition={{
          duration: 18,
          ease: "easeInOut",
          repeat: Infinity,
          repeatType: "reverse",
        }}
      />

      {/* Aurora Blob 2 (Violet/Indigo tint) */}
      <motion.div
        className="absolute w-[40rem] h-[40rem] rounded-full bg-indigo-300/20 dark:bg-indigo-900/10 blur-[120px] bottom-[-20%] right-[-10%]"
        animate={{
          x: [0, -80, 40, 0],
          y: [0, -60, -40, 0],
          scale: [1, 1.15, 0.9, 1],
        }}
        transition={{
          duration: 22,
          ease: "easeInOut",
          repeat: Infinity,
          repeatType: "reverse",
        }}
      />

      {/* Aurora Blob 3 (Teal/Cyan tint) */}
      <motion.div
        className="absolute w-[30rem] h-[30rem] rounded-full bg-cyan-200/15 dark:bg-cyan-900/5 blur-[90px] top-[35%] left-[25%]"
        animate={{
          x: [0, 40, -40, 0],
          y: [0, -40, 40, 0],
          scale: [1, 1.05, 0.85, 1],
        }}
        transition={{
          duration: 16,
          ease: "easeInOut",
          repeat: Infinity,
          repeatType: "reverse",
        }}
      />
    </div>
  );
}
