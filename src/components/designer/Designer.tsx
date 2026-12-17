"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Heart, ImagePlus, RotateCcw, Send, Sparkles as SparkIcon } from "lucide-react";
import clsx from "clsx";
import { colors, designExtras, designerServices, finishes, lengths, shapes } from "@/data/content";
import { durationLabel } from "@/data/catalog";
import { setHandoff, useStore } from "@/lib/store";
import { copyText, readImage } from "@/lib/image";
import { money } from "@/lib/time";
import { business } from "@/config/business";
import { NailPreview, nailPath } from "./NailPreview";

type D = { serviceId: string; shape: string; length: string; color: string; customColor: string; finish: string; extras: string[]; accentNails: number; inspiration?: string; notes: string };
const START: D = { serviceId: "gel-manicure", shape: "Almond", length: "Medium", color: "Soft Pink", customColor: "#E8A0BF", finish: "Glossy", extras: [], accentNails: 2, notes: "" };
const STEPS = ["Service", "Shape", "Length", "Color", "Finish", "Personalize"];

export function Designer({ dark = true }: { dark?: boolean }) {
  const { state, saveDesign } = useStore();
  const router = useRouter();
  const [d, setD] = useState<D>(START);
  const [step, setStep] = useState(0);
  const [toast, setToast] = useState("");
  const set = (p: Partial<D>) => setD((x) => ({ ...x, ...p }));
  const flash = (t: string) => { setToast(t); setTimeout(() => setToast(""), 2600); };

  const svc = state.services.find((s) => s.id === d.serviceId);
  const col = colors.find((c) => c.name === d.color)!;
  const hex = col.custom ? d.customColor : col.hex;

  // Pricing: only configured, approved prices count; everything else is "Quote Required".
  const calc = useMemo(() => {
    const lines: { label: string; amount: number | null }[] = [];
    let total = svc?.price ?? 0;
    let quote = svc?.price == null;
    let dur = svc?.durationMin ?? 60;
    const addOns: { id: string; qty: number }[] = [];
    lines.push({ label: svc?.name ?? "Service", amount: svc?.price ?? null });
    const addLine = (label: string, addOnId?: string, qty = 1) => {
      const a = addOnId ? state.addOns.find((x) => x.id === addOnId) : undefined;
      const priced = a && a.approved && a.price != null;
      if (a) dur += a.durationMin;
      if (priced) {
        const amt = a!.price! * qty;
        total += amt;
        const ex = addOns.find((x) => x.id === a!.id);
        if (ex) ex.qty += qty; else addOns.push({ id: a!.id, qty });
        lines.push({ label: `${label}${a!.unit === "per nail" ? ` (${qty} nails)` : ""}`, amount: amt });
      } else {
        quote = true;
        lines.push({ label, amount: null });
      }
    };
    const includedFinish = d.finish === "Glossy" || d.finish === "Matte" || (d.finish === "French Tips" && d.serviceId === "french-manicure");
    if (!includedFinish) addLine(`${d.finish} finish`, d.finish === "French Tips" ? "detailed-french" : d.finish === "Chrome" || d.finish === "Cat Eye" ? "chrome" : d.finish === "Glitter" ? "glitter" : undefined);
    for (const e of d.extras) {
      const ex = designExtras.find((x) => x.name === e)!;
      addLine(e, ex.addOnId, ex.perNail ? d.accentNails : 1);
    }
    if (d.color === "Custom Color") lines.push({ label: "Custom color match", amount: null });
    if (d.length === "Long" || d.length === "Extra Long") {
      if (d.serviceId === "gel-x") addLine(`${d.length} length`, "extra-length");
    }
    if (svc?.startingAt) quote = true;
    return { lines, total, quote, dur, addOns };
  }, [d, svc, state.addOns]);

  const summaryText = () =>
    [
      `💅 My Dream Set — Cheeky's Glam House`,
      `Service: ${svc?.name}`, `Shape: ${d.shape}`, `Length: ${d.length}`,
      `Color: ${d.color === "Custom Color" ? `Custom (${d.customColor})` : d.color}`, `Finish: ${d.finish}`,
      `Add-ons: ${d.extras.length ? d.extras.join(", ") : "None"}`,
      `Estimated price: ${money(calc.total)}${calc.quote ? " + items that need a quote" : ""}`,
      `Estimated time: ${durationLabel(calc.dur)}`,
      d.notes ? `Notes: ${d.notes}` : "",
    ].filter(Boolean).join("\n");

  const spec = () => ({ serviceId: d.serviceId, shape: d.shape, length: d.length, color: d.color, customColor: d.color === "Custom Color" ? d.customColor : undefined, finish: d.finish, extras: d.extras, notes: d.notes, inspiration: d.inspiration });

  const book = () => {
    setHandoff({ serviceIds: [d.serviceId], addOns: calc.addOns, design: spec(), requests: summaryText() });
    router.push("/book");
  };

  const T = dark ? "text-ivory" : "text-luxe";
  const M = dark ? "text-blush/70" : "text-luxe/60";
  const chip = (on: boolean) => clsx("chip", on ? "chip-on" : dark ? "chip-off-dark" : "chip-off");

  return (
    <div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
      {/* Controls */}
      <div>
        <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
          {STEPS.map((s, i) => (
            <button key={s} onClick={() => setStep(i)} className={clsx("flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition", i === step ? "bg-hot text-white shadow-glow" : i < step ? "bg-rosegold/25 text-champagne" : dark ? "bg-white/5 text-blush/60" : "bg-blush/50 text-luxe/60")}>
              <span className="grid h-5 w-5 place-items-center rounded-full bg-black/20 text-[10px]">{i < step ? <Check className="h-3 w-3" /> : i + 1}</span>{s}
            </button>
          ))}
        </div>

        <div className={clsx("min-h-[330px] rounded-3xl p-6 sm:p-8", dark ? "card-dark" : "card")}>
          <AnimatePresence mode="wait">
            <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
              <p className="eyebrow">Step {step + 1} of 6</p>
              <h3 className={clsx("mt-1 font-serif text-3xl", T)}>
                {["Choose Your Service", "Choose Your Nail Shape", "Choose Your Length", "Choose Your Color", "Choose Your Finish", "Personalize Your Design"][step]}
              </h3>

              {step === 0 && (
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {designerServices.map((id) => {
                    const s = state.services.find((x) => x.id === id);
                    if (!s || !s.enabled) return null;
                    return (
                      <button key={id} onClick={() => set({ serviceId: id, finish: id === "french-manicure" ? "French Tips" : d.finish })} className={clsx("rounded-2xl p-4 text-left ring-1 transition", d.serviceId === id ? "bg-hot/15 ring-hot" : dark ? "ring-white/10 hover:ring-neon/60" : "ring-blush hover:ring-hot")}>
                        <p className={clsx("font-serif text-xl", T)}>{s.name}</p>
                        <p className="text-sm font-semibold text-neon">{s.price != null ? `${s.startingAt ? "From " : ""}${money(s.price)}${s.startingAt ? "+" : ""}` : "Quote Required"}</p>
                      </button>
                    );
                  })}
                </div>
              )}

              {step === 1 && (
                <div className="mt-6 grid grid-cols-4 gap-3 sm:grid-cols-7">
                  {shapes.map((sh) => (
                    <button key={sh} onClick={() => set({ shape: sh })} className={clsx("flex flex-col items-center gap-2 rounded-2xl p-3 ring-1 transition", d.shape === sh ? "bg-hot/15 ring-hot" : dark ? "ring-white/10 hover:ring-neon/60" : "ring-blush hover:ring-hot")} aria-pressed={d.shape === sh}>
                      <svg viewBox="-2 -2 34 64" className="h-16 w-9"><path d={nailPath(sh, 30, 60)} fill={hex} stroke="#D9A08B" strokeWidth="1.2" /></svg>
                      <span className={clsx("text-[11px]", M)}>{sh}</span>
                    </button>
                  ))}
                </div>
              )}

              {step === 2 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {lengths.map((l) => <button key={l} onClick={() => set({ length: l })} className={chip(d.length === l)}>{l}</button>)}
                  <p className={clsx("mt-3 w-full text-xs", M)}>Longer lengths are usually created with Gel-X or hard gel.</p>
                </div>
              )}

              {step === 3 && (
                <div className="mt-6">
                  <div className="grid grid-cols-4 gap-3 sm:grid-cols-7">
                    {colors.map((c) => (
                      <button key={c.name} onClick={() => set({ color: c.name, finish: c.name === "French White" ? "French Tips" : d.finish })} className="group flex flex-col items-center gap-1.5" aria-pressed={d.color === c.name} aria-label={c.name}>
                        <svg viewBox="-2 -2 28 48" className={clsx("h-14 w-8 transition", d.color === c.name && "scale-110 drop-shadow-[0_0_8px_rgba(255,37,133,.8)]")}>
                          <defs><linearGradient id={`sw-${c.name.replace(/\s/g, "")}`} x1="0" x2="1"><stop offset="0" stopColor={c.custom ? "#FF2585" : c.hex} /><stop offset={c.custom ? ".5" : "1"} stopColor={c.custom ? "#C9B6E4" : c.hex} /><stop offset="1" stopColor={c.custom ? "#E6C29A" : c.hex} /></linearGradient></defs>
                          <path d={nailPath("Almond", 24, 44)} fill={`url(#sw-${c.name.replace(/\s/g, "")})`} stroke={d.color === c.name ? "#FF2585" : "#D9A08B"} strokeWidth="1.2" />
                          {c.hex2 && <path d="M2,8 Q12,-2 22,8 L22,3 Q12,-6 2,3Z" fill="#fff" />}
                          {c.sparkle && <><circle cx="8" cy="18" r="1" fill="#fff" /><circle cx="15" cy="26" r=".9" fill="#fff" /><circle cx="11" cy="32" r=".8" fill="#fff" /></>}
                        </svg>
                        <span className={clsx("text-center text-[10px] leading-tight", M)}>{c.name}</span>
                      </button>
                    ))}
                  </div>
                  {d.color === "Custom Color" && (
                    <label className={clsx("mt-5 flex items-center gap-3 text-sm", M)}>
                      Pick your custom shade <input type="color" value={d.customColor} onChange={(e) => set({ customColor: e.target.value })} className="h-10 w-14 cursor-pointer rounded-lg border-0 bg-transparent" />
                    </label>
                  )}
                </div>
              )}

              {step === 4 && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {finishes.map((f) => <button key={f} onClick={() => set({ finish: f })} className={chip(d.finish === f)}>{f}</button>)}
                </div>
              )}

              {step === 5 && (
                <div className="mt-6 space-y-5">
                  <div className="flex flex-wrap gap-2">
                    {designExtras.map((x) => (
                      <button key={x.name} onClick={() => set({ extras: d.extras.includes(x.name) ? d.extras.filter((e) => e !== x.name) : [...d.extras, x.name] })} className={chip(d.extras.includes(x.name))}>
                        {d.extras.includes(x.name) && <Check className="h-3 w-3" />}{x.name}
                      </button>
                    ))}
                  </div>
                  {d.extras.some((e) => designExtras.find((x) => x.name === e)?.perNail) && (
                    <label className={clsx("flex items-center gap-3 text-sm", M)}>
                      Accent nails
                      <input type="range" min={1} max={10} value={d.accentNails} onChange={(e) => set({ accentNails: Number(e.target.value) })} className="accent-[#FF2585]" />
                      <span className="font-semibold text-neon">{d.accentNails}</span>
                    </label>
                  )}
                  <label className={clsx("flex cursor-pointer items-center gap-3 rounded-2xl border border-dashed p-4 text-sm transition hover:border-neon", dark ? "border-white/20 text-blush/80" : "border-blush text-luxe/70")}>
                    {d.inspiration ? <Image src={d.inspiration} alt="Your inspiration" width={56} height={56} className="h-14 w-14 rounded-xl object-cover" unoptimized /> : <ImagePlus className="h-6 w-6 text-neon" />}
                    <span>{d.inspiration ? "Inspiration photo added — tap to change" : "Upload an inspiration photo"}</span>
                    <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { try { set({ inspiration: await readImage(f) }); } catch (err) { flash((err as Error).message); } } }} />
                  </label>
                  <textarea value={d.notes} onChange={(e) => set({ notes: e.target.value })} rows={2} placeholder="Anything else Cindi should know?" className={clsx("input", dark && "border-white/15 bg-white/5 text-ivory placeholder:text-blush/40")} />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="mt-8 flex justify-between">
            <button onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className={dark ? "btn-ghost btn-sm" : "btn-ghost-dark btn-sm"}>Back</button>
            {step < 5 ? <button onClick={() => setStep((s) => s + 1)} className="btn-hot btn-sm">Next</button> : <button onClick={book} className="btn-hot btn-sm">Book This Design</button>}
          </div>
        </div>
      </div>

      {/* Preview + summary */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className={clsx("relative overflow-hidden rounded-[2rem] p-4", dark ? "bg-gradient-to-b from-[#2a1622] to-luxe ring-1 ring-rosegold/30" : "bg-gradient-to-b from-blush to-white ring-1 ring-blush")}>
          <div className="absolute left-1/2 top-10 h-48 w-48 -translate-x-1/2 rounded-full bg-hot/30 blur-3xl" />
          <NailPreview shape={d.shape} length={d.length} color={hex} color2={col.hex2} finish={d.finish} extras={d.extras} sparkle={col.sparkle} className="relative mx-auto w-full max-w-md" />
          <p className={clsx("text-center text-[11px] uppercase tracking-[0.3em]", M)}>Live preview</p>
        </div>
        <div className={clsx("mt-4 rounded-3xl p-6", dark ? "card-dark" : "card")}>
          <p className="eyebrow mb-3">Your Appointment Summary</p>
          <dl className={clsx("grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm", M)}>
            {[["Service", svc?.name], ["Shape", d.shape], ["Length", d.length], ["Color", d.color === "Custom Color" ? `Custom ${d.customColor}` : d.color], ["Finish", d.finish], ["Add-ons", d.extras.join(", ") || "None"]].map(([k, v]) => (
              <div key={k} className="contents"><dt>{k}</dt><dd className={clsx("text-right font-medium", T)}>{v}</dd></div>
            ))}
          </dl>
          <div className={clsx("my-4 h-px", dark ? "bg-white/10" : "bg-blush")} />
          <ul className={clsx("space-y-1 text-xs", M)}>
            {calc.lines.map((l, i) => <li key={i} className="flex justify-between"><span>{l.label}</span><span className={l.amount == null ? "text-champagne" : ""}>{l.amount == null ? "Quote Required" : money(l.amount)}</span></li>)}
          </ul>
          <div className="mt-4 flex items-end justify-between">
            <div><p className={clsx("text-xs", M)}>Estimated price</p><p className="text-3xl font-semibold text-neon">{money(calc.total)}{calc.quote && <span className="text-base text-champagne"> + quote</span>}</p></div>
            <div className="text-right"><p className={clsx("text-xs", M)}>Estimated time</p><p className={clsx("font-serif text-xl", T)}>{durationLabel(calc.dur)}</p></div>
          </div>
          <p className={clsx("mt-4 text-[11px] italic", M)}>Your design preview is for inspiration. Final pricing and design availability will be confirmed by Cindi.</p>
          <div className="mt-5 grid grid-cols-2 gap-2">
            <button onClick={book} className="btn-hot btn-sm col-span-2 py-3"><SparkIcon className="h-4 w-4" /> Book This Design</button>
            <button onClick={() => { saveDesign({ ...spec(), label: `${d.length} ${d.shape} · ${d.color}` }); flash("Design saved to My Appointments ♡"); }} className={clsx(dark ? "btn-ghost" : "btn-ghost-dark", "btn-sm")}><Heart className="h-4 w-4" /> Save My Design</button>
            <button onClick={async () => flash((await copyText(summaryText())) ? "Summary copied!" : "Couldn't copy — try again")} className={clsx(dark ? "btn-ghost" : "btn-ghost-dark", "btn-sm")}><Copy className="h-4 w-4" /> Copy Summary</button>
            <button onClick={async () => {
              const text = summaryText();
              if (navigator.share) { try { await navigator.share({ title: "My Dream Set", text }); return; } catch {} }
              await copyText(text); flash("Summary copied — paste it in your DM to Cindi"); window.open(business.instagram.dm, "_blank");
            }} className={clsx(dark ? "btn-ghost" : "btn-ghost-dark", "btn-sm")}><Send className="h-4 w-4" /> Share With Cindi</button>
            <button onClick={() => { setD(START); setStep(0); }} className={clsx(dark ? "btn-ghost" : "btn-ghost-dark", "btn-sm")}><RotateCcw className="h-4 w-4" /> Start Over</button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {toast && <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="fixed bottom-24 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-midnight px-5 py-3 text-sm text-blush shadow-glow ring-1 ring-neon/40" role="status">{toast}</motion.div>}
      </AnimatePresence>
    </div>
  );
}
