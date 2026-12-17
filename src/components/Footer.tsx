"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Facebook, Instagram, MapPin, Phone } from "lucide-react";
import { business } from "@/config/business";
import { Logo } from "./Header";
import { useStore } from "@/lib/store";

export default function Footer() {
  const path = usePathname();
  const { state } = useStore();
  if (path.startsWith("/admin")) return null;
  const year = new Date().getFullYear();
  return (
    <footer className="marble relative mt-0 pb-24 text-blush/75 md:pb-0">
      <div className="h-px bg-gradient-to-r from-transparent via-rosegold/60 to-transparent" />
      <div className="container-x grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-5 text-sm leading-relaxed">
            A personal, by-appointment nail and beauty studio in Spanish Springs, NV — gel manicures, pedicures, Gel-X, hard gel, builder gel, custom nail art and tooth gems with Cindi.
          </p>
          <p className="mt-5 font-script text-3xl text-neon neon-text">{business.tagline}</p>
        </div>
        <div>
          <h3 className="eyebrow mb-4">Explore</h3>
          <ul className="space-y-2.5 text-sm">
            {[["/about", "About Me"], ["/services", "Services & Pricing"], ["/design", "Design Your Dream Set"], ["/tooth-gems", "Tooth Gems"], ["/gallery", "Gallery"], ["/specials", "Specials"], ["/book", "Book an Appointment"]].map(([h, l]) => (
              <li key={h}><Link href={h} className="transition hover:text-neon">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="eyebrow mb-4">Clients</h3>
          <ul className="space-y-2.5 text-sm">
            {[["/appointments", "Customer Login / My Appointments"], ["/policies", "Policies & FAQ"], ["/care/before-your-appointment", "Before Your Appointment"], ["/care/nail-aftercare", "Aftercare"], ["/contact", "Contact"], ["/privacy", "Privacy Policy"], ["/terms", "Terms & Conditions"], ["/accessibility", "Accessibility"]].map(([h, l]) => (
              <li key={h}><Link href={h} className="transition hover:text-neon">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="eyebrow mb-4">Visit</h3>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-rosegold" />Spanish Springs, Nevada<br />Serving Reno, Sparks &amp; surrounding communities · By appointment</li>
            <li><a href={`tel:${state.settings.phoneTel}`} className="flex gap-3 hover:text-neon"><Phone className="h-4 w-4 text-rosegold" />{state.settings.phoneDisplay}</a></li>
            <li><a href={business.instagram.url} target="_blank" rel="noreferrer" className="flex gap-3 hover:text-neon"><Instagram className="h-4 w-4 text-rosegold" />{business.instagram.handle}</a></li>
            <li><a href={business.facebook.url} target="_blank" rel="noreferrer" className="flex gap-3 hover:text-neon"><Facebook className="h-4 w-4 text-rosegold" />Facebook</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs text-blush/50 sm:flex-row">
          <p>© {year} {business.name}. All rights reserved.</p>
          <a href={business.credit.url} target="_blank" rel="noreferrer" className="transition hover:text-champagne">{business.credit.label}</a>
        </div>
      </div>
    </footer>
  );
}
