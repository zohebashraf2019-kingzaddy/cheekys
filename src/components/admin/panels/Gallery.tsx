"use client";

import Image from "next/image";
import clsx from "clsx";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { galleryFilters, type GalleryImage } from "@/data/content";
import { useStore } from "@/lib/store";
import { makeId } from "@/lib/seed";
import { ImageInput, Panel } from "../kit";

export function GalleryPanel() {
  const { state, upsert, remove, hydrate } = useStore();
  const move = (i: number, d: number) => {
    const g = [...state.gallery];
    const j = i + d;
    if (j < 0 || j >= g.length) return;
    [g[i], g[j]] = [g[j], g[i]];
    hydrate({ gallery: g });
  };
  return (
    <Panel title="Portfolio gallery" action={<ImageInput label="Upload photo" onChange={(src) => upsert("gallery", { id: makeId(), src, alt: "New nail set by Cindi", tags: ["gel"], clientWork: true, published: false } as GalleryImage)} />}>
      <p className="mb-5 text-sm text-luxe/60">Only upload your own work with the client&apos;s permission. New uploads start unpublished.</p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {state.gallery.map((g, i) => (
          <div key={g.id} className="rounded-2xl p-3 ring-1 ring-blush">
            <div className="relative aspect-square overflow-hidden rounded-xl"><Image src={g.src} alt={g.alt} fill sizes="300px" className="object-cover" unoptimized={g.src.startsWith("data:")} /></div>
            <input className="input mt-3 py-2 text-xs" value={g.alt} onChange={(e) => upsert("gallery", { ...g, alt: e.target.value })} aria-label="Description" />
            <div className="mt-2 flex flex-wrap gap-1">
              {galleryFilters.filter((f) => f.id !== "all").map((f) => {
                const on = g.tags.includes(f.id);
                return <button key={f.id} onClick={() => upsert("gallery", { ...g, tags: on ? g.tags.filter((t) => t !== f.id) : [...g.tags, f.id] })} className={clsx("rounded-full px-2 py-0.5 text-[10px]", on ? "bg-hot text-white" : "bg-blush/50 text-luxe/60")}>{f.label}</button>;
              })}
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs">
              <label className="flex items-center gap-1"><input type="checkbox" className="accent-[#FF2585]" checked={g.published} onChange={(e) => upsert("gallery", { ...g, published: e.target.checked })} /> Published</label>
              <button onClick={() => move(i, -1)} aria-label="Move up" className="ml-auto"><ArrowUp className="h-4 w-4" /></button>
              <button onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
              <button onClick={() => { if (confirm("Remove this photo?")) remove("gallery", g.id); }} aria-label="Delete" className="text-red-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}
