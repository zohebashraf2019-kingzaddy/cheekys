import "server-only";
import { supabaseAdmin } from "@/lib/supabase-server";
import { initialState } from "@/lib/seed";
import type { Appointment, Customer, Settings, StoreState } from "@/lib/types";

/**
 * Every table stores the full object in `data jsonb`, plus typed columns used for
 * querying, uniqueness and the double-booking exclusion constraint (see supabase/schema.sql).
 */
export const TABLES = {
  services: "services",
  addOns: "add_ons",
  promotions: "promotions",
  gallery: "gallery_images",
  reviews: "reviews",
  policies: "policies",
  banners: "banners",
  careGuides: "care_guides",
  customers: "customers",
  appointments: "appointments",
  inquiries: "contact_inquiries",
} as const;
export type TableKey = keyof typeof TABLES;

type AnyRow = { id: string } & Record<string, unknown>;

/** Typed columns extracted from each object on write. */
function columns(table: TableKey, o: AnyRow, settings?: Settings): Record<string, unknown> {
  switch (table) {
    case "services": return { category: o.category, enabled: o.enabled };
    case "addOns": return { enabled: o.enabled, approved: o.approved };
    case "promotions": return { code: (o.code as string) || null, active: o.active };
    case "gallery": return { published: o.published };
    case "reviews": return { approved: o.approved };
    case "careGuides": return { slug: o.slug, published: !!o.published && (!o.restricted || !!o.providerReviewed) };
    case "customers": return { email: String(o.email).toLowerCase() };
    case "appointments": {
      const a = o as unknown as Appointment;
      const buffer = settings?.bufferMin ?? 0;
      return { ref: a.ref, customer_id: a.customerId, date: a.date, start_min: a.startMin, duration_min: a.durationMin, status: a.status, manage_token: a.manageToken, span: `[${a.startMin},${a.startMin + a.durationMin + buffer})` };
    }
    case "inquiries": return { handled: o.handled };
    default: return {};
  }
}

export async function listTable<T>(table: TableKey): Promise<T[]> {
  const sb = supabaseAdmin();
  const { data, error } = await sb.from(TABLES[table]).select("id,data").order("sort", { ascending: true }).order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => ({ ...(r.data as object), id: r.id }) as T);
}

export async function upsertRow(table: TableKey, o: AnyRow) {
  const settings = table === "appointments" ? await getSettings() : undefined;
  const sb = supabaseAdmin();
  const { error } = await sb.from(TABLES[table]).upsert({ id: o.id, data: o, ...columns(table, o, settings) });
  if (error) {
    if (error.code === "23P01") throw new Error("That time overlaps another appointment.");
    if (error.code === "23505") throw new Error("Duplicate entry.");
    throw new Error(error.message);
  }
}

export async function deleteRow(table: TableKey, id: string) {
  const { error } = await supabaseAdmin().from(TABLES[table]).delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function getSettings(): Promise<Settings> {
  const { data } = await supabaseAdmin().from("business_settings").select("data").eq("id", "main").maybeSingle();
  return { ...initialState(false).settings, ...((data?.data as Partial<Settings>) ?? {}) };
}

export async function saveSettings(patch: Partial<Settings>) {
  const next = { ...(await getSettings()), ...patch };
  const sb = supabaseAdmin();
  const { error } = await sb.from("business_settings").upsert({ id: "main", data: next });
  if (error) throw new Error(error.message);
  // Mirror into normalized availability + blocked_dates tables
  await sb.from("availability").upsert(Object.entries(next.hours).map(([wd, h]) => ({ weekday: Number(wd), open: h.open, start_time: h.start, end_time: h.end, break_start: h.breakStart ?? null, break_end: h.breakEnd ?? null })));
  await sb.from("blocked_dates").delete().neq("date", "1900-01-01");
  if (next.blockedDates.length) await sb.from("blocked_dates").insert(next.blockedDates.map((b) => ({ date: b.date, reason: b.reason })));
  return next;
}

/** Content with defaults when a table is still empty (first deploy before seeding). */
export async function loadContent(): Promise<Partial<StoreState>> {
  const seed = initialState(false);
  const [services, addOns, promotions, gallery, reviews, policies, banners, careGuides, settings] = await Promise.all([
    listTable<StoreState["services"][number]>("services"),
    listTable<StoreState["addOns"][number]>("addOns"),
    listTable<StoreState["promotions"][number]>("promotions"),
    listTable<StoreState["gallery"][number]>("gallery"),
    listTable<StoreState["reviews"][number]>("reviews"),
    listTable<StoreState["policies"][number]>("policies"),
    listTable<StoreState["banners"][number]>("banners"),
    listTable<StoreState["careGuides"][number]>("careGuides"),
    getSettings(),
  ]);
  return {
    services: services.length ? services : seed.services,
    addOns: addOns.length ? addOns : seed.addOns,
    promotions,
    gallery: gallery.length ? gallery : seed.gallery,
    reviews,
    policies: policies.length ? policies : seed.policies,
    banners: banners.length ? banners : seed.banners,
    careGuides: careGuides.length ? careGuides : seed.careGuides,
    settings,
  };
}

export async function findCustomerByEmail(email: string) {
  const { data } = await supabaseAdmin().from("customers").select("id,data").eq("email", email.toLowerCase()).maybeSingle();
  return data ? ({ ...(data.data as object), id: data.id } as Customer) : null;
}

export async function appointmentsFor(customerId: string) {
  const { data } = await supabaseAdmin().from("appointments").select("id,data").eq("customer_id", customerId).order("date");
  return (data ?? []).map((r) => ({ ...(r.data as object), id: r.id }) as Appointment);
}

/** Upload a data-URL image to the private bucket and return its storage path. */
export async function storeDataUrl(dataUrl: string, folder: string) {
  const m = /^data:(image\/(png|jpe?g|webp));base64,(.+)$/.exec(dataUrl);
  if (!m) return null;
  const buf = Buffer.from(m[3], "base64");
  if (buf.length > 8 * 1024 * 1024) return null;
  const path = `${folder}/${crypto.randomUUID()}.${m[2] === "png" ? "png" : m[2] === "webp" ? "webp" : "jpg"}`;
  const { error } = await supabaseAdmin().storage.from("private-uploads").upload(path, buf, { contentType: m[1] });
  return error ? null : path;
}

export async function signedUrl(path: string) {
  if (path.startsWith("data:") || path.startsWith("http") || path.startsWith("/")) return path;
  const { data } = await supabaseAdmin().storage.from("private-uploads").createSignedUrl(path, 60 * 60);
  return data?.signedUrl ?? "";
}
