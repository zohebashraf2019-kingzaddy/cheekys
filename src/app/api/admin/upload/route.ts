import { NextResponse } from "next/server";
import { requireAdmin, supabaseAdmin, supabaseConfigured } from "@/lib/supabase-server";

/** Owner uploads for public site images (gallery, banners, service photos) → public "site-media" bucket. */
export async function POST(req: Request) {
  if (!supabaseConfigured()) return NextResponse.json({ error: "Demo mode" }, { status: 503 });
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const f = (await req.formData()).get("file");
  if (!(f instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });
  if (!/^image\/(png|jpe?g|webp|avif)$/.test(f.type)) return NextResponse.json({ error: "Use a PNG, JPG, WebP or AVIF image." }, { status: 400 });
  if (f.size > 10 * 1024 * 1024) return NextResponse.json({ error: "Max 10 MB." }, { status: 400 });
  const ext = f.type.split("/")[1].replace("jpeg", "jpg");
  const path = `uploads/${crypto.randomUUID()}.${ext}`;
  const sb = supabaseAdmin();
  const { error } = await sb.storage.from("site-media").upload(path, Buffer.from(await f.arrayBuffer()), { contentType: f.type });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ url: sb.storage.from("site-media").getPublicUrl(path).data.publicUrl });
}
