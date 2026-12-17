import { addOns, services } from "@/data/catalog";
import { banners, careGuides, demoPromotions, demoReviews, gallery, policies, promotions, reviews } from "@/data/content";
import { business } from "@/config/business";
import type { Appointment, Customer, Settings, StoreState } from "./types";
import { addDays, laNow } from "./time";

export const defaultSettings: Settings = {
  // DEMO HOURS — Cindi sets real hours in /admin → Settings
  hours: {
    0: { open: false, start: "10:00", end: "16:00" },
    1: { open: false, start: "10:00", end: "18:00" },
    2: { open: true, start: "10:00", end: "18:00", breakStart: "13:00", breakEnd: "13:30" },
    3: { open: true, start: "10:00", end: "18:00", breakStart: "13:00", breakEnd: "13:30" },
    4: { open: true, start: "11:00", end: "19:30", breakStart: "14:00", breakEnd: "14:30" },
    5: { open: true, start: "10:00", end: "19:30" },
    6: { open: true, start: "09:00", end: "17:00" },
  },
  hoursAreDemo: true,
  slotIntervalMin: 30,
  bufferMin: 15,
  minNoticeHours: 12,
  maxAdvanceDays: 60,
  maxPerDay: 6,
  blockedDates: [],
  requireApproval: true,
  deposit: { type: "fixed", value: 25 }, // DRAFT — $25 per Cindi's booking policies, pending her confirmation
  taxRate: 0,
  payments: { deposit: true, full: true, atAppointment: true, gratuity: true, promoCodes: true, applePay: true, googlePay: true },
  reminders: { hoursBefore: [24, 2], sms: false },
  notifications: { ownerEmail: "", dailySchedule: true },
  privateAddress: "",
  phoneDisplay: business.phone.display,
  phoneTel: business.phone.tel,
  phoneConfirmed: false,
  announcement: "Now Welcoming New Clients in Spanish Springs, NV",
  googleReviewUrl: business.googleReviewUrl,
  glossGeniusUrl: business.glossGeniusUrl,
};

const uid = () => Math.random().toString(36).slice(2, 10);
export const makeRef = () => "CGH-" + Math.random().toString(36).slice(2, 7).toUpperCase();
export const makeId = uid;

/** Fictional customers + appointments so the demo dashboard looks alive. */
function demoData(): { customers: Customer[]; appointments: Appointment[] } {
  const today = laNow().date;
  const people: [string, string, string][] = [
    ["Alyssa", "Demo", "Gel Manicure"],
    ["Brianna", "Sample", "Gel-X Extensions"],
    ["Camila", "Example", "Spa Pedicure"],
    ["Daniela", "Test", "Hard Gel Full Set"],
    ["Elena", "Preview", "French Manicure"],
    ["Fatima", "Demo", "Builder Gel"],
    ["Gabriela", "Sample", "Deluxe Spa Manicure"],
    ["Hannah", "Example", "Gel Pedicure"],
  ];
  const customers: Customer[] = people.map(([f, l], i) => ({
    id: "demo-c" + i, firstName: f, lastName: l, email: `${f.toLowerCase()}@example.com`, phone: `(775) 555-01${String(10 + i)}`,
    contactPref: (["Text", "Instagram", "Email", "Call"] as const)[i % 4], isNew: i % 3 === 0, heardFrom: ["Instagram", "Friend referral", "Google"][i % 3],
    notes: i === 1 ? "Loves almond shape, prefers soft pinks. (fictional demo note)" : "", createdAt: addDays(today, -40 + i * 3), demo: true,
  }));
  const byName = (n: string) => services.find((s) => s.name === n)!;
  const plan: [number, number, number, Appointment["status"], Appointment["payStatus"]][] = [
    // [dayOffset, startMin, customerIdx, status, pay]
    [-21, 600, 0, "completed", "paid"], [-18, 660, 1, "completed", "paid"], [-14, 780, 2, "completed", "paid"],
    [-12, 600, 3, "completed", "paid"], [-9, 690, 4, "no-show", "deposit-paid"], [-7, 840, 5, "completed", "paid"],
    [-5, 600, 6, "cancelled", "refunded"], [-3, 720, 7, "completed", "paid"], [-2, 600, 1, "completed", "paid"],
    [0, 630, 0, "confirmed", "deposit-paid"], [0, 840, 3, "confirmed", "deposit-paid"], [1, 600, 2, "requested", "unpaid"],
    [2, 720, 4, "confirmed", "deposit-paid"], [3, 660, 6, "requested", "unpaid"], [5, 600, 5, "confirmed", "deposit-paid"],
    [7, 900, 7, "confirmed", "deposit-paid"],
  ];
  const appointments: Appointment[] = plan.map(([off, start, ci, status, pay], i) => {
    const svc = byName(people[ci][2]);
    const price = svc.price ?? 0;
    const paid = pay === "paid" ? price : pay === "deposit-paid" ? 25 : 0;
    return {
      id: "demo-a" + i, ref: "CGH-D" + (100 + i), customerId: customers[ci].id, serviceIds: [svc.id], addOns: i % 4 === 0 ? [{ id: "nail-art", qty: 2 }] : [],
      date: addDays(today, off), startMin: start, durationMin: svc.durationMin, status, payStatus: pay,
      subtotal: price + (i % 4 === 0 ? 10 : 0), discount: 0, tax: 0, gratuity: pay === "paid" ? 8 : 0, total: price + (i % 4 === 0 ? 10 : 0), paid,
      quoteRequired: false, requests: i === 9 ? "Soft pink almond with a little sparkle (demo request)" : "", source: "demo-seed",
      createdAt: addDays(today, off - 6), manageToken: uid(), demo: true,
      design: i === 9 ? { serviceId: svc.id, shape: "Almond", length: "Medium", color: "Soft Pink", finish: "Glossy", extras: ["Rhinestones"] } : undefined,
    };
  });
  return { customers, appointments };
}

export function initialState(demo: boolean): StoreState {
  const d = demo ? demoData() : { customers: [], appointments: [] };
  return {
    services: services.map((s) => ({ ...s })),
    addOns: addOns.map((a) => ({ ...a })),
    settings: structuredClone(defaultSettings),
    appointments: d.appointments,
    customers: d.customers,
    promotions: demo ? [...promotions, ...demoPromotions] : [...promotions],
    reviews: demo ? [...reviews, ...demoReviews] : [...reviews],
    gallery: gallery.map((g) => ({ ...g })),
    policies: policies.map((p) => ({ ...p })),
    banners: banners.map((b) => ({ ...b })),
    careGuides: structuredClone(careGuides),
    inquiries: demo
      ? [{ id: "demo-i1", name: "Isabella Demo", email: "isabella@example.com", service: "Tooth Gems", message: "Hi! How much for a single gem? (fictional demo inquiry)", createdAt: new Date().toISOString(), handled: false }]
      : [],
    emails: [],
    savedDesigns: [],
    savedGallery: [],
  };
}
