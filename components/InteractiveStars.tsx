"use client";

import React, { useEffect, useRef } from "react";

interface InteractiveStarsProps {
  active: boolean;
}

interface Star {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  alphaSpeed: number;
  twinkle: boolean;
}


export default function InteractiveStars({ active }: InteractiveStarsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let stars: Star[] = [];
    const starCount = 1000;
    let scrollY = 0;

    const initStars = () => {
      stars = [];
      for (let i = 0; i < starCount; i++) {
        const size = Math.random() * 1.8 + 0.3;
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.2,
          vy: (Math.random() - 0.5) * 0.2,
          size: size,
          alpha: Math.random() * 0.8 + 0.2,
          alphaSpeed: (Math.random() * 0.012 + 0.003) * (Math.random() > 0.5 ? 1 : -1),
          twinkle: Math.random() > 0.45,
        });
      }
    };

    const handleResize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      canvas.width = rect?.width || window.innerWidth;
      canvas.height = rect?.height || window.innerHeight;
      initStars();
    };

    const handleScroll = () => {
      scrollY = window.scrollY;
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll);

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    const handleMouseLeave = () => {
      mouseRef.current = { x: -1000, y: -1000 };
    };

    window.addEventListener("mousemove", handleMouseMove);
    canvas.parentElement?.addEventListener("mouseleave", handleMouseLeave);

    const animate = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const mouse = mouseRef.current;
      const repelRadius = 120;
      const scrollOffset = scrollY * 0.22;

      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        const renderedY = (star.y + scrollOffset) % canvas.height;

        ctx.beginPath();
        ctx.arc(star.x, renderedY, star.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;

        // Performance Optimization: Only draw shadow blur on larger twinkling stars
        if (star.size >= 1.4) {
          ctx.shadowBlur = star.size * 3.5;
          ctx.shadowColor = "#ffffff";
          ctx.fill();
          ctx.shadowBlur = 0;
        } else {
          ctx.fill();
        }

        if (star.twinkle) {
          star.alpha += star.alphaSpeed;
          if (star.alpha > 0.95 || star.alpha < 0.25) {
            star.alphaSpeed = -star.alphaSpeed;
          }
        }

        const dx = star.x - mouse.x;
        const dy = renderedY - mouse.y;
        const distance = Math.hypot(dx, dy);

        if (distance < repelRadius) {
          const angle = Math.atan2(dy, dx);
          const force = (repelRadius - distance) / repelRadius;
          const forceX = Math.cos(angle) * force * 2.5;
          const forceY = Math.sin(angle) * force * 2.5;

          star.x += forceX;
          star.y = (star.y + forceY - scrollOffset + canvas.height) % canvas.height;
        } else {
          star.x += star.vx;
          star.y += star.vy;
        }

        if (star.x < 0) star.x = canvas.width;
        if (star.x > canvas.width) star.x = 0;
        if (star.y < 0) star.y = canvas.height;
        if (star.y > canvas.height) star.y = 0;
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    if (active) {
      animate();
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
      canvas.parentElement?.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-1000 z-0 ${
        active ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
