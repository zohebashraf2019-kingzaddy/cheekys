"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import clsx from "clsx";
import { useStore } from "@/lib/store";

/**
 * Full 3:2 brand banner — never stretched or cropped so all lettering stays visible.
 * Image source/alt are editable from /admin → Media. next/image serves AVIF/WebP at responsive widths.
 */
export function Banner({ id, priority, className }: { id: string; priority?: boolean; className?: string }) {
  const { state } = useStore();
  const reduce = useReducedMotion();
  const b = state.banners.find((x) => x.id === id);
  if (!b) return null;
  return (
    <motion.figure
      initial={reduce ? false : { opacity: 0, scale: 1.04 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      className={clsx("relative mx-auto aspect-[3/2] w-full overflow-hidden rounded-[1.75rem] bg-midnight shadow-[0_30px_80px_-30px_rgba(255,37,133,.45)] ring-1 ring-rosegold/40 sm:rounded-[2.25rem]", className)}
    >
      <Image src={b.src} alt={b.alt} fill priority={priority} sizes="(max-width:640px) 100vw, (max-width:1280px) 90vw, 1200px" className="object-contain" unoptimized={b.src.startsWith("data:")} />
    </motion.figure>
  );
}
