"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Clock, Plus, ShoppingBag, Tag } from "lucide-react";
import clsx from "clsx";
import { categories, durationLabel, packageRegularPrice, priceLabel, type CategoryId } from "@/data/catalog";
import { setHandoff, useStore } from "@/lib/store";
import { DemoBadge, Reveal } from "@/components/ui";
import { money } from "@/lib/time";

export function ServicesMenu({ limit, initial = "all" }: { limit?: number; initial?: CategoryId | "all" }) {
  const { state, demo } = useStore();
  const router = useRouter();
  const [cat, setCat] = useState<CategoryId | "all">(initial);
  const [open, setOpen] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const live = state.services.filter((s) => s.enabled);
  const list = useMemo(() => {
    const l = cat === "all" ? live : live.filter((s) => s.category === cat);
    return limit ? l.slice(0, limit) : l;
  }, [cat, live, limit]);
  const addOns = state.addOns.filter((a) => a.enabled && (a.approved || demo));
  const promos = state.promotions.filter((p) => p.active && (!p.expiresAt || new Date(p.expiresAt) > new Date()));

  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const go = (ids: string[]) => {
    setHandoff({ serviceIds: ids });
    router.push("/book");
  };
  const total = picked.reduce((n, id) => {
    const s = live.find((x) => x.id === id);
    if (!s) return n;
    const p = s.category === "packages" ? (s.packagePrice ?? packageRegularPrice(live, s)?.total ?? 0) : s.price ?? 0;
    return n + p;
  }, 0);

  return (
    <div>
      <div className="no-scrollbar -mx-5 mb-10 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0" role="tablist">
        {categories.map((c) => (
          <button key={c.id} role="tab" aria-selected={cat === c.id} onClick={() => setCat(c.id)} className={clsx("chip shrink-0", cat === c.id ? "chip-on" : "chip-off")}>{c.label}</button>
        ))}
      </div>

      {cat === "specials" ? (
        <SpecialsList promos={promos} />
      ) : (
        <>
          {cat === "addons" ? (
            <div className="mx-auto max-w-3xl card divide-y divide-blush p-2">
              {addOns.map((a) => (
                <div key={a.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <div>
                    <p className="font-serif text-xl text-luxe">{a.name}</p>
                    <p className="text-xs text-luxe/50">{a.source === "price-list" ? "From Cindi's price list" : "Proposed option"}{!a.approved && <span className="ml-2"><DemoBadge>Pending approval</DemoBadge></span>}</p>
                  </div>
                  <p className="text-right font-semibold text-hot">{a.approved && a.price != null ? `${money(a.price)}${a.unit === "per nail" ? " / nail" : ""}` : "Quote Required"}</p>
                </div>
              ))}
              <p className="px-5 py-4 text-xs text-luxe/50">Add-ons are chosen during booking or in Design Your Dream Set.</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((s, i) => {
                const sel = picked.includes(s.id);
                const reg = s.category === "packages" ? packageRegularPrice(live, s) : null;
                return (
                  <Reveal key={s.id} delay={(i % 3) * 0.07}>
                    <article className={clsx("card group flex h-full flex-col overflow-hidden transition duration-500 hover:-translate-y-1", sel && "ring-2 ring-hot")}>
                      <div className="relative aspect-[3/2] overflow-hidden rounded-b-[2.5rem] bg-midnight">
                        <Image src={s.image} alt="" fill sizes="(max-width:768px) 100vw, 33vw" className={clsx("transition duration-700 group-hover:scale-105", s.image.includes("/banners/") ? "object-contain" : "object-cover")} />
                        {!s.image.includes("/banners/") && <><div className="absolute inset-0 bg-gradient-to-t from-midnight/70 to-transparent" />
                        <span className="absolute bottom-3 left-4 text-[10px] uppercase tracking-[0.3em] text-blush">{categories.find((c) => c.id === s.category)?.label}</span></>}
                        {s.category === "packages" && s.packagePrice != null && <span className="absolute right-3 top-3 rounded-full bg-hot px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">Price-list combo</span>}
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-serif text-2xl leading-tight text-luxe">{s.name}</h3>
                          <p className="shrink-0 text-right text-lg font-semibold text-hot">{priceLabel(live, s)}</p>
                        </div>
                        {reg && s.packagePrice != null && reg.total !== s.packagePrice && <p className="text-right text-xs text-luxe/40 line-through">{money(reg.total)} separately</p>}
                        {reg && s.packagePrice == null && <p className="text-right text-[11px] text-luxe/45">Regular combined price</p>}
                        <p className="mt-2 text-sm leading-relaxed text-luxe/65">{s.description}</p>
                        <p className="mt-3 flex items-center gap-1.5 text-xs text-luxe/55">
                          <Clock className="h-3.5 w-3.5" /> Approx. {durationLabel(s.durationMin)} {s.demoDuration && demo && <DemoBadge>Demo duration</DemoBadge>}
                        </p>
                        <button onClick={() => setOpen(open === s.id ? null : s.id)} className="mt-3 flex items-center gap-1 self-start text-xs font-semibold text-rosegold hover:text-hot" aria-expanded={open === s.id}>
                          Service details <ChevronDown className={clsx("h-3.5 w-3.5 transition", open === s.id && "rotate-180")} />
                        </button>
                        <AnimatePresence initial={false}>
                          {open === s.id && (
                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                              <p className="pt-2 text-sm leading-relaxed text-luxe/70">{s.details}</p>
                              {demo && s.needsConfirmation && <p className="mt-2 text-xs text-[#8a6237]">⚑ {s.needsConfirmation}</p>}
                            </motion.div>
                          )}
                        </AnimatePresence>
                        <div className="mt-auto flex gap-2 pt-5">
                          <button onClick={() => toggle(s.id)} className={clsx("btn btn-sm flex-1", sel ? "bg-luxe text-white" : "border border-blush text-luxe hover:border-hot hover:text-hot")}>
                            {sel ? <><Check className="h-4 w-4" /> Added</> : <><Plus className="h-4 w-4" /> Add Service</>}
                          </button>
                          <button onClick={() => go([s.id])} className="btn-hot btn-sm flex-1">Book Now</button>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          )}
        </>
      )}

      {limit && (
        <div className="mt-12 text-center">
          <Link href="/services" className="btn-ghost-dark">See the full menu & pricing</Link>
        </div>
      )}

      <AnimatePresence>
        {picked.length > 0 && (
          <motion.div initial={{ y: 120 }} animate={{ y: 0 }} exit={{ y: 120 }} className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-full bg-midnight p-2 pl-6 shadow-glow ring-1 ring-rosegold/50">
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-sm text-blush">
                <ShoppingBag className="h-4 w-4 text-neon" /> {picked.length} selected · <span className="font-semibold text-white">{money(total)}{picked.some((id) => live.find((s) => s.id === id)?.price == null && live.find((s) => s.id === id)?.category !== "packages") ? " + quote" : ""}</span>
              </p>
              <button onClick={() => go(picked)} className="btn-hot btn-sm">Continue to Booking</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SpecialsList({ promos }: { promos: ReturnType<typeof useStore>["state"]["promotions"] }) {
  if (!promos.length)
    return (
      <div className="card mx-auto max-w-2xl p-10 text-center">
        <Tag className="mx-auto h-8 w-8 text-hot" />
        <p className="mt-4 font-serif text-2xl text-luxe">New specials are coming soon!</p>
        <p className="mt-2 text-sm text-luxe/65">Follow me on Instagram for the latest openings and offers.</p>
      </div>
    );
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {promos.map((p) => (
        <div key={p.id} className="card p-7">
          <div className="flex items-center gap-2"><span className="eyebrow">{p.template}</span>{p.id.startsWith("demo") && <DemoBadge>Sample offer</DemoBadge>}</div>
          <h3 className="mt-2 font-serif text-3xl text-luxe">{p.title}</h3>
          <p className="mt-2 text-sm text-luxe/65">{p.description}</p>
          <p className="mt-4 text-2xl font-semibold text-hot">{p.percentOff ? `${p.percentOff}% off` : p.dollarOff ? `${money(p.dollarOff)} off` : ""}</p>
          {p.code && <p className="mt-2 text-xs text-luxe/60">Use code <span className="rounded bg-blush px-2 py-0.5 font-mono font-bold text-luxe">{p.code}</span> at checkout</p>}
        </div>
      ))}
    </div>
  );
}
