"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Bell, CalendarClock, CalendarX, Download, Heart, LogOut, Mail, Palette, Receipt, RefreshCw, Sparkles as SparkIcon, User } from "lucide-react";
import clsx from "clsx";
import { apptSummary, setHandoff, useStore } from "@/lib/store";
import { getSlots, dayStatus } from "@/lib/availability";
import { addDays, fmtDate, fmtTime, laNow, laToUtc, money } from "@/lib/time";
import { download } from "@/lib/calendar";
import { supabaseBrowser } from "@/lib/supabase-browser";
import type { Appointment, Customer } from "@/lib/types";
import { DemoBadge } from "@/components/ui";
import { MonthCalendar } from "@/components/booking/MonthCalendar";

const SESSION = "cgh-portal-email";

type Data = { customer: Customer | null; appointments: Appointment[] };

export function Portal() {
  const store = useStore();
  const { state, demo, ready } = store;
  const params = useSearchParams();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [signedIn, setSignedIn] = useState<string | null>(null);
  const [remote, setRemote] = useState<Data | null>(null);
  const [msg, setMsg] = useState("");
  const [tab, setTab] = useState<"upcoming" | "past" | "payments" | "designs" | "profile">("upcoming");
  const [resched, setResched] = useState<Appointment | null>(null);

  const ref = params.get("ref");
  const token = params.get("token");

  // Resolve who is signed in
  useEffect(() => {
    if (!ready) return;
    if (demo) {
      if (ref && token) {
        const a = state.appointments.find((x) => x.ref === ref && x.manageToken === token);
        const c = a && state.customers.find((x) => x.id === a.customerId);
        if (c) { setSignedIn(c.email); try { sessionStorage.setItem(SESSION, c.email); } catch {} return; }
      }
      try { const e = sessionStorage.getItem(SESSION); if (e) setSignedIn(e); } catch {}
    } else {
      const q = ref && token ? `?ref=${encodeURIComponent(ref)}&token=${encodeURIComponent(token)}` : "";
      fetch(`/api/portal${q}`).then((r) => (r.ok ? r.json() : null)).then((d: Data | null) => { if (d?.customer) { setRemote(d); setSignedIn(d.customer.email); } });
    }
  }, [ready, demo, ref, token, state.appointments, state.customers]);

  const data: Data = useMemo(() => {
    if (!demo) return remote ?? { customer: null, appointments: [] };
    const c = signedIn ? state.customers.find((x) => x.email.toLowerCase() === signedIn.toLowerCase()) ?? null : null;
    return { customer: c, appointments: c ? state.appointments.filter((a) => a.customerId === c.id).sort((a, b) => (a.date + a.startMin).localeCompare(b.date + b.startMin)) : [] };
  }, [demo, remote, signedIn, state.customers, state.appointments]);

  const refresh = useCallback(async () => {
    if (demo) return;
    const q = ref && token ? `?ref=${ref}&token=${token}` : "";
    const r = await fetch(`/api/portal${q}`);
    if (r.ok) setRemote(await r.json());
  }, [demo, ref, token]);

  const act = async (a: Appointment, action: "cancel" | "reschedule", extra?: { date: string; startMin: number }) => {
    if (demo) {
      if (action === "cancel") await store.updateAppointment(a.id, { status: "cancelled" }, "cancelled");
      else if (extra) await store.updateAppointment(a.id, { ...extra, status: state.settings.requireApproval ? "requested" : a.status, rescheduleCount: (a.rescheduleCount ?? 0) + 1 }, "rescheduled");
    } else {
      const r = await fetch(`/api/portal${ref && token ? `?ref=${ref}&token=${token}` : ""}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action, id: a.id, ...extra }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) { setMsg(d.error || "Something went wrong"); return; }
      await refresh();
    }
    setMsg(action === "cancel" ? "Your appointment was cancelled." : "Your new time was sent to Cindi.");
    setResched(null);
  };

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    const em = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(em)) { setMsg("Enter a valid email."); return; }
    if (demo) {
      const c = state.customers.find((x) => x.email.toLowerCase() === em);
      if (!c) { setMsg("No demo bookings for that email yet — book an appointment first, or try alyssa@example.com."); return; }
      setSignedIn(c.email); try { sessionStorage.setItem(SESSION, c.email); } catch {}
      setMsg("");
      return;
    }
    const sb = supabaseBrowser();
    if (!sb) return;
    const { error } = await sb.auth.signInWithOtp({ email: em, options: { emailRedirectTo: `${location.origin}/auth/callback?next=/appointments`, shouldCreateUser: true } });
    setMsg(error ? error.message : "Check your email for a secure sign-in link ✨");
  };

  const signOut = async () => {
    try { sessionStorage.removeItem(SESSION); } catch {}
    if (!demo) await supabaseBrowser()?.auth.signOut();
    setSignedIn(null); setRemote(null);
    router.replace("/appointments");
  };

  if (!ready) return <div className="h-64" />;

  if (!signedIn || !data.customer) {
    return (
      <div className="card mx-auto max-w-md p-8 text-center">
        <User className="mx-auto h-8 w-8 text-hot" />
        <h2 className="mt-3 font-serif text-3xl">Sign in to My Appointments</h2>
        <p className="mt-2 text-sm text-luxe/60">{demo ? "Demo: enter the email you booked with (or alyssa@example.com)." : "We'll email you a secure sign-in link — no password needed. You can also use the Manage link from your confirmation email."}</p>
        <form onSubmit={signIn} className="mt-6 space-y-3">
          <input type="email" required className="input" placeholder="you@email.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" autoComplete="email" />
          <button className="btn-hot w-full"><Mail className="h-4 w-4" /> {demo ? "View My Appointments" : "Email Me a Sign-in Link"}</button>
        </form>
        {msg && <p className="mt-4 text-sm text-luxe/70" role="status">{msg}</p>}
        <p className="mt-6 text-xs text-luxe/50">Only you can see your appointments, payments and photos.</p>
      </div>
    );
  }

  const c = data.customer;
  const today = laNow().date;
  const upcoming = data.appointments.filter((a) => a.date >= today && (a.status === "requested" || a.status === "confirmed"));
  const past = data.appointments.filter((a) => !upcoming.includes(a)).reverse();
  const tabs = [
    { id: "upcoming", label: "Upcoming", icon: CalendarClock },
    { id: "past", label: "History", icon: RefreshCw },
    { id: "payments", label: "Payments", icon: Receipt },
    { id: "designs", label: "Designs & Favorites", icon: Palette },
    { id: "profile", label: "Profile & Alerts", icon: Bell },
  ] as const;

  const receipt = (a: Appointment) => download(`receipt-${a.ref}.txt`, [`Cheeky's Glam House — Receipt${a.demo ? " (DEMO / SIMULATED)" : ""}`, `Reference: ${a.ref}`, `Client: ${c.firstName} ${c.lastName}`, `Date: ${fmtDate(a.date)} ${fmtTime(a.startMin)}`, `Services: ${apptSummary(a, state)}`, `Subtotal: ${money(a.subtotal)}`, `Discount: ${money(a.discount)}`, `Tax: ${money(a.tax)}`, `Gratuity: ${money(a.gratuity)}`, `Total: ${money(a.total)}`, `Paid: ${money(a.paid)}`, `Balance: ${money(a.total - a.paid)}`].join("\n"));

  const rebook = (a: Appointment) => { setHandoff({ serviceIds: a.serviceIds, addOns: a.addOns, design: a.design }); router.push("/book"); };

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Welcome back</p>
          <h2 className="font-serif text-4xl">Hi, {c.firstName} <span className="font-script text-hot">xo</span></h2>
          {demo && <p className="mt-1"><DemoBadge>Demo portal · fictional data</DemoBadge></p>}
        </div>
        <div className="flex gap-2">
          <Link href="/book" className="btn-hot btn-sm">Book New Appointment</Link>
          <button onClick={signOut} className="btn-ghost-dark btn-sm"><LogOut className="h-4 w-4" /> Sign out</button>
        </div>
      </div>
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
        {tabs.map((t) => <button key={t.id} onClick={() => setTab(t.id)} className={clsx("chip shrink-0", tab === t.id ? "chip-on" : "chip-off")}><t.icon className="h-3.5 w-3.5" /> {t.label}</button>)}
      </div>
      {msg && <p className="mb-4 rounded-xl bg-blush/50 px-4 py-3 text-sm" role="status">{msg}</p>}

      {(tab === "upcoming" || tab === "past") && (
        <div className="space-y-4">
          {(tab === "upcoming" ? upcoming : past).length === 0 && <p className="card p-8 text-center text-luxe/60">{tab === "upcoming" ? "No upcoming appointments." : "No past appointments yet."}</p>}
          {(tab === "upcoming" ? upcoming : past).map((a) => (
            <div key={a.id} className="card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-serif text-2xl">{fmtDate(a.date, { weekday: "long", month: "long", day: "numeric" })} · {fmtTime(a.startMin)}</p>
                  <p className="text-sm text-luxe/65">{apptSummary(a, state)}</p>
                  <p className="mt-1 text-xs text-luxe/45">Ref {a.ref}</p>
                </div>
                <span className={clsx("rounded-full px-3 py-1 text-xs font-semibold capitalize", a.status === "confirmed" ? "bg-green-100 text-green-800" : a.status === "requested" ? "bg-champagne/30 text-[#7a5530]" : a.status === "cancelled" ? "bg-luxe/10 text-luxe/60" : "bg-blush text-hot")}>{a.status === "requested" ? "Awaiting approval" : a.status}</span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
                <span className="mr-auto text-luxe/70">Balance: <strong>{money(a.total - a.paid)}</strong>{a.quoteRequired && " + quote"}</span>
                {tab === "upcoming" ? (
                  <>
                    <button onClick={() => setResched(a)} className="btn-ghost-dark btn-sm"><CalendarClock className="h-4 w-4" /> Reschedule</button>
                    <button onClick={() => { if (confirm("Cancel this appointment? Deposits are nonrefundable per the booking policy.")) act(a, "cancel"); }} className="btn-ghost-dark btn-sm"><CalendarX className="h-4 w-4" /> Cancel</button>
                  </>
                ) : (
                  <button onClick={() => rebook(a)} className="btn-hot btn-sm"><RefreshCw className="h-4 w-4" /> Rebook</button>
                )}
              </div>
              {(a.inspirationImages?.length ?? 0) > 0 && (
                <div className="mt-4 flex gap-2">{a.inspirationImages!.map((src, i) => <Image key={i} src={src} alt="Your inspiration" width={56} height={56} unoptimized className="h-14 w-14 rounded-lg object-cover" />)}</div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "payments" && (
        <div className="card overflow-x-auto p-2">
          <table className="w-full min-w-[560px] text-sm">
            <thead><tr className="text-left text-xs uppercase tracking-wider text-luxe/50">{["Date", "Ref", "Total", "Paid", "Balance", ""].map((h) => <th key={h} className="px-4 py-3">{h}</th>)}</tr></thead>
            <tbody>
              {data.appointments.map((a) => (
                <tr key={a.id} className="border-t border-blush">
                  <td className="px-4 py-3">{fmtDate(a.date, { month: "short", day: "numeric", year: "numeric" })}</td>
                  <td className="px-4 py-3">{a.ref}</td>
                  <td className="px-4 py-3">{money(a.total)}</td>
                  <td className="px-4 py-3">{money(a.paid)}{a.payStatus === "simulated" && <span className="ml-1 text-[10px] text-luxe/50">(sim)</span>}</td>
                  <td className="px-4 py-3">{money(Math.max(0, a.total - a.paid))}</td>
                  <td className="px-4 py-3"><button onClick={() => receipt(a)} className="flex items-center gap-1 text-hot"><Download className="h-3.5 w-3.5" /> Receipt</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "designs" && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="card p-6">
            <h3 className="font-serif text-2xl">Saved Nail Designs</h3>
            {state.savedDesigns.length === 0 && <p className="mt-2 text-sm text-luxe/60">Save designs from <Link href="/design" className="text-hot underline">Design Your Dream Set</Link>.</p>}
            <ul className="mt-4 space-y-3">
              {state.savedDesigns.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 rounded-xl bg-blush/30 px-4 py-3 text-sm">
                  <span><SparkIcon className="mr-1 inline h-4 w-4 text-hot" />{d.label} · {d.finish}</span>
                  <span className="flex gap-2">
                    <button onClick={() => { setHandoff({ serviceIds: [d.serviceId], design: d }); router.push("/book"); }} className="text-hot">Book</button>
                    <button onClick={() => store.removeDesign(d.id)} className="text-luxe/50">Remove</button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="card p-6">
            <h3 className="font-serif text-2xl">Favorite Services</h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {state.services.filter((s) => s.enabled && s.category !== "packages").map((s) => {
                const fav = c.favorites?.includes(s.id);
                return <button key={s.id} onClick={() => demo && store.upsert("customers", { ...c, favorites: fav ? c.favorites!.filter((x) => x !== s.id) : [...(c.favorites ?? []), s.id] })} className={clsx("chip", fav ? "chip-on" : "chip-off")}><Heart className="h-3 w-3" />{s.name}</button>;
              })}
            </div>
            <h3 className="mt-8 font-serif text-2xl">Saved Inspiration</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {state.savedGallery.length === 0 && <p className="text-sm text-luxe/60">Tap ♡ on any <Link href="/gallery" className="text-hot underline">gallery</Link> photo.</p>}
              {state.gallery.filter((g) => state.savedGallery.includes(g.id)).map((g) => <Image key={g.id} src={g.src} alt={g.alt} width={72} height={72} className="h-[72px] w-[72px] rounded-xl object-cover" />)}
            </div>
            <h3 className="mt-8 font-serif text-2xl">Uploaded Photos</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {data.appointments.flatMap((a) => a.inspirationImages ?? []).map((src, i) => <Image key={i} src={src} alt="Uploaded inspiration" width={72} height={72} unoptimized className="h-[72px] w-[72px] rounded-xl object-cover" />)}
              {!data.appointments.some((a) => a.inspirationImages?.length) && <p className="text-sm text-luxe/60">No uploads yet.</p>}
            </div>
          </div>
        </div>
      )}

      {tab === "profile" && <Profile c={c} onSave={async (next) => { if (demo) await store.upsert("customers", next); else { await fetch("/api/portal", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "profile", profile: next }) }); await refresh(); } setMsg("Profile saved."); }} />}

      {resched && <Reschedule a={resched} onClose={() => setResched(null)} onPick={(date, startMin) => act(resched, "reschedule", { date, startMin })} />}
    </div>
  );
}

function Profile({ c, onSave }: { c: Customer; onSave: (c: Customer) => void }) {
  const [f, setF] = useState(c);
  return (
    <div className="card grid gap-4 p-6 sm:grid-cols-2">
      {(["firstName", "lastName", "phone"] as const).map((k) => (
        <div key={k}><label className="label" htmlFor={`p-${k}`}>{k === "firstName" ? "First name" : k === "lastName" ? "Last name" : "Phone"}</label><input id={`p-${k}`} className="input" value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></div>
      ))}
      <div><label className="label" htmlFor="p-pref">Preferred contact</label><select id="p-pref" className="input" value={f.contactPref} onChange={(e) => setF({ ...f, contactPref: e.target.value as Customer["contactPref"] })}>{["Text", "Call", "Email", "Instagram"].map((x) => <option key={x}>{x}</option>)}</select></div>
      <div className="space-y-3 text-sm sm:col-span-2">
        <label className="flex items-center gap-3"><input type="checkbox" className="accent-[#FF2585]" checked={f.emailOptIn ?? true} onChange={(e) => setF({ ...f, emailOptIn: e.target.checked })} /> Email reminders & receipts</label>
        <label className="flex items-center gap-3"><input type="checkbox" className="accent-[#FF2585]" checked={!!f.smsConsent} onChange={(e) => setF({ ...f, smsConsent: e.target.checked })} /> Text message reminders (reply STOP to opt out)</label>
      </div>
      <button onClick={() => onSave(f)} className="btn-hot sm:col-span-2">Save Changes</button>
    </div>
  );
}

function Reschedule({ a, onClose, onPick }: { a: Appointment; onClose: () => void; onPick: (d: string, t: number) => void }) {
  const { state } = useStore();
  const [date, setDate] = useState<string>();
  const others = state.appointments.filter((x) => x.id !== a.id);
  const slots = date ? getSlots(date, a.durationMin, state.settings, others) : [];
  const hoursAway = (laToUtc(a.date, a.startMin).getTime() - Date.now()) / 36e5;
  const late = hoursAway < 48;
  const extra = (a.rescheduleCount ?? 0) >= 1;
  return (
    <div className="fixed inset-0 z-[80] grid place-items-center bg-midnight/70 p-4" role="dialog" aria-modal="true" aria-label="Reschedule appointment">
      <div className="card max-h-[90vh] w-full max-w-2xl overflow-y-auto p-6">
        <div className="flex items-center justify-between"><h3 className="font-serif text-3xl">Reschedule</h3><button onClick={onClose} className="text-sm text-luxe/60">Close</button></div>
        {(late || extra) && <p className="mt-3 rounded-xl bg-champagne/20 px-4 py-3 text-xs text-[#7a5530]">{late ? "Your appointment is less than 48 hours away. " : ""}{extra ? "You've already used your one included reschedule — an additional 50% deposit applies. " : ""}Cindi will follow up per the booking policy.</p>}
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <MonthCalendar value={date} onChange={setDate} statusFor={(d) => (d > addDays(laNow().date, state.settings.maxAdvanceDays) ? "out-of-range" : dayStatus(d, a.durationMin, state.settings, others))} />
          <div className="grid max-h-80 grid-cols-3 content-start gap-2 overflow-y-auto">
            {!date && <p className="col-span-3 text-sm text-luxe/60">Pick a new date.</p>}
            {slots.map((t) => <button key={t} onClick={() => onPick(date!, t)} className="rounded-xl py-2.5 text-sm ring-1 ring-blush hover:bg-hot hover:text-white">{fmtTime(t)}</button>)}
          </div>
        </div>
      </div>
    </div>
  );
}
