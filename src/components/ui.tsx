"use client";

import { motion, useReducedMotion } from "framer-motion";
import clsx from "clsx";
import { useStore } from "@/lib/store";

export function Reveal({ children, delay = 0, className, y = 24 }: { children: React.ReactNode; delay?: number; className?: string; y?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Crown({ className = "h-5 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" className={className} aria-hidden fill="none">
      <path d="M6 32 3 10l15 11L32 4l14 17 15-11-3 22H6Z" fill="url(#cg)" stroke="#E6C29A" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="6" y="32" width="52" height="5" rx="2" fill="#D9A08B" />
      <circle cx="32" cy="22" r="3" fill="#FF2585" />
      <circle cx="17" cy="25" r="2" fill="#FF4FA3" />
      <circle cx="47" cy="25" r="2" fill="#FF4FA3" />
      <defs>
        <linearGradient id="cg" x1="0" y1="0" x2="64" y2="40">
          <stop stopColor="#F5DDB8" />
          <stop offset=".5" stopColor="#E6C29A" />
          <stop offset="1" stopColor="#C98E76" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function SectionHeading({ eyebrow, title, script, sub, dark, center = true }: { eyebrow?: string; title: string; script?: string; sub?: string; dark?: boolean; center?: boolean }) {
  return (
    <Reveal className={clsx("mb-12", center && "text-center")}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      {script && <p className={clsx("font-script text-4xl sm:text-5xl", dark ? "text-neon neon-text" : "text-hot")}>{script}</p>}
      <h2 className={clsx("text-4xl font-medium leading-tight sm:text-5xl", dark ? "text-ivory" : "text-luxe")}>{title}</h2>
      <div className={clsx("rose-line mt-5", center && "mx-auto")} />
      {sub && <p className={clsx("mt-5 max-w-2xl text-[15px] leading-relaxed", center && "mx-auto", dark ? "text-blush/75" : "text-luxe/70")}>{sub}</p>}
    </Reveal>
  );
}

const SPARKS = [
  [8, 18, 0], [22, 70, 1.1], [35, 30, 2.2], [52, 82, 0.6], [68, 22, 1.7], [80, 60, 2.6], [92, 35, 0.3], [15, 50, 2.9], [60, 48, 1.4],
];
export function Sparkles({ className }: { className?: string }) {
  return (
    <div className={clsx("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden>
      {SPARKS.map(([x, y, d], i) => (
        <svg key={i} viewBox="0 0 20 20" className="absolute h-3 w-3 animate-twinkle text-champagne" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }}>
          <path d="M10 0c.8 5.6 4.4 9.2 10 10-5.6.8-9.2 4.4-10 10-.8-5.6-4.4-9.2-10-10 5.6-.8 9.2-4.4 10-10Z" fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}

export function DemoBadge({ children = "Demo" }: { children?: React.ReactNode }) {
  return <span className="demo-badge">{children}</span>;
}

export function DemoBar() {
  const { demo } = useStore();
  if (!demo) return null;
  return (
    <div className="relative z-[60] bg-champagne/90 px-4 py-1.5 text-center text-[11px] font-medium text-midnight">
      ✨ Demonstration mode — bookings, payments and emails are simulated. No real charges are made.
    </div>
  );
}

export function Stars({ n = 5 }: { n?: number }) {
  return (
    <div className="flex gap-0.5 text-champagne" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} viewBox="0 0 20 20" className={clsx("h-4 w-4", i < n ? "fill-current" : "fill-current opacity-25")}>
          <path d="m10 1.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 14.9l-5.2 2.8 1-5.9L1.5 7.7l5.9-.8L10 1.5Z" />
        </svg>
      ))}
    </div>
  );
}
