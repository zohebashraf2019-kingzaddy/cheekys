"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarHeart, Instagram, Menu, MessageCircle, X } from "lucide-react";
import clsx from "clsx";
import { business } from "@/config/business";

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Me" },
  { href: "/services", label: "Services & Pricing" },
  { href: "/gallery", label: "Gallery" },
  { href: "/specials", label: "Specials" },
  { href: "/policies", label: "Policies" },
  { href: "/contact", label: "Contact" },
  { href: "/appointments", label: "My Appointments" },
];

export function Logo({ compact }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center" aria-label="Cheeky's Glam House — home">
      <Image src="/images/wordmark.webp" alt="Cheeky's Glam House" width={501} height={287} priority className={clsx("w-auto transition duration-500 group-hover:drop-shadow-[0_0_10px_rgba(255,79,163,.6)]", compact ? "h-[54px]" : "h-[60px]")} />
    </Link>
  );
}

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [path]);
  if (path.startsWith("/admin")) return null;

  return (
    <>
      <header className={clsx("sticky top-0 z-50 transition-all duration-500", scrolled ? "bg-midnight/90 shadow-[0_10px_30px_-15px_rgba(255,37,133,.35)] backdrop-blur-xl" : "bg-midnight")}>
        <div className="container-x flex h-[72px] items-center justify-between gap-4">
          <Logo compact />
          <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={clsx("rounded-full px-3 py-2 text-[13px] transition", path === n.href ? "text-neon" : "text-blush/80 hover:text-white")}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/book" className="btn-hot btn-sm sm:px-5 sm:py-2.5 sm:text-sm">
              <CalendarHeart className="h-4 w-4" /> Book Now
            </Link>
            <button onClick={() => setOpen(true)} className="rounded-full p-2.5 text-blush ring-1 ring-white/15 xl:hidden" aria-label="Open menu" aria-expanded={open}>
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="h-px bg-gradient-to-r from-transparent via-rosegold/60 to-transparent" />
      </header>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[70] marble" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="Menu">
            <div className="container-x flex h-[72px] items-center justify-between">
              <Logo />
              <button onClick={() => setOpen(false)} className="rounded-full p-2.5 text-blush ring-1 ring-white/15" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="container-x mt-6 flex flex-col" aria-label="Mobile">
              {[...NAV, { href: "/design", label: "Design Your Dream Set" }, { href: "/tooth-gems", label: "Tooth Gems" }].map((n, i) => (
                <motion.div key={n.href} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }}>
                  <Link href={n.href} className={clsx("block border-b border-white/5 py-4 font-serif text-2xl", path === n.href ? "text-neon" : "text-ivory")}>
                    {n.label}
                  </Link>
                </motion.div>
              ))}
              <Link href="/book" className="btn-hot mt-8 py-4 text-base">Book Your Appointment</Link>
              <a href={business.instagram.url} target="_blank" rel="noreferrer" className="btn-ghost mt-3"><Instagram className="h-4 w-4" /> {business.instagram.handle}</a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function FloatingButtons() {
  const path = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 400);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  if (path.startsWith("/admin")) return null;
  return (
    <>
      <a href={business.instagram.dm} target="_blank" rel="noreferrer" aria-label="Message Cindi on Instagram"
        className="fixed bottom-24 right-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-gradient-to-br from-[#833AB4] via-hot to-champagne text-white shadow-glow transition hover:scale-105 md:bottom-6 md:right-6 md:h-14 md:w-14">
        <MessageCircle className="h-5 w-5" />
      </a>
      {path !== "/book" && (
        <div className={clsx("fixed inset-x-0 bottom-0 z-40 p-3 transition-transform duration-500 md:hidden", show ? "translate-y-0" : "translate-y-full")}>
          <Link href="/book" className="btn-hot w-full py-4 text-base"><CalendarHeart className="h-5 w-5" /> Book Your Appointment</Link>
        </div>
      )}
    </>
  );
}
