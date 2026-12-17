"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, CalendarClock, ChevronDown, Gem, HeartHandshake, MapPin, ShieldCheck, Sparkles as SparkIcon } from "lucide-react";
import { Sparkles } from "@/components/ui";
import { useStore } from "@/lib/store";

export function Hero() {
  const reduce = useReducedMotion();
  const { state } = useStore();
  const fade = (d: number) => (reduce ? {} : { initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] as const } });
  return (
    <section className="relative isolate min-h-[calc(100svh-72px)] overflow-hidden bg-midnight">
      {/* Photo mosaic of Cindi's real work */}
      <div className="absolute inset-0 -z-10 grid grid-cols-2 opacity-60 sm:grid-cols-3">
        {["/images/work-burgundy-gel.jpg", "/images/work-champagne-glitter.jpg", "/images/work-bow-accent.jpg"].map((src, i) => (
          <motion.div key={src} className={i === 2 ? "relative hidden sm:block" : "relative"} initial={reduce ? false : { scale: 1.15, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.8, delay: 0.15 * i }}>
            <Image src={src} alt="" fill priority={i < 2} sizes="(max-width:640px) 50vw, 33vw" className="object-cover" />
          </motion.div>
        ))}
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-midnight via-midnight/85 to-midnight/30" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-midnight via-transparent to-midnight/60" />
      <div className="absolute -right-40 top-10 -z-10 h-[520px] w-[520px] rounded-full bg-hot/25 blur-[120px]" />
      <Sparkles />

      <div className="container-x grid min-h-[calc(100svh-72px)] items-center gap-10 py-16 lg:grid-cols-[1.25fr_.75fr]">
        <div>
          <motion.p {...fade(0.1)} className="inline-flex items-center gap-2 rounded-full border border-neon/40 bg-hot/10 px-4 py-2 text-xs font-medium text-blush">
            <span className="h-2 w-2 animate-pulse rounded-full bg-neon" /> {state.settings.announcement || "Now Welcoming New Clients in Spanish Springs, NV"}
          </motion.p>
          <motion.h1 {...fade(0.25)} className="mt-7 font-serif text-5xl font-medium leading-[1.02] text-ivory sm:text-6xl lg:text-7xl">
            Your Nails. <span className="italic text-blush">Your Style.</span>
            <br />
            <span className="font-script text-6xl font-normal text-neon neon-text sm:text-7xl lg:text-8xl">Your Confidence.</span>
          </motion.h1>
          <motion.p {...fade(0.4)} className="mt-6 max-w-xl text-[15px] leading-relaxed text-blush/80 sm:text-base">
            Discover personalized gel nail services, beautiful manicures, relaxing pedicures, and custom tooth gems with Cindi at Cheeky&apos;s Glam House.
          </motion.p>
          <motion.div {...fade(0.55)} className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/book" className="btn-hot px-8 py-4 text-[15px]">Book Your Appointment</Link>
            <Link href="/services" className="btn-ghost px-7 py-4">Explore Services</Link>
            <Link href="/gallery" className="px-3 py-4 text-sm font-medium text-champagne underline-offset-8 hover:underline">View My Work →</Link>
          </motion.div>
        </div>
        <motion.div initial={reduce ? false : { opacity: 0, scale: 0.9, rotate: -4 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1.2, delay: 0.3 }} className="relative mx-auto hidden w-full max-w-sm lg:block">
          <div className="absolute inset-0 rounded-full bg-hot/40 blur-3xl" />
          <div className="relative rounded-full p-2 shadow-glow ring-2 ring-rosegold/80">
            <Image src="/images/logo-badge.png" alt="Cheeky's Glam House logo featuring Cindi in her studio" width={672} height={672} priority className="rounded-full" />
          </div>
        </motion.div>
      </div>
      <a href="#trust" className="absolute bottom-6 left-1/2 -translate-x-1/2 text-blush/60 hover:text-neon" aria-label="Scroll down">
        <ChevronDown className="h-6 w-6 animate-floaty" />
      </a>
    </section>
  );
}

const TRUST = [
  { icon: BadgeCheck, label: "Licensed Nail Technician" },
  { icon: ShieldCheck, label: "Certified & Insured" },
  { icon: HeartHandshake, label: "Personalized Services" },
  { icon: SparkIcon, label: "Gel-Based Nail Care" },
  { icon: CalendarClock, label: "By Appointment" },
  { icon: MapPin, label: "Spanish Springs, NV" },
];

export function TrustStrip() {
  return (
    <section id="trust" className="relative border-y border-rosegold/30 bg-luxe">
      <div className="container-x grid grid-cols-2 gap-y-6 py-8 sm:grid-cols-3 lg:grid-cols-6">
        {TRUST.map(({ icon: Icon, label }) => (
          <div key={label} className="flex flex-col items-center gap-2 text-center">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-gradient-to-br from-rosegold/25 to-hot/10 ring-1 ring-rosegold/50">
              <Icon className="h-5 w-5 text-champagne" />
            </span>
            <span className="text-[11px] font-medium uppercase tracking-[0.15em] text-blush/85">{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function NewLocation() {
  return (
    <section className="blush-bg relative overflow-hidden py-20">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-midnight p-8 text-center sm:p-14 marble">
          <Sparkles />
          <p className="font-script text-4xl text-neon neon-text sm:text-5xl">Girls, your new nail spot is here!</p>
          <h2 className="mx-auto mt-3 max-w-3xl font-serif text-3xl text-ivory sm:text-4xl">
            Cheeky&apos;s Glam House is now in <span className="gold-text">Spanish Springs, NV</span> — and officially welcoming new clients.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-blush/80">
            Whether you&apos;re looking for a fresh manicure, a relaxing pedicure, Gel-X extensions, hard gel, builder gel or custom nail art, I&apos;m here to help you feel beautiful, confident and fabulous. Spots are available!
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            {["Manicures", "Pedicures", "Gel-X", "Hard Gel", "Builder Gel", "Custom Nail Art", "Tooth Gems"].map((t) => (
              <span key={t} className="rounded-full border border-rosegold/40 px-4 py-1.5 text-xs text-champagne"><Gem className="mr-1 inline h-3 w-3" />{t}</span>
            ))}
          </div>
          <p className="mt-6 text-xs uppercase tracking-[0.3em] text-blush/50">Gel-based services only · No acrylic</p>
          <Link href="/book" className="btn-hot mt-8">Book Your Appointment Today</Link>
        </div>
      </div>
    </section>
  );
}
