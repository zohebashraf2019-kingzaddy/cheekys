"use client";

import { useState } from "react";
import clsx from "clsx";
import { ImagePlus } from "lucide-react";
import { readImage } from "@/lib/image";
import { useStore } from "@/lib/store";
import type { Appointment, StoreState } from "@/lib/types";

export function Panel({ title, action, children, className }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={clsx("rounded-2xl bg-white p-5 shadow-sm ring-1 ring-blush sm:p-6", className)}>
      {(title || action) && <div className="mb-4 flex flex-wrap items-center justify-between gap-3">{title && <h2 className="font-serif text-2xl">{title}</h2>}{action}</div>}
      {children}
    </section>
  );
}

export function Stat({ label, value, sub, tone }: { label: string; value: string | number; sub?: string; tone?: "hot" }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-blush">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-luxe/50">{label}</p>
      <p className={clsx("mt-1 font-serif text-3xl", tone === "hot" ? "text-hot" : "text-luxe")}>{value}</p>
      {sub && <p className="text-xs text-luxe/45">{sub}</p>}
    </div>
  );
}

export function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return <label className={clsx("block", className)}><span className="label">{label}</span>{children}</label>;
}

/** Single-series bar chart (one hue, rounded data-ends, hover tooltip, recessive axis). */
export function Bars({ data, format = (n: number) => String(n), height = 180 }: { data: { label: string; value: number }[]; format?: (n: number) => string; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div>
      <div className="relative flex items-end gap-2" style={{ height }} role="img" aria-label={data.map((d) => `${d.label}: ${format(d.value)}`).join(", ")}>
        {[0.5, 1].map((g) => <div key={g} className="pointer-events-none absolute inset-x-0 border-t border-dashed border-luxe/10" style={{ bottom: `${g * 100}%` }} />)}
        {data.map((d, i) => (
          <div key={d.label} className="relative flex h-full flex-1 items-end" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(i)} onBlur={() => setHover(null)} tabIndex={0}>
            <div className={clsx("w-full rounded-t-[4px] transition-opacity", hover != null && hover !== i ? "opacity-50" : "")} style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value ? 3 : 0, background: "#FF2585" }} />
            {hover === i && <div className="absolute -top-9 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-midnight px-2.5 py-1 text-xs text-white">{d.label}: <strong>{format(d.value)}</strong></div>}
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">{data.map((d) => <p key={d.label} className="flex-1 truncate text-center text-[10px] text-luxe/50">{d.label}</p>)}</div>
    </div>
  );
}

/** Horizontal ranked bars with direct value labels. */
export function HBars({ data, format = (n: number) => String(n) }: { data: { label: string; value: number }[]; format?: (n: number) => string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <ul className="space-y-2.5">
      {data.map((d) => (
        <li key={d.label} className="text-sm" title={`${d.label}: ${format(d.value)}`}>
          <div className="flex justify-between text-xs"><span className="text-luxe/75">{d.label}</span><span className="font-semibold text-luxe">{format(d.value)}</span></div>
          <div className="mt-1 h-2 rounded-full bg-blush/50"><div className="h-2 rounded-full bg-hot" style={{ width: `${(d.value / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}

export const STATUS_STYLE: Record<Appointment["status"], string> = {
  requested: "bg-champagne/30 text-[#7a5530]",
  confirmed: "bg-green-100 text-green-800",
  completed: "bg-blush text-hot",
  cancelled: "bg-luxe/10 text-luxe/60",
  "no-show": "bg-red-100 text-red-700",
};

export function StatusPill({ s }: { s: Appointment["status"] }) {
  return <span className={clsx("rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize", STATUS_STYLE[s])}>{s === "requested" ? "Request" : s}</span>;
}

export function customerName(st: StoreState, id: string) {
  if (id === "__block__") return "Personal time (blocked)";
  const c = st.customers.find((x) => x.id === id);
  return c ? `${c.firstName} ${c.lastName}` : "Unknown client";
}

/** Image picker: demo → compressed data URL; production → uploads to Supabase Storage via /api/admin/upload. */
export function ImageInput({ onChange, label = "Upload image", max = 1600 }: { onChange: (url: string) => void; label?: string; max?: number }) {
  const { demo } = useStore();
  const [err, setErr] = useState("");
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-blush px-4 py-2 text-xs font-semibold text-luxe hover:border-hot hover:text-hot">
      <ImagePlus className="h-4 w-4" /> {label}
      <input type="file" accept="image/*" className="sr-only" onChange={async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        setErr("");
        try {
          if (demo) { onChange(await readImage(f, max)); return; }
          const fd = new FormData();
          fd.append("file", f);
          const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
          const d = await r.json();
          if (!r.ok) throw new Error(d.error || "Upload failed");
          onChange(d.url);
        } catch (x) { setErr((x as Error).message); }
      }} />
      {err && <span className="text-red-600">{err}</span>}
    </label>
  );
}

export function useSaved() {
  const [msg, setMsg] = useState("");
  const flash = (m = "Saved ✓") => { setMsg(m); setTimeout(() => setMsg(""), 2000); };
  const node = msg ? <span className="text-xs font-semibold text-green-700" role="status">{msg}</span> : null;
  return { flash, node };
}
