"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import clsx from "clsx";
import { Lock, Plus, RotateCcw, Trash2 } from "lucide-react";
import { banners as defaultBanners, type CareGuide, type Policy } from "@/data/content";
import { useStore } from "@/lib/store";
import { makeId } from "@/lib/seed";
import { Field, ImageInput, Panel, useSaved } from "../kit";

export function ContentPanel() {
  const [tab, setTab] = useState<"images" | "policies" | "care">("images");
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {([["images", "Banner Images"], ["policies", "Policies"], ["care", "Care Instructions"]] as const).map(([id, l]) => <button key={id} onClick={() => setTab(id)} className={clsx("chip", tab === id ? "chip-on" : "chip-off")}>{l}</button>)}
      </div>
      {tab === "images" && <Banners />}
      {tab === "policies" && <Policies />}
      {tab === "care" && <Care />}
    </div>
  );
}

function Banners() {
  const { state, upsert } = useStore();
  const { flash, node } = useSaved();
  return (
    <Panel title="Banner images" action={node}>
      <p className="mb-5 text-sm text-luxe/60">Use 3:2 landscape images (e.g. 1536 × 1024). Banners are always shown whole — never cropped or stretched — and served as optimized AVIF/WebP.</p>
      <div className="grid gap-6 md:grid-cols-2">
        {state.banners.map((b) => {
          const def = defaultBanners.find((d) => d.id === b.id);
          return (
            <div key={b.id} className="rounded-2xl p-4 ring-1 ring-blush">
              <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-midnight">
                <Image src={b.src} alt={b.alt} fill sizes="400px" className="object-contain" unoptimized={b.src.startsWith("data:")} />
              </div>
              <p className="mt-3 font-serif text-xl">{b.title}</p>
              <Field label="Alt text (for accessibility & SEO)" className="mt-2"><input className="input" value={b.alt} onChange={(e) => upsert("banners", { ...b, alt: e.target.value })} /></Field>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <ImageInput label="Replace image" max={1920} onChange={async (src) => { await upsert("banners", { ...b, src }); flash(); }} />
                {def && def.src !== b.src && <button onClick={() => upsert("banners", { ...b, src: def.src })} className="flex items-center gap-1 text-xs text-luxe/60"><RotateCcw className="h-3.5 w-3.5" /> Restore original</button>}
              </div>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}

function Policies() {
  const { state, upsert, remove, updateSettings } = useStore();
  const { flash, node } = useSaved();
  const s = state.settings;
  return (
    <div className="space-y-5">
      <Panel title="Deposit">
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Deposit type"><select className="input" value={s.deposit.type} onChange={(e) => updateSettings({ deposit: { ...s.deposit, type: e.target.value as typeof s.deposit.type } })}><option value="none">No deposit</option><option value="fixed">Fixed amount</option><option value="percent">Percent of total</option></select></Field>
          <Field label={s.deposit.type === "percent" ? "Percent" : "Amount ($)"}><input type="number" min={0} className="input" value={s.deposit.value} onChange={(e) => updateSettings({ deposit: { ...s.deposit, value: Number(e.target.value) } })} /></Field>
        </div>
        <p className="mt-3 text-xs text-luxe/55">Draft: $25 nonrefundable deposit from Cindi&apos;s booking policy graphic. Update the Deposit Policy text below if this changes.</p>
      </Panel>
      <Panel title="Policies" action={<div className="flex items-center gap-3">{node}<button onClick={() => upsert("policies", { id: makeId(), title: "New policy", body: "", approved: false } as Policy)} className="btn-hot btn-sm"><Plus className="h-4 w-4" /> Add policy</button></div>}>
        <p className="mb-4 text-sm text-luxe/60">Policies stay labeled <strong>draft</strong> on the site until you mark them approved.</p>
        <div className="space-y-4">
          {state.policies.map((p) => (
            <div key={p.id} className="rounded-2xl p-4 ring-1 ring-blush">
              <div className="flex flex-wrap items-center gap-3">
                <input className="input flex-1 py-2 font-semibold" value={p.title} onChange={(e) => upsert("policies", { ...p, title: e.target.value })} aria-label="Policy title" />
                <label className="flex items-center gap-2 text-xs"><input type="checkbox" className="accent-[#FF2585]" checked={p.approved} onChange={(e) => { upsert("policies", { ...p, approved: e.target.checked }); flash(e.target.checked ? "Approved ✓" : "Back to draft"); }} /> Owner approved</label>
                <button onClick={() => { if (confirm(`Delete ${p.title}?`)) remove("policies", p.id); }} aria-label="Delete policy" className="text-luxe/40 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
              </div>
              <textarea rows={3} className="input mt-2" value={p.body} onChange={(e) => upsert("policies", { ...p, body: e.target.value })} aria-label={`${p.title} text`} />
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function Care() {
  const { state, upsert } = useStore();
  const [sel, setSel] = useState(state.careGuides[0]?.id);
  const g = state.careGuides.find((x) => x.id === sel);
  const { flash, node } = useSaved();
  const set = (patch: Partial<CareGuide>) => g && upsert("careGuides", { ...g, ...patch });
  return (
    <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
      <Panel>
        <ul className="space-y-1">
          {state.careGuides.map((c) => (
            <li key={c.id}>
              <button onClick={() => setSel(c.id)} className={clsx("flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm", sel === c.id ? "bg-hot text-white" : "hover:bg-blush/40")}>
                <span>{c.title}</span>{c.restricted ? <Lock className="h-3.5 w-3.5" /> : <span className="text-[10px]">{c.published ? "Live" : "Draft"}</span>}
              </button>
            </li>
          ))}
        </ul>
      </Panel>
      {g && (
        <Panel title={g.title} action={<div className="flex items-center gap-3">{node}<Link href={`/care/${g.slug}?preview=1`} target="_blank" className="btn-ghost-dark btn-sm">Preview</Link></div>}>
          {g.restricted && (
            <div className="mb-5 rounded-2xl bg-champagne/20 p-4 text-sm text-[#6b4a2a] ring-1 ring-champagne">
              <p className="flex items-center gap-2 font-semibold"><Lock className="h-4 w-4" /> Unpublished — restricted treatment</p>
              <p className="mt-1">This page can only go live after the service and these instructions have been reviewed and approved by an appropriately qualified provider.</p>
              <label className="mt-3 flex items-start gap-2"><input type="checkbox" className="mt-1 accent-[#FF2585]" checked={!!g.providerReviewed} onChange={(e) => set({ providerReviewed: e.target.checked, published: e.target.checked ? g.published : false })} /> I confirm a qualified provider has reviewed and approved this service and its instructions.</label>
            </div>
          )}
          <Field label="Introduction"><textarea rows={3} className="input" value={g.intro} onChange={(e) => set({ intro: e.target.value })} /></Field>
          <div className="mt-4 space-y-4">
            {g.sections.map((s, i) => (
              <div key={i} className="rounded-2xl p-4 ring-1 ring-blush">
                <div className="flex gap-2">
                  <input className="input py-2 font-semibold" value={s.heading} onChange={(e) => set({ sections: g.sections.map((x, j) => (j === i ? { ...x, heading: e.target.value } : x)) })} aria-label="Section heading" />
                  <button onClick={() => set({ sections: g.sections.filter((_, j) => j !== i) })} aria-label="Remove section" className="text-luxe/40 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
                <textarea rows={4} className="input mt-2" value={s.items.join("\n")} onChange={(e) => set({ sections: g.sections.map((x, j) => (j === i ? { ...x, items: e.target.value.split("\n") } : x)) })} aria-label="Instructions, one per line" />
                <p className="mt-1 text-[11px] text-luxe/45">One instruction per line.</p>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button onClick={() => set({ sections: [...g.sections, { heading: "New section", items: [] }] })} className="btn-ghost-dark btn-sm"><Plus className="h-4 w-4" /> Add section</button>
            <label className={clsx("ml-auto flex items-center gap-2 text-sm", g.restricted && !g.providerReviewed && "opacity-40")}>
              <input type="checkbox" className="accent-[#FF2585]" disabled={g.restricted && !g.providerReviewed} checked={g.published} onChange={(e) => { set({ published: e.target.checked }); flash(e.target.checked ? "Published ✓" : "Unpublished"); }} /> Published
            </label>
          </div>
        </Panel>
      )}
    </div>
  );
}
