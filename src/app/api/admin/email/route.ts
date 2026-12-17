import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, supabaseConfigured } from "@/lib/supabase-server";
import { sendMail } from "@/lib/server/mail";
import type { EmailTemplate } from "@/lib/emails";

const Body = z.object({ to: z.string().email(), template: z.string(), data: z.record(z.string()).default({}) });

export async function POST(req: Request) {
  if (!supabaseConfigured()) return NextResponse.json({ error: "Demo mode" }, { status: 503 });
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });
  await sendMail(p.data.to, p.data.template as EmailTemplate, p.data.data);
  return NextResponse.json({ ok: true });
}
