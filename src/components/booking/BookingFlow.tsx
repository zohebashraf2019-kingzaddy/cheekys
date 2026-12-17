"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarPlus, Check, ChevronLeft, CreditCard, Download, ImagePlus, Lock, Minus, Plus, Sparkles as SparkIcon, Trash2, X } from "lucide-react";
import clsx from "clsx";
import { categories, durationLabel, priceLabel } from "@/data/catalog";
import { policies as defaultPolicies } from "@/data/content";
import { apptSummary, takeHandoff, useStore } from "@/lib/store";
import { bucket, dayStatus, getSlots, nextAvailable } from "@/lib/availability";
import { quote, type PayChoice } from "@/lib/pricing";
import { fmtDate, fmtTime, money } from "@/lib/time";
import { readImage } from "@/lib/image";
import { download, googleCalUrl, icsFor } from "@/lib/calendar";
import type { Appointment, Customer, DesignSpec } from "@/lib/types";
import { business } from "@/config/business";
import { DemoBadge, Sparkles } from "@/components/ui";
import { MonthCalendar } from "./MonthCalendar";

const STEPS = ["Services", "Customize", "Date & Time", "Your Info", "Review", "Payment"];

type Info = { firstName: string; lastName: string; email: string; phone: string; isNew: "new" | "returning"; contactPref: Customer["contactPref"]; heardFrom: string; requests: string; agree: boolean; createAccount: boolean; smsConsent: boolean };

export function BookingFlow() {
  const store = useStore();
  const { state, demo } = store;
  const [step, setStep] = useState(0);
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [addOns, setAddOns] = useState<{ id: string; qty: number }[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [design, setDesign] = useState<DesignSpec | undefined>();
  const [galleryRef, setGalleryRef] = useState<string | undefined>();
  const [date, setDate] = useState<string>();
  const [time, setTime] = useState<number>();
  const [info, setInfo] = useState<Info>({ firstName: "", lastName: "", email: "", phone: "", isNew: "new", contactPref: "Text", heardFrom: "", requests: "", agree: false, createAccount: false, smsConsent: false });
  const [payChoice, setPayChoice] = useState<PayChoice>("deposit");
  const [tip, setTip] = useState(0);
  const [promo, setPromo] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ a: Appointment; c: Customer } | null>(null);
  const [uploadErr, setUploadErr] = useState("");

  // Hand-off from services menu, designer or gallery
  useEffect(() => {
    const h = takeHandoff<{ serviceIds?: string[]; addOns?: { id: string; qty: number }[]; design?: DesignSpec; requests?: string; galleryRef?: string }>();
    const q = new URLSearchParams(location.search).get("service");
    if (h?.serviceIds?.length) setServiceIds(h.serviceIds);
    else if (q) setServiceIds([q]);
    if (h?.addOns) setAddOns(h.addOns);
    if (h?.design) { setDesign(h.design); if (h.design.inspiration) setImages([h.design.inspiration]); }
    if (h?.galleryRef) setGalleryRef(h.galleryRef);
    if (h?.requests) setInfo((i) => ({ ...i, requests: h.requests! }));
    if (h?.serviceIds?.length || q) setStep(h?.design ? 2 : 1);
  }, []);

  const services = state.services.filter((s) => s.enabled);
  const availableAddOns = state.addOns.filter((a) => a.enabled && (a.approved || demo));
  const s = state.settings;
  const payOptions: PayChoice[] = [...(s.payments.deposit && s.deposit.type !== "none" ? (["deposit"] as const) : []), ...(s.payments.full ? (["full"] as const) : []), ...(s.payments.atAppointment ? (["at-appointment"] as const) : [])];
  useEffect(() => { if (!payOptions.includes(payChoice) && payOptions[0]) setPayChoice(payOptions[0]); }, [payOptions, payChoice]);

  const q = useMemo(() => quote({ serviceIds, addOns, promoCode: appliedPromo, gratuity: tip, payChoice, isNewCustomer: info.isNew === "new" }, services, state.addOns, s, state.promotions),
    [serviceIds, addOns, appliedPromo, tip, payChoice, info.isNew, services, state.addOns, s, state.promotions]);
  const slots = date ? getSlots(date, q.durationMin, s, state.appointments) : [];
  const next = useMemo(() => nextAvailable(q.durationMin, s, state.appointments), [q.durationMin, s, state.appointments]);
  const galleryImg = state.gallery.find((g) => g.id === galleryRef);

  const validInfo = () => {
    const e: Record<string, string> = {};
    if (!info.firstName.trim()) e.firstName = "Required";
    if (!info.lastName.trim()) e.lastName = "Required";
    if (!/^\S+@\S+\.\S+$/.test(info.email)) e.email = "Enter a valid email";
    if (info.phone.replace(/\D/g, "").length < 10) e.phone = "Enter a 10-digit phone number";
    if (!info.agree) e.agree = "Please agree to the appointment policies";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const canNext = [serviceIds.length > 0, true, date != null && time != null, true, true, true][step];
  const goNext = () => {
    if (step === 3 && !validInfo()) return;
    setStep((x) => Math.min(5, x + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submit = async () => {
    if (date == null || time == null) return;
    setBusy(true);
    // re-check availability right before booking (server does this again in production)
    if (!getSlots(date, q.durationMin, s, state.appointments).includes(time)) {
      setBusy(false); setErrors({ submit: "Sorry — that time was just taken. Please choose another." }); setStep(2); setTime(undefined); return;
    }
    const res = await store.createBooking({
      customer: { firstName: info.firstName.trim(), lastName: info.lastName.trim(), email: info.email.trim(), phone: info.phone.trim(), contactPref: info.contactPref, isNew: info.isNew === "new", heardFrom: info.heardFrom, smsConsent: info.smsConsent, emailOptIn: true },
      appointment: {
        serviceIds, addOns, date, startMin: time, durationMin: q.durationMin, subtotal: q.subtotal, discount: q.discount, tax: q.tax, gratuity: q.gratuity, total: q.total,
        quoteRequired: q.quoteRequired, promoCode: q.promo?.code, requests: info.requests, design, inspirationImages: images, galleryRef, dueNow: q.dueNow,
      },
    });
    setBusy(false);
    if (res.error) { setErrors({ submit: res.error }); return; }
    if (res.checkoutUrl) { window.location.href = res.checkoutUrl; return; }
    setDone({ a: res.appointment, c: res.customer });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (done) return <Confirmation a={done.a} c={done.c} />;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div>
        {/* Progress */}
        <ol className="mb-8 grid grid-cols-6 gap-1.5" aria-label="Booking progress">
          {STEPS.map((l, i) => (
            <li key={l}>
              <button onClick={() => i < step && setStep(i)} disabled={i >= step} className="w-full text-left">
                <span className={clsx("block h-1.5 rounded-full transition", i <= step ? "bg-hot" : "bg-blush")} />
                <span className={clsx("mt-2 hidden text-[11px] font-semibold uppercase tracking-wider sm:block", i === step ? "text-hot" : "text-luxe/45")}>{i + 1}. {l}</span>
              </button>
            </li>
          ))}
        </ol>
        <p className="mb-6 text-xs font-semibold uppercase tracking-widest text-hot sm:hidden">Step {step + 1} of 6 · {STEPS[step]}</p>

        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }} className="card p-5 sm:p-8">
            {step === 0 && (
              <>
                <h2 className="font-serif text-3xl">Select Your Services</h2>
                <p className="mt-1 text-sm text-luxe/60">Choose one or more — your total updates as you go.</p>
                {categories.filter((c) => c.id !== "all" && c.id !== "addons" && c.id !== "specials").map((c) => {
                  const list = services.filter((x) => x.category === c.id);
                  if (!list.length) return null;
                  return (
                    <div key={c.id} className="mt-7">
                      <p className="eyebrow mb-3">{c.label}</p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {list.map((sv) => {
                          const on = serviceIds.includes(sv.id);
                          return (
                            <button key={sv.id} onClick={() => setServiceIds((p) => (on ? p.filter((x) => x !== sv.id) : [...p, sv.id]))} aria-pressed={on}
                              className={clsx("flex items-center gap-3 rounded-2xl p-3 text-left ring-1 transition", on ? "bg-hot/10 ring-hot" : "ring-blush hover:ring-hot/60")}>
                              <Image src={sv.image} alt="" width={56} height={56} className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                              <span className="min-w-0 flex-1">
                                <span className="block font-medium text-luxe">{sv.name}</span>
                                <span className="text-xs text-luxe/55">{priceLabel(services, sv)} · {durationLabel(sv.durationMin)}</span>
                              </span>
                              <span className={clsx("grid h-6 w-6 shrink-0 place-items-center rounded-full", on ? "bg-hot text-white" : "ring-1 ring-blush")}>{on && <Check className="h-3.5 w-3.5" />}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </>
            )}

            {step === 1 && (
              <>
                <h2 className="font-serif text-3xl">Customize Your Appointment</h2>
                {design && (
                  <div className="mt-5 rounded-2xl bg-blush/40 p-4 text-sm">
                    <p className="flex items-center gap-2 font-semibold text-hot"><SparkIcon className="h-4 w-4" /> Your Dream Set is attached</p>
                    <p className="mt-1 text-luxe/70">{design.length} {design.shape} · {design.color} · {design.finish}{design.extras.length ? ` · ${design.extras.join(", ")}` : ""}</p>
                  </div>
                )}
                {galleryImg && (
                  <div className="mt-5 flex items-center gap-3 rounded-2xl bg-blush/40 p-3 text-sm">
                    <Image src={galleryImg.src} alt="" width={56} height={56} className="h-14 w-14 rounded-xl object-cover" />
                    <p className="flex-1 text-luxe/75"><span className="font-semibold text-hot">Look attached:</span> {galleryImg.alt}</p>
                    <button onClick={() => setGalleryRef(undefined)} aria-label="Remove look"><X className="h-4 w-4" /></button>
                  </div>
                )}
                <p className="eyebrow mb-3 mt-7">Add-ons</p>
                <div className="space-y-2">
                  {availableAddOns.map((a) => {
                    const cur = addOns.find((x) => x.id === a.id);
                    const setQty = (n: number) => setAddOns((p) => (n <= 0 ? p.filter((x) => x.id !== a.id) : cur ? p.map((x) => (x.id === a.id ? { ...x, qty: n } : x)) : [...p, { id: a.id, qty: n }]));
                    return (
                      <div key={a.id} className={clsx("flex items-center justify-between gap-3 rounded-2xl px-4 py-3 ring-1", cur ? "bg-hot/5 ring-hot" : "ring-blush")}>
                        <div>
                          <p className="text-sm font-medium">{a.name} {!a.approved && <DemoBadge>Pending approval</DemoBadge>}</p>
                          <p className="text-xs text-luxe/55">{a.approved && a.price != null ? `${money(a.price)}${a.unit === "per nail" ? " per nail" : ""}` : "Quote Required"}</p>
                        </div>
                        {a.unit === "per nail" ? (
                          <div className="flex items-center gap-2">
                            <button onClick={() => setQty((cur?.qty ?? 0) - 1)} className="rounded-full p-1.5 ring-1 ring-blush" aria-label={`Fewer ${a.name}`}><Minus className="h-3.5 w-3.5" /></button>
                            <span className="w-6 text-center text-sm font-semibold">{cur?.qty ?? 0}</span>
                            <button onClick={() => setQty(Math.min(10, (cur?.qty ?? 0) + 1))} className="rounded-full p-1.5 ring-1 ring-blush" aria-label={`More ${a.name}`}><Plus className="h-3.5 w-3.5" /></button>
                          </div>
                        ) : (
                          <button onClick={() => setQty(cur ? 0 : 1)} className={clsx("btn btn-sm", cur ? "bg-hot text-white" : "ring-1 ring-blush")}>{cur ? "Added" : "Add"}</button>
                        )}
                      </div>
                    );
                  })}
                </div>
                <p className="eyebrow mb-3 mt-7">Inspiration photos</p>
                <div className="flex flex-wrap gap-3">
                  {images.map((src, i) => (
                    <div key={i} className="relative">
                      <Image src={src} alt={`Inspiration ${i + 1}`} width={80} height={80} unoptimized className="h-20 w-20 rounded-xl object-cover" />
                      <button onClick={() => setImages((p) => p.filter((_, j) => j !== i))} className="absolute -right-2 -top-2 rounded-full bg-midnight p-1 text-white" aria-label="Remove photo"><Trash2 className="h-3 w-3" /></button>
                    </div>
                  ))}
                  {images.length < 4 && (
                    <label className="grid h-20 w-20 cursor-pointer place-items-center rounded-xl border-2 border-dashed border-blush text-hot hover:border-hot">
                      <ImagePlus className="h-6 w-6" />
                      <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { setUploadErr(""); const u = await readImage(f); setImages((p) => [...p, u]); } catch (err) { setUploadErr((err as Error).message); } }} />
                    </label>
                  )}
                </div>
                {uploadErr && <p className="mt-2 text-xs text-red-600">{uploadErr}</p>}
                <label className="label mt-7" htmlFor="req">Special requests</label>
                <textarea id="req" rows={4} className="input" value={info.requests} onChange={(e) => setInfo({ ...info, requests: e.target.value })} placeholder="Colors, length, existing set removal, anything Cindi should know…" />
              </>
            )}

            {step === 2 && (
              <>
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <h2 className="font-serif text-3xl">Select Date & Time</h2>
                  <p className="text-xs text-luxe/50">All times Pacific (Spanish Springs, NV)</p>
                </div>
                {s.hoursAreDemo && demo && <p className="mt-2"><DemoBadge>Demo working hours</DemoBadge></p>}
                {next && (
                  <button onClick={() => { setDate(next.date); setTime(next.startMin); }} className="mt-4 flex w-full items-center justify-between rounded-2xl bg-midnight px-5 py-4 text-left text-blush">
                    <span><span className="block text-[11px] uppercase tracking-[0.25em] text-champagne">Next available</span>{fmtDate(next.date, { weekday: "long", month: "short", day: "numeric" })} · {fmtTime(next.startMin)}</span>
                    <span className="btn-hot btn-sm">Choose</span>
                  </button>
                )}
                <div className="mt-6 grid gap-8 md:grid-cols-2">
                  <MonthCalendar value={date} onChange={(d) => { setDate(d); setTime(undefined); }} statusFor={(d) => dayStatus(d, q.durationMin, s, state.appointments)} />
                  <div>
                    {!date ? <p className="rounded-2xl bg-blush/30 p-6 text-center text-sm text-luxe/60">Pick a date to see open times.</p> : (
                      <>
                        <p className="font-serif text-xl">{fmtDate(date, { weekday: "long", month: "long", day: "numeric" })}</p>
                        {slots.length === 0 && <p className="mt-3 text-sm text-luxe/60">No openings for this length of appointment — try another day.</p>}
                        {(["Morning", "Afternoon", "Evening"] as const).map((b) => {
                          const list = slots.filter((t) => bucket(t) === b);
                          if (!list.length) return null;
                          return (
                            <div key={b} className="mt-4">
                              <p className="eyebrow mb-2">{b}</p>
                              <div className="grid grid-cols-3 gap-2">
                                {list.map((t) => (
                                  <button key={t} onClick={() => setTime(t)} aria-pressed={time === t} className={clsx("rounded-xl py-2.5 text-sm transition", time === t ? "bg-hot font-semibold text-white shadow-glow" : "ring-1 ring-blush hover:ring-hot")}>{fmtTime(t)}</button>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </>
                    )}
                    {errors.submit && <p className="mt-4 text-sm text-red-600">{errors.submit}</p>}
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h2 className="font-serif text-3xl">Your Information</h2>
                <p className="mt-1 text-sm text-luxe/60">Book as a guest — or create an account to manage appointments faster.</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  {([["firstName", "First Name", "given-name"], ["lastName", "Last Name", "family-name"], ["email", "Email Address", "email"], ["phone", "Phone Number", "tel"]] as const).map(([k, l, ac]) => (
                    <div key={k}>
                      <label className="label" htmlFor={k}>{l}</label>
                      <input id={k} autoComplete={ac} type={k === "email" ? "email" : k === "phone" ? "tel" : "text"} className={clsx("input", errors[k] && "border-red-400")} value={info[k]} onChange={(e) => setInfo({ ...info, [k]: e.target.value })} aria-invalid={!!errors[k]} />
                      {errors[k] && <p className="mt-1 text-xs text-red-600">{errors[k]}</p>}
                    </div>
                  ))}
                  <div>
                    <span className="label">New or returning?</span>
                    <div className="flex gap-2">{(["new", "returning"] as const).map((v) => <button key={v} onClick={() => setInfo({ ...info, isNew: v })} className={clsx("chip flex-1 justify-center", info.isNew === v ? "chip-on" : "chip-off")}>{v === "new" ? "New client" : "Returning"}</button>)}</div>
                  </div>
                  <div>
                    <label className="label" htmlFor="pref">Preferred contact</label>
                    <select id="pref" className="input" value={info.contactPref} onChange={(e) => setInfo({ ...info, contactPref: e.target.value as Info["contactPref"] })}>{["Text", "Call", "Email", "Instagram"].map((x) => <option key={x}>{x}</option>)}</select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="heard">How did you hear about us?</label>
                    <select id="heard" className="input" value={info.heardFrom} onChange={(e) => setInfo({ ...info, heardFrom: e.target.value })}>
                      <option value="">Choose one</option>{["Instagram", "Facebook", "Friend or family referral", "Google", "Walked by / saw a card", "Other"].map((x) => <option key={x}>{x}</option>)}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="req2">Special requests</label>
                    <textarea id="req2" rows={3} className="input" value={info.requests} onChange={(e) => setInfo({ ...info, requests: e.target.value })} />
                  </div>
                </div>
                <div className="mt-5 space-y-3 text-sm">
                  <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 accent-[#FF2585]" checked={info.smsConsent} onChange={(e) => setInfo({ ...info, smsConsent: e.target.checked })} /><span>Text me appointment reminders. Message & data rates may apply; reply STOP to opt out.</span></label>
                  <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 accent-[#FF2585]" checked={info.createAccount} onChange={(e) => setInfo({ ...info, createAccount: e.target.checked })} /><span>Create my client account (we&apos;ll email you a secure sign-in link — no password needed).</span></label>
                  <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 accent-[#FF2585]" checked={info.agree} onChange={(e) => setInfo({ ...info, agree: e.target.checked })} aria-invalid={!!errors.agree} /><span>I have read and agree to the <Link href="/policies" target="_blank" className="font-semibold text-hot underline">appointment policies</Link>.</span></label>
                  {errors.agree && <p className="text-xs text-red-600">{errors.agree}</p>}
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <h2 className="font-serif text-3xl">Review Your Appointment</h2>
                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  <div className="rounded-2xl bg-blush/30 p-5">
                    <p className="eyebrow">When</p>
                    <p className="mt-1 font-serif text-2xl">{date && fmtDate(date)}</p>
                    <p className="text-luxe/70">{time != null && fmtTime(time)} · approx. {durationLabel(q.durationMin)}</p>
                    <p className="eyebrow mt-4">Where</p>
                    <p className="text-sm text-luxe/70">Spanish Springs, NV — exact address is sent with your confirmed appointment.</p>
                  </div>
                  <div className="rounded-2xl bg-blush/30 p-5 text-sm">
                    <p className="eyebrow">Client</p>
                    <p className="mt-1 font-medium">{info.firstName} {info.lastName}</p>
                    <p className="text-luxe/70">{info.email} · {info.phone}</p>
                    <p className="text-luxe/70">Prefers: {info.contactPref}</p>
                  </div>
                </div>
                <Totals q={q} className="mt-6" />
                <details className="mt-6 rounded-2xl ring-1 ring-blush">
                  <summary className="cursor-pointer px-5 py-4 text-sm font-semibold">Appointment policies</summary>
                  <div className="space-y-3 px-5 pb-5 text-sm text-luxe/70">
                    {(state.policies.length ? state.policies : defaultPolicies).slice(0, 6).map((p) => <p key={p.id}><span className="font-semibold text-luxe">{p.title}:</span> {p.body}</p>)}
                  </div>
                </details>
              </>
            )}

            {step === 5 && (
              <>
                <h2 className="font-serif text-3xl">Secure Payment</h2>
                {demo && <p className="mt-2 rounded-xl bg-champagne/20 px-4 py-3 text-xs text-[#7a5530] ring-1 ring-champagne">Demo checkout — no card is charged. In production this opens Stripe&apos;s secure hosted checkout (cards, Apple Pay, Google Pay). Card details never touch this website.</p>}
                <p className="eyebrow mb-3 mt-6">How would you like to pay?</p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {payOptions.map((p) => (
                    <button key={p} onClick={() => setPayChoice(p)} className={clsx("rounded-2xl p-4 text-left ring-1 transition", payChoice === p ? "bg-hot/10 ring-hot" : "ring-blush")}>
                      <p className="text-sm font-semibold">{p === "deposit" ? "Pay Deposit" : p === "full" ? "Pay in Full" : "Pay at Appointment"}</p>
                      <p className="text-xs text-luxe/55">{p === "deposit" ? `${money(q.deposit)} today` : p === "full" ? `${money(q.total)} today` : "Nothing due today"}</p>
                    </button>
                  ))}
                </div>
                {s.payments.gratuity && payChoice === "full" && (
                  <>
                    <p className="eyebrow mb-3 mt-6">Optional gratuity</p>
                    <div className="flex flex-wrap gap-2">
                      {[0, 15, 20, 25].map((pct) => {
                        const amt = Math.round(q.subtotal * pct) / 100;
                        return <button key={pct} onClick={() => setTip(amt)} className={clsx("chip", tip === amt ? "chip-on" : "chip-off")}>{pct ? `${pct}% · ${money(amt)}` : "No tip"}</button>;
                      })}
                    </div>
                  </>
                )}
                {s.payments.promoCodes && (
                  <div className="mt-6">
                    <label className="label" htmlFor="promo">Promotional code</label>
                    <div className="flex gap-2">
                      <input id="promo" className="input uppercase" value={promo} onChange={(e) => setPromo(e.target.value)} placeholder="Enter code" />
                      <button onClick={() => setAppliedPromo(promo)} className="btn-ghost-dark btn-sm">Apply</button>
                    </div>
                    {appliedPromo && (q.promo ? <p className="mt-1 text-xs text-green-700">Code applied: {q.promo.title}</p> : <p className="mt-1 text-xs text-red-600">{q.promoError}</p>)}
                  </div>
                )}
                <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-luxe/55">
                  <Lock className="h-3.5 w-3.5" /> Secured by Stripe ·
                  {["Credit Card", "Debit Card", ...(s.payments.applePay ? ["Apple Pay"] : []), ...(s.payments.googlePay ? ["Google Pay"] : [])].map((m) => <span key={m} className="rounded-md bg-blush/50 px-2 py-1">{m}</span>)}
                </div>
                <Totals q={q} className="mt-6" />
                {q.quoteRequired && <p className="mt-3 text-xs text-luxe/60">Some items need a quote — Cindi will confirm the final price before your appointment. Any payment today applies to your total.</p>}
                {errors.submit && <p className="mt-3 text-sm text-red-600">{errors.submit}</p>}
                <button onClick={submit} disabled={busy} className="btn-hot mt-6 w-full py-4 text-base">
                  <CreditCard className="h-5 w-5" /> {busy ? "Processing…" : q.dueNow > 0 ? `${demo ? "Simulate Payment" : "Pay"} ${money(q.dueNow)} & Book` : "Request Appointment"}
                </button>
              </>
            )}

            <div className="mt-8 flex justify-between">
              {step > 0 ? <button onClick={() => setStep((x) => x - 1)} className="btn-ghost-dark btn-sm"><ChevronLeft className="h-4 w-4" /> Back</button> : <span />}
              {step < 5 && <button onClick={goNext} disabled={!canNext} className="btn-hot btn-sm">Continue</button>}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Live summary */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="marble relative overflow-hidden rounded-3xl p-6 text-blush">
          <p className="eyebrow">Your Booking</p>
          {serviceIds.length === 0 ? <p className="mt-3 text-sm text-blush/60">No services selected yet.</p> : (
            <ul className="mt-3 space-y-2 text-sm">
              {q.lines.map((l, i) => <li key={i} className="flex justify-between gap-3"><span>{l.label}</span><span className={l.amount == null ? "text-champagne" : "text-white"}>{l.amount == null ? "Quote" : `${money(l.amount)}${l.startingAt ? "+" : ""}`}</span></li>)}
            </ul>
          )}
          {date && <p className="mt-4 border-t border-white/10 pt-4 text-sm">{fmtDate(date, { weekday: "short", month: "short", day: "numeric" })}{time != null && ` · ${fmtTime(time)}`}</p>}
          <div className="mt-4 flex justify-between border-t border-white/10 pt-4">
            <span className="text-sm">Estimated total</span>
            <span className="text-xl font-semibold text-neon">{money(q.total)}{(q.quoteRequired || q.startingAt) && "+"}</span>
          </div>
          <p className="mt-1 text-xs text-blush/50">Approx. {durationLabel(q.durationMin)}</p>
          {serviceIds.length > 0 && step === 0 && <p className="mt-4 text-[11px] text-blush/50">Need help choosing? Try <Link href="/design" className="text-neon underline">Design Your Dream Set</Link>.</p>}
        </div>
      </aside>
    </div>
  );
}

function Totals({ q, className }: { q: ReturnType<typeof quote>; className?: string }) {
  const row = (l: string, v: string, strong?: boolean) => <div className={clsx("flex justify-between py-1.5", strong && "text-base font-semibold text-luxe")}><span>{l}</span><span>{v}</span></div>;
  return (
    <div className={clsx("rounded-2xl p-5 text-sm text-luxe/70 ring-1 ring-blush", className)}>
      {q.lines.map((l, i) => <div key={i}>{row(l.label, l.amount == null ? "Quote Required" : `${money(l.amount)}${l.startingAt ? "+" : ""}`)}</div>)}
      <div className="my-2 h-px bg-blush" />
      {row("Service subtotal", money(q.subtotal))}
      {q.discount > 0 && row(`Discount${q.promo ? ` (${q.promo.code})` : ""}`, `−${money(q.discount)}`)}
      {row("Tax", q.tax ? money(q.tax) : "Not applicable")}
      {q.gratuity > 0 && row("Gratuity", money(q.gratuity))}
      {row("Total", `${money(q.total)}${q.quoteRequired || q.startingAt ? "+" : ""}`, true)}
      {row("Due today", money(q.dueNow))}
      {row("Remaining balance", money(q.remaining))}
    </div>
  );
}

export function Confirmation({ a, c }: { a: Appointment; c: Customer }) {
  const { state, demo } = useStore();
  const summary = apptSummary(a, state);
  const ev = { ref: a.ref, title: `Cheeky's Glam House — ${summary}`, date: a.date, startMin: a.startMin, durationMin: a.durationMin, description: `Booking ref ${a.ref}\n${summary}\nManage: ${typeof window !== "undefined" ? location.origin : ""}/appointments?ref=${a.ref}`, location: "Spanish Springs, NV (address sent with confirmation)" };
  const details = [`Cheeky's Glam House — Appointment ${demo ? "(SIMULATED DEMO BOOKING)" : ""}`, `Reference: ${a.ref}`, `Client: ${c.firstName} ${c.lastName}`, `Services: ${summary}`, `When: ${fmtDate(a.date)} at ${fmtTime(a.startMin)} (Pacific)`, `Status: ${a.status}`, `Total: ${money(a.total)}`, `Paid: ${money(a.paid)}`, `Remaining: ${money(a.total - a.paid)}`].join("\n");
  return (
    <div className="marble relative mx-auto max-w-2xl overflow-hidden rounded-[2.5rem] p-8 text-center text-blush sm:p-12">
      <Sparkles />
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200, damping: 14 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-hot shadow-glow">
        <motion.svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ opacity: 0, scale: 0.4, rotate: -20 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ delay: 0.25, type: "spring", stiffness: 260, damping: 12 }}>
          <path d="M5 12.5 10 17 19 7" />
        </motion.svg>
      </motion.div>
      {demo && <p className="mt-6"><span className="demo-badge">Simulated demo booking — no real appointment or charge</span></p>}
      <h2 className="mt-5 font-serif text-4xl text-ivory sm:text-5xl">You&apos;re All Booked, <span className="font-script text-neon neon-text">Gorgeous!</span></h2>
      <p className="mt-3 text-sm text-blush/70">{a.status === "requested" ? "Your request has been sent to Cindi. You'll get a confirmation once she approves it." : "Your appointment is confirmed."} A summary was emailed to {c.email}.</p>
      <dl className="mx-auto mt-8 grid max-w-md gap-2 text-left text-sm">
        {[["Reference", a.ref], ["Services", summary], ["When", `${fmtDate(a.date)} · ${fmtTime(a.startMin)}`], ["Status", a.status === "requested" ? "Pending Cindi's approval" : "Confirmed"], ["Payment", a.payStatus === "simulated" ? `${money(a.paid)} (simulated)` : a.paid ? money(a.paid) : "Pay at appointment"], ["Remaining balance", `${money(a.total - a.paid)}${a.quoteRequired ? " + quote items" : ""}`]].map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 border-b border-white/10 py-2"><dt className="text-blush/55">{k}</dt><dd className="text-right text-ivory">{v}</dd></div>
        ))}
      </dl>
      <div className="mt-8 grid gap-2 sm:grid-cols-2">
        <button onClick={() => download(`${a.ref}.ics`, icsFor(ev), "text/calendar")} className="btn-ghost btn-sm"><CalendarPlus className="h-4 w-4" /> Add to Apple Calendar</button>
        <a href={googleCalUrl(ev)} target="_blank" rel="noreferrer" className="btn-ghost btn-sm"><CalendarPlus className="h-4 w-4" /> Add to Google Calendar</a>
        <button onClick={() => download(`${a.ref}-details.txt`, details)} className="btn-ghost btn-sm"><Download className="h-4 w-4" /> Download Appointment Details</button>
        <Link href={`/appointments?ref=${a.ref}&token=${a.manageToken}`} className="btn-ghost btn-sm">Manage My Appointment</Link>
        <a href={business.instagram.dm} target="_blank" rel="noreferrer" className="btn-ghost btn-sm">Contact Cindi</a>
        <Link href="/" className="btn-hot btn-sm">Return to Homepage</Link>
      </div>
    </div>
  );
}
