"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { promotionTemplates, type Promotion, type Review } from "@/data/content";
import { useStore } from "@/lib/store";
import { makeId } from "@/lib/seed";
import { Field, Panel, useSaved } from "../kit";
import { Stars } from "@/components/ui";

export function PromotionsPanel() {
  const { state, upsert, remove, updateSettings } = useStore();
  const { flash, node } = useSaved();
  const [ann, setAnn] = useState(state.settings.announcement);
  return (
    <div className="space-y-5">
      <Panel title="Homepage announcement" action={node}>
        <div className="flex gap-2"><input className="input" value={ann} onChange={(e) => setAnn(e.target.value)} /><button onClick={async () => { await updateSettings({ announcement: ann }); flash(); }} className="btn-hot btn-sm">Save</button></div>
      </Panel>
      <Panel title="Promotions & codes" action={<button onClick={() => upsert("promotions", { id: makeId(), template: promotionTemplates[0], title: "New promotion", description: "", code: "", active: false } as Promotion)} className="btn-hot btn-sm"><Plus className="h-4 w-4" /> New promotion</button>}>
        <p className="mb-4 text-sm text-luxe/60">Expired Instagram promotions were intentionally not imported. When nothing is active the site shows &quot;New specials are coming soon!&quot;</p>
        <div className="space-y-4">
          {state.promotions.length === 0 && <p className="text-sm text-luxe/50">No promotions yet.</p>}
          {state.promotions.map((p) => (
            <div key={p.id} className="grid gap-3 rounded-2xl p-4 ring-1 ring-blush sm:grid-cols-4">
              <Field label="Template"><select className="input" value={p.template} onChange={(e) => upsert("promotions", { ...p, template: e.target.value })}>{promotionTemplates.map((t) => <option key={t}>{t}</option>)}</select></Field>
              <Field label="Title" className="sm:col-span-2"><input className="input" value={p.title} onChange={(e) => upsert("promotions", { ...p, title: e.target.value })} /></Field>
              <Field label="Promo code"><input className="input uppercase" value={p.code ?? ""} onChange={(e) => upsert("promotions", { ...p, code: e.target.value.toUpperCase() })} /></Field>
              <Field label="Description" className="sm:col-span-4"><input className="input" value={p.description} onChange={(e) => upsert("promotions", { ...p, description: e.target.value })} /></Field>
              <Field label="% off"><input type="number" min={0} max={100} className="input" value={p.percentOff ?? ""} onChange={(e) => upsert("promotions", { ...p, percentOff: e.target.value ? Number(e.target.value) : null, dollarOff: e.target.value ? null : p.dollarOff })} /></Field>
              <Field label="$ off"><input type="number" min={0} className="input" value={p.dollarOff ?? ""} onChange={(e) => upsert("promotions", { ...p, dollarOff: e.target.value ? Number(e.target.value) : null, percentOff: e.target.value ? null : p.percentOff })} /></Field>
              <Field label="Starts"><input type="datetime-local" className="input" value={p.startsAt?.slice(0, 16) ?? ""} onChange={(e) => upsert("promotions", { ...p, startsAt: e.target.value || null })} /></Field>
              <Field label="Expires"><input type="datetime-local" className="input" value={p.expiresAt?.slice(0, 16) ?? ""} onChange={(e) => upsert("promotions", { ...p, expiresAt: e.target.value || null })} /></Field>
              <div className="flex flex-wrap items-center gap-4 text-sm sm:col-span-4">
                <label className="flex items-center gap-2"><input type="checkbox" className="accent-[#FF2585]" checked={!!p.firstTimeOnly} onChange={(e) => upsert("promotions", { ...p, firstTimeOnly: e.target.checked })} /> First-time clients only</label>
                <label className="flex items-center gap-2"><input type="checkbox" className="accent-[#FF2585]" checked={!!p.showCountdown} onChange={(e) => upsert("promotions", { ...p, showCountdown: e.target.checked })} /> Show countdown</label>
                <label className="flex items-center gap-2"><input type="checkbox" className="accent-[#FF2585]" checked={p.active} onChange={(e) => upsert("promotions", { ...p, active: e.target.checked })} /> Active</label>
                <button onClick={() => remove("promotions", p.id)} className="ml-auto flex items-center gap-1 text-red-600"><Trash2 className="h-4 w-4" /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

export function ReviewsPanel() {
  const { state, upsert, remove, updateSettings } = useStore();
  const [f, setF] = useState({ name: "", rating: 5, service: "", text: "" });
  const [url, setUrl] = useState(state.settings.googleReviewUrl);
  const { flash, node } = useSaved();
  return (
    <div className="space-y-5">
      <Panel title="Add a verified review" action={node}>
        <p className="mb-4 text-sm text-luxe/60">Only add real reviews from real clients (first name only). Sample testimonials are shown in demo mode only.</p>
        <div className="grid gap-3 sm:grid-cols-4">
          <Field label="First name"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          <Field label="Stars"><select className="input" value={f.rating} onChange={(e) => setF({ ...f, rating: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></Field>
          <Field label="Service" className="sm:col-span-2"><input className="input" value={f.service} onChange={(e) => setF({ ...f, service: e.target.value })} /></Field>
          <Field label="Review" className="sm:col-span-4"><textarea rows={2} className="input" value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></Field>
        </div>
        <button disabled={!f.name || !f.text} onClick={async () => { await upsert("reviews", { id: makeId(), ...f, approved: true } as Review); setF({ name: "", rating: 5, service: "", text: "" }); flash("Review published ✓"); }} className="btn-hot btn-sm mt-3">Publish review</button>
      </Panel>
      <Panel title="Google review link">
        <div className="flex gap-2"><input className="input" placeholder="https://g.page/r/..." value={url} onChange={(e) => setUrl(e.target.value)} /><button onClick={async () => { await updateSettings({ googleReviewUrl: url }); flash(); }} className="btn-hot btn-sm">Save</button></div>
      </Panel>
      <Panel title="Reviews">
        <ul className="divide-y divide-blush">
          {state.reviews.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
              <Stars n={r.rating} />
              <span className="flex-1"><strong>{r.name}</strong> · {r.service} {r.demo && <span className="demo-badge">sample</span>}<br /><span className="text-luxe/60">{r.text}</span></span>
              <label className="flex items-center gap-1 text-xs"><input type="checkbox" className="accent-[#FF2585]" checked={r.approved} onChange={(e) => upsert("reviews", { ...r, approved: e.target.checked })} /> Shown</label>
              <button onClick={() => remove("reviews", r.id)} aria-label="Delete review" className="text-luxe/40 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
