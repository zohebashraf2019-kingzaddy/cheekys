import { NextResponse } from "next/server";
import { supabaseUser } from "@/lib/supabase-server";

/** Magic-link landing: exchanges the auth code for a session cookie. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const next = url.searchParams.get("next") || "/appointments";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/appointments";
  if (code) {
    const sb = await supabaseUser();
    await sb.auth.exchangeCodeForSession(code);
  }
  return NextResponse.redirect(new URL(safeNext, url.origin));
}
