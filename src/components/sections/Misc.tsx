"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarHeart, ChevronDown, ChevronLeft, ChevronRight, Facebook, ImagePlus, Instagram, MapPin, Phone, Send } from "lucide-react";
import clsx from "clsx";
import { faqs } from "@/data/content";
import { useStore } from "@/lib/store";
import { readImage } from "@/lib/image";
import { business } from "@/config/business";
import { DemoBadge, Reveal, SectionHeading, Sparkles, Stars } from "@/components/ui";
import { SpecialsList } from "./ServicesMenu";

/* ---------------- Specials ---------------- */
function Countdown({ to }: { to: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const ms = now == null ? 0 : Math.max(0, new Date(to).getTime() - now);
  const parts = [Math.floor(ms / 864e5), Math.floor(ms / 36e5) % 24, Math.floor(ms / 6e4) % 60, Math.floor(ms / 1e3) % 60];
  return (
    <div className="flex gap-2" aria-label="Time remaining">
      {parts.map((n, i) => (
        <div key={i} className="w-16 rounded-2xl bg-white/5 py-2 text-center ring-1 ring-rosegold/40">
          <p className="font-serif text-3xl text-ivory">{String(n).padStart(2, "0")}</p>
          <p className="text-[9px] uppercase tracking-widest text-champagne">{["Days", "Hrs", "Min", "Sec"][i]}</p>
        </div>
      ))}
    </div>
  );
}

export function Specials() {
  const { state } = useStore();
  const live = state.promotions.filter((p) => p.active && (!p.expiresAt || new Date(p.expiresAt) > new Date()) && (!p.startsAt || new Date(p.startsAt) <= new Date()));
  const featured = live.find((p) => p.showCountdown && p.expiresAt);
  return (
    <section className="blush-bg py-24">
      <div className="container-x">
        <SectionHeading eyebrow="Specials & Promotions" title="A Little Extra Glam" sub="Discover seasonal specials, limited-time offers, and exclusive opportunities at Cheeky's Glam House." />
        {featured && (
          <Reveal className="marble relative mb-10 overflow-hidden rounded-[2rem] p-8 sm:p-10">
            <Sparkles />
            <div className="relative flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
              <div>
                <div className="flex gap-2"><span className="eyebrow">{featured.template}</span>{featured.id.startsWith("demo") && <DemoBadge>Sample</DemoBadge>}</div>
                <p className="mt-2 font-serif text-4xl text-ivory">{featured.title}</p>
                <p className="mt-1 text-sm text-blush/70">Ends {new Date(featured.expiresAt!).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "America/Los_Angeles" })}</p>
              </div>
              <Countdown to={featured.expiresAt!} />
            </div>
          </Reveal>
        )}
        <SpecialsList promos={live} />
        {!live.length && <div className="mt-6 text-center"><a href={business.instagram.url} target="_blank" rel="noreferrer" className="btn-hot"><Instagram className="h-4 w-4" /> Follow on Instagram</a></div>}
      </div>
    </section>
  );
}

/* ---------------- Reviews ---------------- */
export function Reviews() {
  const { state, demo } = useStore();
  const list = state.reviews.filter((r) => r.approved && (demo || !r.demo));
  const [i, setI] = useState(0);
  const reviewUrl = state.settings.googleReviewUrl;
  return (
    <section className="relative overflow-hidden bg-blush/50 py-24">
      <div className="container-x">
        <SectionHeading eyebrow="Client Love" title="Kind Words" script="xoxo" />
        {list.length ? (
          <div className="relative mx-auto max-w-3xl">
            <AnimatePresence mode="wait">
              <motion.figure key={list[i % list.length].id} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="card relative p-10 text-center">
                <div className="mx-auto mb-4 w-fit"><Stars n={list[i % list.length].rating} /></div>
                <blockquote className="font-serif text-2xl italic leading-snug text-luxe">“{list[i % list.length].text}”</blockquote>
                <figcaption className="mt-5 text-sm text-luxe/60">— {list[i % list.length].name} · {list[i % list.length].service} {list[i % list.length].demo && <DemoBadge>Sample testimonial</DemoBadge>}</figcaption>
              </motion.figure>
            </AnimatePresence>
            {list.length > 1 && (
              <div className="mt-6 flex justify-center gap-3">
                <button onClick={() => setI((x) => (x - 1 + list.length) % list.length)} className="rounded-full bg-white p-3 ring-1 ring-blush hover:ring-hot" aria-label="Previous review"><ChevronLeft className="h-4 w-4" /></button>
                <button onClick={() => setI((x) => (x + 1) % list.length)} className="rounded-full bg-white p-3 ring-1 ring-blush hover:ring-hot" aria-label="Next review"><ChevronRight className="h-4 w-4" /></button>
              </div>
            )}
          </div>
        ) : (
          <p className="text-center text-luxe/60">Verified client reviews will appear here soon.</p>
        )}
        <div className="mt-10 text-center">
          {reviewUrl ? <a href={reviewUrl} target="_blank" rel="noreferrer" className="btn-ghost-dark">Leave a Review</a> : <a href={business.instagram.dm} target="_blank" rel="noreferrer" className="btn-ghost-dark">Leave a Review</a>}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Policies + FAQ ---------------- */
function Accordion({ items, dark }: { items: { q: string; a: string; pending?: boolean }[]; dark?: boolean }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-3">
      {items.map((it, i) => (
        <div key={it.q} className={clsx("overflow-hidden rounded-2xl ring-1", dark ? "bg-white/5 ring-white/10" : "bg-white ring-blush")}>
          <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left">
            <span className={clsx("font-serif text-xl", dark ? "text-ivory" : "text-luxe")}>{it.q}</span>
            <ChevronDown className={clsx("h-5 w-5 shrink-0 text-rosegold transition", open === i && "rotate-180")} />
          </button>
          <AnimatePresence initial={false}>
            {open === i && (
              <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                <p className={clsx("px-6 pb-5 text-sm leading-relaxed", dark ? "text-blush/75" : "text-luxe/70")}>{it.a}</p>
                {it.pending && <p className="px-6 pb-5"><DemoBadge>Draft — pending Cindi&apos;s confirmation</DemoBadge></p>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

export function Policies() {
  const { state } = useStore();
  return (
    <div className="grid gap-14 lg:grid-cols-2">
      <div>
        <h2 className="mb-6 font-serif text-4xl">Policies</h2>
        <Accordion items={state.policies.map((p) => ({ q: p.title, a: p.body, pending: !p.approved }))} />
      </div>
      <div>
        <h2 className="mb-6 font-serif text-4xl">Frequently Asked Questions</h2>
        <Accordion items={faqs.map((f) => ({ q: f.q, a: f.a }))} />
      </div>
    </div>
  );
}

/* ---------------- Contact ---------------- */
export function Contact() {
  const { state, submitInquiry, demo } = useStore();
  const [f, setF] = useState({ name: "", email: "", phone: "", service: "", preferredDate: "", contactPref: "Text", message: "", photo: "" });
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim() || !/^\S+@\S+\.\S+$/.test(f.email) || !f.message.trim()) { setErr("Please add your name, a valid email and a message."); return; }
    setBusy(true); setErr("");
    const r = await submitInquiry(f);
    setBusy(false);
    if (r.ok) setSent(true); else setErr(r.error || "Something went wrong.");
  };
  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_.9fr]">
      <form onSubmit={submit} className="card p-6 sm:p-8" noValidate>
        {sent ? (
          <div className="py-16 text-center">
            <p className="font-script text-5xl text-hot">Thank you!</p>
            <p className="mt-3 text-luxe/70">Your message is on its way to Cindi{demo ? " (simulated in demo mode)" : ""}. She&apos;ll reply by your preferred contact method.</p>
            <button type="button" onClick={() => { setSent(false); setF({ ...f, message: "", photo: "" }); }} className="btn-ghost-dark mt-6">Send another</button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label" htmlFor="c-name">Full Name</label><input id="c-name" className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} autoComplete="name" /></div>
            <div><label className="label" htmlFor="c-email">Email Address</label><input id="c-email" type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoComplete="email" /></div>
            <div><label className="label" htmlFor="c-phone">Phone Number</label><input id="c-phone" type="tel" className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} autoComplete="tel" /></div>
            <div><label className="label" htmlFor="c-svc">Service of Interest</label>
              <select id="c-svc" className="input" value={f.service} onChange={(e) => setF({ ...f, service: e.target.value })}><option value="">Choose a service</option>{state.services.filter((s) => s.enabled).map((s) => <option key={s.id}>{s.name}</option>)}</select></div>
            <div><label className="label" htmlFor="c-date">Preferred Appointment Date</label><input id="c-date" type="date" className="input" value={f.preferredDate} onChange={(e) => setF({ ...f, preferredDate: e.target.value })} /></div>
            <div className="sm:col-span-2"><span className="label">Preferred Contact Method</span>
              <div className="flex flex-wrap gap-2">{["Text", "Call", "Email", "Instagram"].map((m) => <button type="button" key={m} onClick={() => setF({ ...f, contactPref: m })} className={clsx("chip", f.contactPref === m ? "chip-on" : "chip-off")}>{m}</button>)}</div></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="c-msg">Message</label><textarea id="c-msg" rows={5} className="input" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></div>
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed border-blush p-4 text-sm text-luxe/70 hover:border-hot sm:col-span-2">
              {f.photo ? <Image src={f.photo} alt="Your inspiration" width={48} height={48} unoptimized className="h-12 w-12 rounded-lg object-cover" /> : <ImagePlus className="h-5 w-5 text-hot" />}
              {f.photo ? "Inspiration photo attached" : "Optional: upload an inspiration photo"}
              <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const file = e.target.files?.[0]; if (file) try { setF({ ...f, photo: await readImage(file) }); } catch (x) { setErr((x as Error).message); } }} />
            </label>
            {err && <p className="text-sm text-red-600 sm:col-span-2">{err}</p>}
            <button disabled={busy} className="btn-hot sm:col-span-2"><Send className="h-4 w-4" /> {busy ? "Sending…" : "Send Message"}</button>
          </div>
        )}
      </form>
      <div className="space-y-5">
        <div className="marble relative overflow-hidden rounded-3xl p-7 text-blush">
          <Sparkles />
          <p className="font-serif text-3xl text-ivory">Cheeky&apos;s Glam House</p>
          <p className="mt-3 flex gap-3 text-sm"><MapPin className="h-4 w-4 shrink-0 text-rosegold" />Spanish Springs, Nevada<br />Serving Reno, Sparks and surrounding communities.<br />By Appointment</p>
          <p className="mt-2 text-xs text-blush/50">Exact location details are provided with your confirmed appointment.</p>
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            <a href={business.instagram.dm} target="_blank" rel="noreferrer" className="btn-hot btn-sm"><Instagram className="h-4 w-4" /> Message on Instagram</a>
            <a href={`tel:${state.settings.phoneTel}`} className="btn-ghost btn-sm"><Phone className="h-4 w-4" /> Call Cindi</a>
            <Link href="/book" className="btn-ghost btn-sm"><CalendarHeart className="h-4 w-4" /> Book an Appointment</Link>
            <a href={business.facebook.url} target="_blank" rel="noreferrer" className="btn-ghost btn-sm"><Facebook className="h-4 w-4" /> Facebook</a>
          </div>
          <p className="mt-5 text-sm">{state.settings.phoneDisplay} · <a className="hover:text-neon" href={business.instagram.url} target="_blank" rel="noreferrer">{business.instagram.handle}</a></p>
        </div>
        <div className="overflow-hidden rounded-3xl ring-1 ring-blush">
          <iframe title="Map of the Spanish Springs, NV area" src="https://www.google.com/maps?q=Spanish+Springs,+NV&z=12&output=embed" className="h-72 w-full grayscale-[40%]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      </div>
    </div>
  );
}
