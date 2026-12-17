/** All scheduling happens in Cindi's local time: America/Los_Angeles. */
export const TZ = "America/Los_Angeles";

function parts(d: Date) {
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false,
  });
  const o: Record<string, string> = {};
  for (const p of f.formatToParts(d)) o[p.type] = p.value;
  return o;
}

/** Current local date (YYYY-MM-DD) and minutes since midnight in Los Angeles. */
export function laNow(d = new Date()) {
  const o = parts(d);
  const hour = o.hour === "24" ? 0 : Number(o.hour);
  return { date: `${o.year}-${o.month}-${o.day}`, minutes: hour * 60 + Number(o.minute) };
}

export function addDays(date: string, n: number) {
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return dt.toISOString().slice(0, 10);
}

export function weekday(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function toMin(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + (m || 0);
}

export function fmtTime(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  const ap = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${ap}`;
}

export function fmtDate(date: string, opts: Intl.DateTimeFormatOptions = { weekday: "long", month: "long", day: "numeric", year: "numeric" }) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString("en-US", { ...opts, timeZone: "UTC" });
}

/** UTC offset (minutes) of Los Angeles on a given local date/time — handles DST. */
export function laOffsetMinutes(date: string, min: number) {
  const [y, m, d] = date.split("-").map(Number);
  const guess = Date.UTC(y, m - 1, d, Math.floor(min / 60), min % 60);
  const o = parts(new Date(guess));
  const asLocal = Date.UTC(Number(o.year), Number(o.month) - 1, Number(o.day), o.hour === "24" ? 0 : Number(o.hour), Number(o.minute));
  return (asLocal - guess) / 60000; // e.g. -480 (PST) or -420 (PDT)
}

/** Convert local LA date + minutes to a real UTC Date. */
export function laToUtc(date: string, min: number) {
  const [y, m, d] = date.split("-").map(Number);
  const off = laOffsetMinutes(date, min);
  return new Date(Date.UTC(y, m - 1, d, 0, min) - off * 60000);
}

export function money(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: n % 1 ? 2 : 0 });
}
