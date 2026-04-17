"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export const AnimatedBackground = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-slate-950">
      {/* Radial Gradients */}
      <div 
        className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-emerald-600/20 blur-[120px] animate-pulse"
        style={{ animationDuration: '8s' }}
      />
      <div 
        className="absolute top-[20%] -right-[5%] w-[35%] h-[35%] rounded-full bg-blue-600/20 blur-[100px] animate-pulse"
        style={{ animationDuration: '10s' }}
      />
      <div 
        className="absolute -bottom-[10%] left-[20%] w-[50%] h-[50%] rounded-full bg-cyan-600/10 blur-[150px] animate-pulse"
        style={{ animationDuration: '12s' }}
      />

      {/* Grid Pattern */}
      <div className="absolute inset-0 bg-grid-white/[0.02] mask-radial-faded" />

      {/* Animated Lines/Particles */}
      <svg className="absolute inset-0 w-full h-full opacity-20">
        <filter id="blur">
          <feGaussianBlur stdDeviation="2" />
        </filter>
        <motion.path
          d="M 0 100 Q 250 50 500 100 T 1000 100"
          stroke="url(#grad1)"
          strokeWidth="1"
          fill="transparent"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
        />
        <defs>
          <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="transparent" />
            <stop offset="50%" stopColor="rgba(16, 185, 129, 0.4)" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};
