"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Heart, Instagram, MessageCircle, X } from "lucide-react";
import clsx from "clsx";
import { galleryFilters } from "@/data/content";
import { setHandoff, useStore } from "@/lib/store";
import { business } from "@/config/business";
import { Reveal } from "@/components/ui";

export function Gallery({ preview }: { preview?: boolean }) {
  const { state, toggleSavedGallery } = useStore();
  const router = useRouter();
  const [filter, setFilter] = useState("all");
  const [idx, setIdx] = useState<number | null>(null);
  const all = state.gallery.filter((g) => g.published);
  const usedTags = new Set(all.flatMap((g) => g.tags));
  const filters = galleryFilters.filter((f) => f.id === "all" || usedTags.has(f.id));
  const items = (filter === "all" ? all : all.filter((g) => g.tags.includes(filter))).slice(0, preview ? 4 : undefined);

  const step = useCallback((d: number) => setIdx((i) => (i == null ? i : (i + d + items.length) % items.length)), [items.length]);
  useEffect(() => {
    if (idx == null) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIdx(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", on);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", on); document.body.style.overflow = ""; };
  }, [idx, step]);

  const current = idx != null ? items[idx] : null;
  const bookLook = (id: string, request?: boolean) => {
    const img = all.find((g) => g.id === id);
    setHandoff({ galleryRef: id, galleryAlt: img?.alt, requests: request ? `I'd love a design similar to this look: ${img?.alt}` : `Book this look: ${img?.alt}` });
    router.push("/book");
  };

  return (
    <div>
      {!preview && (
        <div className="no-scrollbar -mx-5 mb-10 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:justify-center">
          {filters.map((f) => (
            <button key={f.id} onClick={() => setFilter(f.id)} className={clsx("chip shrink-0", filter === f.id ? "chip-on" : "chip-off-dark")}>{f.label}</button>
          ))}
        </div>
      )}
      <div className="columns-2 gap-4 md:columns-3 lg:columns-4">
        {items.map((g, i) => (
          <Reveal key={g.id} delay={(i % 4) * 0.08} className="mb-4 break-inside-avoid">
            <button onClick={() => setIdx(i)} className="group relative block w-full overflow-hidden rounded-[1.75rem] ring-1 ring-rosegold/30" aria-label={`Open ${g.alt}`}>
              <Image src={g.src} alt={g.alt} width={600} height={600} style={{ height: "auto" }} className="w-full transition duration-700 group-hover:scale-105" sizes="(max-width:768px) 50vw, 25vw" unoptimized={g.src.startsWith("data:")} />
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-midnight/80 via-transparent to-transparent p-4 opacity-0 transition group-hover:opacity-100">
                <span className="text-left text-xs text-blush">{g.alt}</span>
              </div>
              {state.savedGallery.includes(g.id) && <Heart className="absolute right-3 top-3 h-5 w-5 fill-hot text-hot" />}
            </button>
          </Reveal>
        ))}
      </div>
      {items.length === 0 && <p className="text-center text-blush/70">More work in this category is coming soon.</p>}

      {!preview && (
        <div className="mt-16 text-center">
          <p className="font-script text-4xl text-neon neon-text">Your Next Nail Inspiration Starts Here.</p>
          <a href={business.instagram.url} target="_blank" rel="noreferrer" className="btn-hot mt-6"><Instagram className="h-4 w-4" /> See More on Instagram</a>
        </div>
      )}
      {preview && (
        <div className="mt-10 text-center"><Link href="/gallery" className="btn-ghost">View the full gallery</Link></div>
      )}

      <AnimatePresence>
        {current && (
          <motion.div className="fixed inset-0 z-[80] flex flex-col bg-midnight/95 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label="Image viewer">
            <div className="flex items-center justify-between p-4 text-blush">
              <span className="text-xs tracking-widest">{(idx ?? 0) + 1} / {items.length}</span>
              <button onClick={() => setIdx(null)} className="rounded-full p-2 ring-1 ring-white/20" aria-label="Close"><X className="h-5 w-5" /></button>
            </div>
            <div className="relative flex flex-1 items-center justify-center px-4">
              <button onClick={() => step(-1)} className="absolute left-2 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-hot sm:left-6" aria-label="Previous image"><ChevronLeft className="h-5 w-5" /></button>
              <motion.div key={current.id} drag="x" dragConstraints={{ left: 0, right: 0 }} onDragEnd={(_, info) => { if (info.offset.x < -60) step(1); if (info.offset.x > 60) step(-1); }}
                initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="relative h-[62vh] w-full max-w-3xl cursor-grab active:cursor-grabbing">
                <Image src={current.src} alt={current.alt} fill className="object-contain" sizes="90vw" />
              </motion.div>
              <button onClick={() => step(1)} className="absolute right-2 z-10 rounded-full bg-white/10 p-3 text-white hover:bg-hot sm:right-6" aria-label="Next image"><ChevronRight className="h-5 w-5" /></button>
            </div>
            <div className="p-5 text-center">
              <p className="mb-4 text-sm text-blush/80">{current.alt}</p>
              <div className="flex flex-wrap justify-center gap-2">
                <button onClick={() => toggleSavedGallery(current.id)} className="btn-ghost btn-sm"><Heart className={clsx("h-4 w-4", state.savedGallery.includes(current.id) && "fill-hot text-hot")} /> {state.savedGallery.includes(current.id) ? "Saved" : "Save Inspiration"}</button>
                <button onClick={() => bookLook(current.id, true)} className="btn-ghost btn-sm"><MessageCircle className="h-4 w-4" /> Request a Similar Design</button>
                <button onClick={() => bookLook(current.id)} className="btn-hot btn-sm">Book This Look</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
