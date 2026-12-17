import type { Appointment, Settings } from "./types";
import { addDays, laNow, toMin, weekday } from "./time";

export type DayStatus = "past" | "closed" | "blocked" | "full" | "available" | "out-of-range";

const ACTIVE: Appointment["status"][] = ["requested", "confirmed"];

function busyRanges(date: string, appts: Appointment[], buffer: number) {
  return appts
    .filter((a) => a.date === date && ACTIVE.includes(a.status))
    .map((a) => [a.startMin, a.startMin + a.durationMin + buffer] as const);
}

/** Start times (minutes) that can fit `durationMin` on `date` without overlapping anything. */
export function getSlots(date: string, durationMin: number, s: Settings, appts: Appointment[], now = laNow()): number[] {
  const status = baseStatus(date, s, now);
  if (status !== "available") return [];
  const h = s.hours[weekday(date)];
  const open = toMin(h.start);
  const close = toMin(h.end);
  const brk = h.breakStart && h.breakEnd ? ([toMin(h.breakStart), toMin(h.breakEnd)] as const) : null;
  const busy = busyRanges(date, appts, s.bufferMin);
  const dayCount = appts.filter((a) => a.date === date && ACTIVE.includes(a.status)).length;
  if (dayCount >= s.maxPerDay) return [];

  const minStart = date === now.date ? now.minutes + s.minNoticeHours * 60 : -1;
  const out: number[] = [];
  for (let t = open; t + durationMin <= close; t += s.slotIntervalMin) {
    if (t < minStart) continue;
    const end = t + durationMin + s.bufferMin;
    if (brk && t < brk[1] && t + durationMin > brk[0]) continue;
    if (busy.some(([a, b]) => t < b && end > a)) continue;
    out.push(t);
  }
  return out;
}

function baseStatus(date: string, s: Settings, now = laNow()): DayStatus {
  if (date < now.date) return "past";
  if (date > addDays(now.date, s.maxAdvanceDays)) return "out-of-range";
  if (s.blockedDates.some((b) => b.date === date)) return "blocked";
  if (!s.hours[weekday(date)]?.open) return "closed";
  return "available";
}

export function dayStatus(date: string, durationMin: number, s: Settings, appts: Appointment[], now = laNow()): DayStatus {
  const b = baseStatus(date, s, now);
  if (b !== "available") return b;
  return getSlots(date, durationMin, s, appts, now).length ? "available" : "full";
}

export function nextAvailable(durationMin: number, s: Settings, appts: Appointment[], now = laNow()) {
  for (let i = 0; i <= s.maxAdvanceDays; i++) {
    const d = addDays(now.date, i);
    const slots = getSlots(d, durationMin, s, appts, now);
    if (slots.length) return { date: d, startMin: slots[0] };
  }
  return null;
}

/** Server-side double-booking guard: true if the slot is still free. */
export function isSlotFree(date: string, startMin: number, durationMin: number, s: Settings, appts: Appointment[], ignoreId?: string) {
  return getSlots(date, durationMin, s, appts.filter((a) => a.id !== ignoreId)).includes(startMin);
}

export function bucket(min: number): "Morning" | "Afternoon" | "Evening" {
  if (min < 12 * 60) return "Morning";
  if (min < 17 * 60) return "Afternoon";
  return "Evening";
}
