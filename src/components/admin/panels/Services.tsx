"use client";

import Image from "next/image";
import { useState } from "react";
import clsx from "clsx";
import { Lock, Plus, Trash2 } from "lucide-react";
import { categories, packageRegularPrice, restrictedServices, type AddOn, type CategoryId, type Service } from "@/data/catalog";
import { useStore } from "@/lib/store";
import { makeId } from "@/lib/seed";
import { money } from "@/lib/time";
import { Field, ImageInput, Panel, useSaved } from "../kit";

export function ServicesPanel() {
  const { state, upsert } = useStore();
  const [tab, setTab] = useState<"services" | "addons" | "packages">("services");
  const [edit, setEdit] = useState<Service | null>(null);
  const [cat, setCat] = useState<CategoryId | "all">("all");
  const list = state.services.filter((s) => (tab === "packages" ? s.category === "packages" : s.category !== "packages") && (cat === "all" || s.category === cat));

  const blank = (category: CategoryId): Service => ({ id: makeId(), category, name: "New service", description: "", details: "", price: null, durationMin: 60, image: "/images/banners/service-menu.webp", enabled: false, source: "suggested", includes: category === "packages" ? [] : undefined });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {(["services", "addons", "packages"] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={clsx("chip", tab === t ? "chip-on" : "chip-off")}>{t === "addons" ? "Add-ons" : t[0].toUpperCase() + t.slice(1)}</button>)}
      </div>

      {tab !== "addons" && (
        <Panel title={tab === "packages" ? "Service packages" : "Services"} action={
          <div className="flex gap-2">
            {tab === "services" && <select className="input w-auto py-2" value={cat} onChange={(e) => setCat(e.target.value as typeof cat)} aria-label="Category filter">{categories.filter((c) => !["packages", "specials", "addons"].includes(c.id)).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select>}
            <button onClick={() => setEdit(blank(tab === "packages" ? "packages" : cat === "all" ? "manicures" : cat))} className="btn-hot btn-sm"><Plus className="h-4 w-4" /> Add {tab === "packages" ? "Package" : "Service"}</button>
          </div>}>
          <div className="divide-y divide-blush">
            {list.map((s) => {
              const reg = s.category === "packages" ? packageRegularPrice(state.services, s) : null;
              return (
                <div key={s.id} className="flex flex-wrap items-center gap-4 py-3">
                  <Image src={s.image} alt="" width={56} height={56} unoptimized={s.image.startsWith("data:")} className="h-14 w-14 rounded-xl bg-midnight object-cover" />
                  <div className="min-w-[180px] flex-1">
                    <p className="font-medium">{s.name} {s.needsConfirmation && <span className="demo-badge">Confirm</span>}</p>
                    <p className="text-xs text-luxe/55">{categories.find((c) => c.id === s.category)?.label} · {s.durationMin} min{s.demoDuration ? " (demo)" : ""}</p>
                  </div>
                  <p className="w-28 text-right text-sm font-semibold">{s.category === "packages" ? (s.packagePrice != null ? money(s.packagePrice) : reg ? `${money(reg.total)} reg.` : "—") : s.price == null ? "Contact" : `${money(s.price)}${s.startingAt ? "+" : ""}`}</p>
                  <label className="flex items-center gap-2 text-xs"><input type="checkbox" className="accent-[#FF2585]" checked={s.enabled} onChange={(e) => upsert("services", { ...s, enabled: e.target.checked })} /> Live</label>
                  <button onClick={() => setEdit(s)} className="btn-ghost-dark btn-sm">Edit</button>
                </div>
              );
            })}
          </div>
        </Panel>
      )}

      {tab === "addons" && <AddOns />}

      <Panel title="Locked services">
        <p className="mb-3 text-sm text-luxe/60">These previously advertised treatments are disabled and hidden from the website until Cindi confirms availability, credentials and any legal/medical requirements. Nexora Digital will enable them on request.</p>
        {restrictedServices.map((r) => <p key={r.id} className="flex items-center gap-2 py-1.5 text-sm"><Lock className="h-4 w-4 text-rosegold" /><strong>{r.name}</strong> — <span className="text-luxe/60">{r.note}</span></p>)}
      </Panel>

      {edit && <Editor s={edit} onClose={() => setEdit(null)} />}
    </div>
  );
}

function Editor({ s, onClose }: { s: Service; onClose: () => void }) {
  const { state, upsert, remove } = useStore();
  const [f, setF] = useState<Service>(s);
  const { flash, node } = useSaved();
  const isPkg = f.category === "packages";
  const reg = isPkg ? packageRegularPrice(state.services, f) : null;
  const save = async () => { await upsert("services", { ...f, demoDuration: f.durationMin !== s.durationMin ? false : f.demoDuration, needsConfirmation: f.price !== s.price || f.packagePrice !== s.packagePrice ? undefined : f.needsConfirmation }); flash(); };
  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-midnight/40" role="dialog" aria-modal="true">
      <div className="h-full w-full max-w-xl overflow-y-auto bg-white p-6">
        <div className="flex items-center justify-between"><h3 className="font-serif text-3xl">Edit {isPkg ? "package" : "service"}</h3><button onClick={onClose} className="text-sm text-luxe/60">Close</button></div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Name" className="sm:col-span-2"><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
          {!isPkg && <Field label="Category"><select className="input" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as CategoryId })}>{categories.filter((c) => !["all", "packages", "specials", "addons"].includes(c.id)).map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}</select></Field>}
          {!isPkg && <Field label="Price (blank = Contact for Pricing)"><input type="number" min={0} className="input" value={f.price ?? ""} onChange={(e) => setF({ ...f, price: e.target.value === "" ? null : Number(e.target.value) })} /></Field>}
          {!isPkg && <label className="flex items-end gap-2 pb-3 text-sm"><input type="checkbox" className="accent-[#FF2585]" checked={!!f.startingAt} onChange={(e) => setF({ ...f, startingAt: e.target.checked })} /> &quot;Starting at&quot; price</label>}
          <Field label="Duration (minutes)"><input type="number" min={15} step={15} className="input" value={f.durationMin} onChange={(e) => setF({ ...f, durationMin: Number(e.target.value) })} /></Field>
          {isPkg && (
            <>
              <Field label="Included services" className="sm:col-span-2">
                <div className="flex flex-wrap gap-2">{state.services.filter((x) => x.category !== "packages").map((x) => {
                  const on = f.includes?.includes(x.id);
                  return <button type="button" key={x.id} onClick={() => setF({ ...f, includes: on ? f.includes!.filter((i) => i !== x.id) : [...(f.includes ?? []), x.id] })} className={clsx("chip", on ? "chip-on" : "chip-off")}>{x.name}</button>;
                })}</div>
              </Field>
              <p className="text-sm text-luxe/60 sm:col-span-2">Regular combined price: <strong>{reg ? `${money(reg.total)}${reg.startingAt ? "+" : ""}` : "needs priced services"}</strong> — no discount is applied unless you set a package price.</p>
              <Field label="Package price (optional)"><input type="number" min={0} className="input" value={f.packagePrice ?? ""} onChange={(e) => setF({ ...f, packagePrice: e.target.value === "" ? null : Number(e.target.value) })} /></Field>
            </>
          )}
          <Field label="Short description" className="sm:col-span-2"><textarea rows={2} className="input" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
          <Field label="Expanded details" className="sm:col-span-2"><textarea rows={3} className="input" value={f.details} onChange={(e) => setF({ ...f, details: e.target.value })} /></Field>
          <div className="flex items-center gap-3 sm:col-span-2">
            <Image src={f.image} alt="" width={72} height={72} unoptimized={f.image.startsWith("data:")} className="h-[72px] w-[72px] rounded-xl bg-midnight object-cover" />
            <ImageInput onChange={(image) => setF({ ...f, image })} label="Change photo" />
          </div>
          <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" className="accent-[#FF2585]" checked={f.enabled} onChange={(e) => setF({ ...f, enabled: e.target.checked })} /> Published on website</label>
        </div>
        {f.needsConfirmation && <p className="mt-4 rounded-xl bg-champagne/20 p-3 text-xs text-[#7a5530]">⚑ {f.needsConfirmation}</p>}
        <div className="mt-6 flex items-center gap-3">
          <button onClick={save} className="btn-hot">Save</button>{node}
          <button onClick={async () => { if (confirm(`Delete ${f.name}?`)) { await remove("services", f.id); onClose(); } }} className="ml-auto flex items-center gap-1 text-sm text-red-600"><Trash2 className="h-4 w-4" /> Delete</button>
        </div>
      </div>
    </div>
  );
}

function AddOns() {
  const { state, upsert, remove } = useStore();
  const { flash, node } = useSaved();
  return (
    <Panel title="Add-ons" action={<div className="flex items-center gap-3">{node}<button onClick={() => upsert("addOns", { id: makeId(), name: "New add-on", price: null, durationMin: 10, enabled: false, approved: false, source: "suggested" } as AddOn)} className="btn-hot btn-sm"><Plus className="h-4 w-4" /> Add</button></div>}>
      <p className="mb-4 text-sm text-luxe/60">Only <strong>approved</strong> add-ons with a price are charged online. Unapproved or unpriced add-ons show as &quot;Quote Required&quot;.</p>
      <div className="space-y-2">
        {state.addOns.map((a) => (
          <div key={a.id} className="grid items-center gap-2 rounded-xl p-3 ring-1 ring-blush sm:grid-cols-[1.5fr_.7fr_.8fr_.6fr_auto_auto_auto]">
            <input className="input py-2" value={a.name} onChange={(e) => upsert("addOns", { ...a, name: e.target.value })} aria-label="Name" />
            <input type="number" min={0} className="input py-2" placeholder="Price" value={a.price ?? ""} onChange={(e) => upsert("addOns", { ...a, price: e.target.value === "" ? null : Number(e.target.value) })} aria-label="Price" />
            <select className="input py-2" value={a.unit ?? "each"} onChange={(e) => upsert("addOns", { ...a, unit: e.target.value as AddOn["unit"] })} aria-label="Unit"><option value="each">each</option><option value="per nail">per nail</option></select>
            <input type="number" min={0} step={5} className="input py-2" value={a.durationMin} onChange={(e) => upsert("addOns", { ...a, durationMin: Number(e.target.value) })} aria-label="Minutes" />
            <label className="flex items-center gap-1 text-xs"><input type="checkbox" className="accent-[#FF2585]" checked={a.approved} onChange={(e) => { upsert("addOns", { ...a, approved: e.target.checked }); flash(); }} /> Approved</label>
            <label className="flex items-center gap-1 text-xs"><input type="checkbox" className="accent-[#FF2585]" checked={a.enabled} onChange={(e) => upsert("addOns", { ...a, enabled: e.target.checked })} /> Live</label>
            <button onClick={() => remove("addOns", a.id)} aria-label={`Delete ${a.name}`} className="text-luxe/40 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </Panel>
  );
}
