"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BarChart3, CalendarDays, Crown, FileText, Gift, Image as ImageIcon, Inbox, LayoutDashboard, LogOut, Mail, Menu, Scissors, Settings as Cog, Star, Users, X } from "lucide-react";
import clsx from "clsx";
import { useStore } from "@/lib/store";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { Overview } from "./panels/Overview";
import { AppointmentsPanel } from "./panels/Appointments";
import { CustomersPanel } from "./panels/Customers";
import { ServicesPanel } from "./panels/Services";
import { ContentPanel } from "./panels/Content";
import { PromotionsPanel, ReviewsPanel } from "./panels/Marketing";
import { GalleryPanel } from "./panels/Gallery";
import { InboxPanel, EmailsPanel } from "./panels/Inbox";
import { ReportsPanel } from "./panels/Reports";
import { SettingsPanel } from "./panels/Settings";

const NAV = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard },
  { id: "appointments", label: "Appointments", icon: CalendarDays },
  { id: "customers", label: "Customers", icon: Users },
  { id: "services", label: "Services & Pricing", icon: Scissors },
  { id: "content", label: "Images, Policies & Care", icon: FileText },
  { id: "promotions", label: "Promotions", icon: Gift },
  { id: "gallery", label: "Gallery", icon: ImageIcon },
  { id: "reviews", label: "Reviews", icon: Star },
  { id: "inbox", label: "Inquiries", icon: Inbox },
  { id: "reports", label: "Financial Reports", icon: BarChart3 },
  { id: "emails", label: "Email Previews", icon: Mail },
  { id: "settings", label: "Business Settings", icon: Cog },
] as const;
type Tab = (typeof NAV)[number]["id"];

const DEMO_KEY = "cgh-admin-demo";
export const DEMO_PASSWORD = "glamhouse";

export function AdminApp() {
  const { demo, ready, hydrate, state } = useStore();
  const [auth, setAuth] = useState<"checking" | "out" | "in">("checking");
  const [tab, setTab] = useState<Tab>("overview");
  const [nav, setNav] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (demo) { try { setAuth(sessionStorage.getItem(DEMO_KEY) === "1" ? "in" : "out"); } catch { setAuth("out"); } return; }
    fetch("/api/admin/state").then(async (r) => {
      if (!r.ok) { setAuth("out"); return; }
      hydrate(await r.json());
      setAuth("in");
    }).catch(() => setAuth("out"));
  }, [ready, demo, hydrate]);

  if (auth === "checking") return <div className="marble grid min-h-screen place-items-center text-blush">Loading…</div>;
  if (auth === "out") return <Login onDemo={() => { try { sessionStorage.setItem(DEMO_KEY, "1"); } catch {} setAuth("in"); }} />;

  const pending = state.appointments.filter((a) => a.status === "requested").length;
  const unread = state.inquiries.filter((i) => !i.handled).length;

  return (
    <div className="min-h-screen bg-[#FBF5F8]">
      {/* Sidebar */}
      <aside className={clsx("marble fixed inset-y-0 left-0 z-50 w-64 transform p-5 transition lg:translate-x-0", nav ? "translate-x-0" : "-translate-x-full")}>
        <div className="flex items-center justify-between">
          <Image src="/images/wordmark.webp" alt="Cheeky's Glam House" width={501} height={287} className="h-14 w-auto" />
          <button className="text-blush lg:hidden" onClick={() => setNav(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
        </div>
        <p className="mt-2 text-[10px] uppercase tracking-[0.35em] text-champagne">Owner Dashboard</p>
        {demo && <p className="mt-3 rounded-lg bg-champagne/20 px-3 py-2 text-[11px] text-champagne">Demo dashboard · fictional data</p>}
        <nav className="mt-6 space-y-1" aria-label="Dashboard">
          {NAV.map((n) => (
            <button key={n.id} onClick={() => { setTab(n.id); setNav(false); }} className={clsx("flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition", tab === n.id ? "bg-hot text-white shadow-glow" : "text-blush/75 hover:bg-white/5 hover:text-white")}>
              <n.icon className="h-4 w-4" /> <span className="flex-1 text-left">{n.label}</span>
              {n.id === "appointments" && pending > 0 && <span className="rounded-full bg-champagne px-2 text-[10px] font-bold text-midnight">{pending}</span>}
              {n.id === "inbox" && unread > 0 && <span className="rounded-full bg-champagne px-2 text-[10px] font-bold text-midnight">{unread}</span>}
            </button>
          ))}
        </nav>
        <div className="absolute inset-x-5 bottom-5 space-y-2">
          <Link href="/" className="block text-center text-xs text-blush/60 hover:text-neon">← View website</Link>
          <button onClick={async () => { try { sessionStorage.removeItem(DEMO_KEY); } catch {} if (!demo) await supabaseBrowser()?.auth.signOut(); setAuth("out"); }} className="btn-ghost btn-sm w-full"><LogOut className="h-4 w-4" /> Sign out</button>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-blush bg-white/90 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button className="rounded-lg p-2 ring-1 ring-blush lg:hidden" onClick={() => setNav(true)} aria-label="Open menu"><Menu className="h-5 w-5" /></button>
            <h1 className="font-serif text-2xl">{NAV.find((n) => n.id === tab)?.label}</h1>
          </div>
          <div className="flex items-center gap-2 text-sm text-luxe/60"><Crown className="h-4 w-4 text-rosegold" /> Cindi</div>
        </header>
        <main className="p-4 sm:p-8">
          {tab === "overview" && <Overview go={(t) => setTab(t as Tab)} />}
          {tab === "appointments" && <AppointmentsPanel />}
          {tab === "customers" && <CustomersPanel />}
          {tab === "services" && <ServicesPanel />}
          {tab === "content" && <ContentPanel />}
          {tab === "promotions" && <PromotionsPanel />}
          {tab === "gallery" && <GalleryPanel />}
          {tab === "reviews" && <ReviewsPanel />}
          {tab === "inbox" && <InboxPanel />}
          {tab === "reports" && <ReportsPanel />}
          {tab === "emails" && <EmailsPanel />}
          {tab === "settings" && <SettingsPanel />}
        </main>
      </div>
      {nav && <div className="fixed inset-0 z-40 bg-midnight/50 lg:hidden" onClick={() => setNav(false)} />}
    </div>
  );
}

function Login({ onDemo }: { onDemo: () => void }) {
  const { demo } = useStore();
  const [v, setV] = useState("");
  const [msg, setMsg] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (demo) { if (v === DEMO_PASSWORD) onDemo(); else setMsg("Incorrect demo password."); return; }
    const sb = supabaseBrowser();
    if (!sb) return;
    const { error } = await sb.auth.signInWithOtp({ email: v.trim(), options: { emailRedirectTo: `${location.origin}/auth/callback?next=/admin`, shouldCreateUser: false } });
    setMsg(error ? "If this email is an owner account, a sign-in link is on its way." : "Check your email for a secure sign-in link.");
  };
  return (
    <div className="marble grid min-h-screen place-items-center p-6">
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-luxe/80 p-8 text-center ring-1 ring-rosegold/30 backdrop-blur">
        <Image src="/images/wordmark.webp" alt="Cheeky's Glam House" width={501} height={287} className="mx-auto h-24 w-auto" />
        <p className="mt-3 text-[11px] uppercase tracking-[0.35em] text-champagne">Owner Dashboard</p>
        <input type={demo ? "password" : "email"} value={v} onChange={(e) => setV(e.target.value)} placeholder={demo ? "Demo password" : "Owner email"} className="input mt-6 border-white/10 bg-white/5 text-ivory placeholder:text-blush/40" aria-label={demo ? "Password" : "Email"} autoComplete={demo ? "current-password" : "email"} />
        <button className="btn-hot mt-3 w-full">{demo ? "Enter Demo Dashboard" : "Email Me a Sign-in Link"}</button>
        {msg && <p className="mt-3 text-sm text-blush/80">{msg}</p>}
        {demo && <p className="mt-5 text-xs text-blush/50">Presentation password: <span className="font-mono text-champagne">{DEMO_PASSWORD}</span></p>}
      </form>
    </div>
  );
}
