import { laToUtc } from "./time";

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

export function icsFor(o: { ref: string; title: string; date: string; startMin: number; durationMin: number; description: string; location: string }) {
  const start = laToUtc(o.date, o.startMin);
  const end = new Date(start.getTime() + o.durationMin * 60000);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Cheekys Glam House//Booking//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT", `UID:${o.ref}@cheekysglamhouse`, `DTSTAMP:${stamp(new Date())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${o.title}`, `DESCRIPTION:${o.description.replace(/\n/g, "\\n")}`, `LOCATION:${o.location}`,
    "BEGIN:VALARM", "TRIGGER:-PT24H", "ACTION:DISPLAY", "DESCRIPTION:Appointment tomorrow", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}

export function googleCalUrl(o: { title: string; date: string; startMin: number; durationMin: number; description: string; location: string }) {
  const start = laToUtc(o.date, o.startMin);
  const end = new Date(start.getTime() + o.durationMin * 60000);
  const p = new URLSearchParams({ action: "TEMPLATE", text: o.title, dates: `${stamp(start)}/${stamp(end)}`, details: o.description, location: o.location, ctz: "America/Los_Angeles" });
  return `https://calendar.google.com/calendar/render?${p}`;
}

export function download(name: string, content: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
