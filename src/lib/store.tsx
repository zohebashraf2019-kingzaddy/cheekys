"use client";

/**
 * App data store.
 * - DEMO MODE: everything lives in this browser's localStorage, seeded with fictional data.
 *   Bookings made on the public site instantly appear in the demo dashboard.
 * - PRODUCTION: the public site loads the catalog + anonymized busy times from /api/public,
 *   bookings go through /api/bookings (server-side double-booking checks), and the
 *   dashboard loads/mutates data through authenticated /api/admin routes.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { isDemoMode } from "@/config/business";
import { initialState, makeId, makeRef } from "./seed";
import { renderEmail, type EmailData, type EmailTemplate } from "./emails";
import type { Appointment, Customer, EmailLog, Inquiry, SavedDesign, StoreState } from "./types";
import { fmtDate, fmtTime, money } from "./time";

const KEY = "cgh-demo-v4";
const PERSONAL_KEY = "cgh-personal-v1"; // saved designs + saved inspiration (both modes)

type Table = keyof Pick<StoreState, "services" | "addOns" | "appointments" | "customers" | "promotions" | "reviews" | "gallery" | "policies" | "inquiries" | "banners" | "careGuides">;

export type NewBooking = {
  customer: Omit<Customer, "id" | "createdAt" | "demo">;
  appointment: Omit<Appointment, "id" | "ref" | "customerId" | "status" | "createdAt" | "manageToken" | "demo" | "source" | "payStatus" | "paid"> & { dueNow: number };
};

type Ctx = {
  state: StoreState;
  ready: boolean;
  demo: boolean;
  upsert: <T extends { id: string }>(table: Table, row: T) => Promise<void>;
  remove: (table: Table, id: string) => Promise<void>;
  updateSettings: (patch: Partial<StoreState["settings"]>) => Promise<void>;
  createBooking: (b: NewBooking) => Promise<{ appointment: Appointment; customer: Customer; checkoutUrl?: string; error?: string }>;
  updateAppointment: (id: string, patch: Partial<Appointment>, notify?: EmailTemplate) => Promise<void>;
  submitInquiry: (i: Omit<Inquiry, "id" | "createdAt" | "handled">) => Promise<{ ok: boolean; error?: string }>;
  sendEmail: (to: string, t: EmailTemplate, d: EmailData) => void;
  saveDesign: (d: Omit<SavedDesign, "id" | "savedAt">) => void;
  removeDesign: (id: string) => void;
  toggleSavedGallery: (id: string) => void;
  resetDemo: () => void;
  hydrate: (p: Partial<StoreState>) => void;
};

const StoreContext = createContext<Ctx | null>(null);

export function apptSummary(a: Appointment, s: StoreState) {
  const names = a.serviceIds.map((id) => s.services.find((x) => x.id === id)?.name ?? id);
  const adds = a.addOns.map((x) => s.addOns.find((y) => y.id === x.id)?.name).filter(Boolean);
  return [...names, ...adds].join(", ");
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const demo = isDemoMode;
  const [state, setState] = useState<StoreState>(() => initialState(demo));
  const [ready, setReady] = useState(false);
  const first = useRef(true);

  // Load
  useEffect(() => {
    let personal: Partial<StoreState> = {};
    try { personal = JSON.parse(localStorage.getItem(PERSONAL_KEY) || "{}"); } catch {}
    if (demo) {
      try {
        const raw = localStorage.getItem(KEY);
        if (raw) setState({ ...initialState(true), ...JSON.parse(raw), ...personal });
        else setState((s) => ({ ...s, ...personal }));
      } catch { /* storage unavailable — stay in memory */ }
      setReady(true);
    } else {
      fetch("/api/public")
        .then((r) => r.json())
        .then((d) => setState((s) => ({ ...s, ...d, ...personal })))
        .catch(() => {})
        .finally(() => setReady(true));
    }
  }, [demo]);

  // Persist
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!ready) return;
    try {
      if (demo) localStorage.setItem(KEY, JSON.stringify(state));
      localStorage.setItem(PERSONAL_KEY, JSON.stringify({ savedDesigns: state.savedDesigns, savedGallery: state.savedGallery }));
    } catch {}
  }, [state, ready, demo]);

  const sendEmail = useCallback((to: string, t: EmailTemplate, d: EmailData) => {
    const { subject, html } = renderEmail(t, d, typeof window !== "undefined" ? window.location.origin : undefined);
    const log: EmailLog = { id: makeId(), to, template: t, subject, body: html, at: new Date().toISOString() };
    if (demo) setState((s) => ({ ...s, emails: [log, ...s.emails].slice(0, 60) }));
    else fetch("/api/admin/email", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ to, template: t, data: d }) }).catch(() => {});
  }, [demo]);

  const adminMutate = async (body: unknown) => {
    const r = await fetch("/api/admin/mutate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || "Save failed");
  };

  const upsert = useCallback<Ctx["upsert"]>(async (table, row) => {
    if (!demo) await adminMutate({ table, op: "upsert", row });
    setState((s) => {
      const list = s[table] as unknown as { id: string }[];
      const exists = list.some((x) => x.id === row.id);
      return { ...s, [table]: exists ? list.map((x) => (x.id === row.id ? { ...x, ...row } : x)) : [row, ...list] };
    });
  }, [demo]);

  const remove = useCallback<Ctx["remove"]>(async (table, id) => {
    if (!demo) await adminMutate({ table, op: "delete", id });
    setState((s) => ({ ...s, [table]: (s[table] as unknown as { id: string }[]).filter((x) => x.id !== id) }));
  }, [demo]);

  const updateSettings = useCallback<Ctx["updateSettings"]>(async (patch) => {
    if (!demo) await adminMutate({ table: "settings", op: "update", row: patch });
    setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
  }, [demo]);

  const stateRef = useRef(state);
  stateRef.current = state;

  const createBooking = useCallback<Ctx["createBooking"]>(async (b) => {
    if (!demo) {
      const r = await fetch("/api/bookings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });
      const d = await r.json();
      if (!r.ok) return { error: d.error || "Booking failed", appointment: null as never, customer: null as never };
      return d;
    }
    const s = stateRef.current;
    const existing = s.customers.find((c) => c.email.toLowerCase() === b.customer.email.toLowerCase());
    const customer: Customer = existing ? { ...existing, ...b.customer, isNew: existing.isNew } : { ...b.customer, id: makeId(), createdAt: new Date().toISOString(), demo: true };
    const { dueNow, ...rest } = b.appointment;
    const appointment: Appointment = {
      ...rest, id: makeId(), ref: makeRef(), customerId: customer.id, status: s.settings.requireApproval ? "requested" : "confirmed",
      payStatus: dueNow > 0 ? "simulated" : "unpaid", paid: dueNow, source: "online", createdAt: new Date().toISOString(), manageToken: makeId() + makeId(), demo: true,
    };
    setState((st) => ({
      ...st,
      customers: existing ? st.customers.map((c) => (c.id === customer.id ? customer : c)) : [customer, ...st.customers],
      appointments: [appointment, ...st.appointments],
    }));
    const when = `${fmtDate(appointment.date)} at ${fmtTime(appointment.startMin)}`;
    const data: EmailData = { name: customer.firstName, ref: appointment.ref, services: apptSummary(appointment, s), when, total: money(appointment.total), paid: money(appointment.paid), remaining: money(appointment.total - appointment.paid), manageUrl: `${location.origin}/appointments?ref=${appointment.ref}&token=${appointment.manageToken}` };
    sendEmail(customer.email, "confirmation", data);
    if (dueNow > 0) sendEmail(customer.email, "receipt", data);
    sendEmail("owner@cheekysglamhouse (demo)", "owner-new", data);
    if (appointment.inspirationImages?.length || appointment.design?.inspiration) sendEmail("owner@cheekysglamhouse (demo)", "owner-photo", data);
    return { appointment, customer };
  }, [demo, sendEmail]);

  const updateAppointment = useCallback<Ctx["updateAppointment"]>(async (id, patch, notify) => {
    const s = stateRef.current;
    const a = s.appointments.find((x) => x.id === id);
    if (!a) return;
    const next = { ...a, ...patch };
    if (!demo) await adminMutate({ table: "appointments", op: "upsert", row: next, notify });
    setState((st) => ({ ...st, appointments: st.appointments.map((x) => (x.id === id ? next : x)) }));
    if (demo && notify) {
      const c = s.customers.find((x) => x.id === a.customerId);
      if (c) sendEmail(c.email, notify, { name: c.firstName, ref: next.ref, services: apptSummary(next, s), when: `${fmtDate(next.date)} at ${fmtTime(next.startMin)}`, total: money(next.total), remaining: money(next.total - next.paid) });
    }
  }, [demo, sendEmail]);

  const submitInquiry = useCallback<Ctx["submitInquiry"]>(async (i) => {
    if (!demo) {
      const r = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(i) });
      const d = await r.json().catch(() => ({}));
      return r.ok ? { ok: true } : { ok: false, error: d.error || "Could not send" };
    }
    const inq: Inquiry = { ...i, id: makeId(), createdAt: new Date().toISOString(), handled: false };
    setState((s) => ({ ...s, inquiries: [inq, ...s.inquiries] }));
    sendEmail("owner@cheekysglamhouse (demo)", "owner-inquiry", { name: i.name, message: i.message });
    return { ok: true };
  }, [demo, sendEmail]);

  const saveDesign = useCallback((d: Omit<SavedDesign, "id" | "savedAt">) => {
    setState((s) => ({ ...s, savedDesigns: [{ ...d, id: makeId(), savedAt: new Date().toISOString() }, ...s.savedDesigns].slice(0, 20) }));
  }, []);
  const removeDesign = useCallback((id: string) => setState((s) => ({ ...s, savedDesigns: s.savedDesigns.filter((x) => x.id !== id) })), []);
  const toggleSavedGallery = useCallback((id: string) => setState((s) => ({ ...s, savedGallery: s.savedGallery.includes(id) ? s.savedGallery.filter((x) => x !== id) : [...s.savedGallery, id] })), []);
  const resetDemo = useCallback(() => {
    try { localStorage.removeItem(KEY); } catch {}
    setState(initialState(true));
  }, []);

  const hydrate = useCallback((p: Partial<StoreState>) => setState((s) => ({ ...s, ...p })), []);

  const value = useMemo<Ctx>(() => ({ state, ready, demo, upsert, remove, updateSettings, createBooking, updateAppointment, submitInquiry, sendEmail, saveDesign, removeDesign, toggleSavedGallery, resetDemo, hydrate }),
    [state, ready, demo, upsert, remove, updateSettings, createBooking, updateAppointment, submitInquiry, sendEmail, saveDesign, removeDesign, toggleSavedGallery, resetDemo, hydrate]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const c = useContext(StoreContext);
  if (!c) throw new Error("useStore must be used inside StoreProvider");
  return c;
}

/** Hand-off between pages (designer → booking, gallery → booking). */
export const HANDOFF_KEY = "cgh-handoff";
export function setHandoff(v: unknown) { try { sessionStorage.setItem(HANDOFF_KEY, JSON.stringify(v)); } catch {} }
export function takeHandoff<T>(): T | null {
  try { const v = sessionStorage.getItem(HANDOFF_KEY); sessionStorage.removeItem(HANDOFF_KEY); return v ? (JSON.parse(v) as T) : null; } catch { return null; }
}
