"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import clsx from "clsx";
import { useState } from "react";
import type { DayStatus } from "@/lib/availability";
import { laNow } from "@/lib/time";

const pad = (n: number) => String(n).padStart(2, "0");

export function MonthCalendar({ value, onChange, statusFor }: { value?: string; onChange: (d: string) => void; statusFor: (d: string) => DayStatus }) {
  const today = laNow().date;
  const [ym, setYm] = useState(() => (value ?? today).slice(0, 7));
  const [y, m] = ym.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const shift = (n: number) => {
    const d = new Date(Date.UTC(y, m - 1 + n, 1));
    setYm(`${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`);
  };
  const canBack = ym > today.slice(0, 7);
  const label = new Date(Date.UTC(y, m - 1, 15)).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <button onClick={() => shift(-1)} disabled={!canBack} className="rounded-full p-2 ring-1 ring-blush disabled:opacity-30" aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></button>
        <p className="font-serif text-2xl text-luxe">{label}</p>
        <button onClick={() => shift(1)} className="rounded-full p-2 ring-1 ring-blush" aria-label="Next month"><ChevronRight className="h-4 w-4" /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold uppercase tracking-wider text-luxe/40">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d} className="py-1">{d}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {Array.from({ length: first }).map((_, i) => <div key={"e" + i} />)}
        {Array.from({ length: days }).map((_, i) => {
          const date = `${ym}-${pad(i + 1)}`;
          const st = statusFor(date);
          const ok = st === "available";
          return (
            <button key={date} disabled={!ok} onClick={() => onChange(date)} aria-pressed={value === date}
              aria-label={`${date} ${st}`}
              className={clsx("relative aspect-square rounded-xl text-sm transition",
                value === date ? "bg-hot font-semibold text-white shadow-glow" :
                ok ? "bg-blush/50 font-medium text-luxe hover:bg-hot/20" :
                st === "full" ? "bg-luxe/5 text-luxe/30 line-through" :
                st === "blocked" ? "bg-champagne/15 text-luxe/30" : "text-luxe/20",
                date === today && value !== date && "ring-1 ring-hot")}>
              {i + 1}
              {ok && value !== date && <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-hot" />}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-luxe/55">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-blush" /> Available</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-luxe/10" /> Fully booked</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-champagne/30" /> Blocked</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded ring-1 ring-luxe/10" /> Unavailable</span>
      </div>
    </div>
  );
}
