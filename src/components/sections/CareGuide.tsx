"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Lock } from "lucide-react";
import { useStore } from "@/lib/store";
import { Banner } from "@/components/Banner";
import { DemoBadge, Reveal, Sparkles } from "@/components/ui";

export function CareGuideView({ slug }: { slug: string }) {
  const { state, ready, demo } = useStore();
  const preview = useSearchParams().get("preview") === "1" && demo;
  const g = state.careGuides.find((x) => x.slug === slug);
  if (!ready) return <div className="min-h-[60vh] marble" />;
  const visible = g && (g.published && (!g.restricted || g.providerReviewed));
  if (!g || (!visible && !preview)) {
    return (
      <section className="marble grid min-h-[60vh] place-items-center px-6 text-center">
        <div>
          <Lock className="mx-auto h-8 w-8 text-rosegold" />
          <h1 className="mt-4 font-serif text-4xl text-ivory">This page isn&apos;t available</h1>
          <p className="mt-3 text-blush/70">Please contact Cindi with any questions about your service.</p>
          <Link href="/policies" className="btn-hot mt-8">View Policies & Care</Link>
        </div>
      </section>
    );
  }
  return (
    <>
      <section className="marble relative overflow-hidden pb-16 pt-10 sm:pt-14">
        <Sparkles />
        <div className="container-x">
          {!visible && <p className="mb-4 text-center"><DemoBadge>Unpublished preview — {g.restricted ? "requires qualified-provider review" : "not live"}</DemoBadge></p>}
          <Banner id={g.bannerId} priority className="max-w-5xl" />
          <h1 className="mt-12 text-center font-serif text-5xl text-ivory">{g.title}</h1>
          {g.intro && <p className="mx-auto mt-5 max-w-2xl text-center text-[15px] leading-relaxed text-blush/75">{g.intro}</p>}
        </div>
      </section>
      <section className="blush-bg py-20">
        <div className="container-x grid max-w-5xl gap-6 md:grid-cols-2">
          {g.sections.map((s, i) => (
            <Reveal key={s.heading} delay={i * 0.08} className="card p-8">
              <p className="eyebrow">Step {i + 1}</p>
              <h2 className="mt-2 font-serif text-3xl">{s.heading}</h2>
              <ul className="mt-5 space-y-3">
                {s.items.map((it) => <li key={it} className="flex gap-3 text-sm leading-relaxed text-luxe/75"><Check className="mt-0.5 h-4 w-4 shrink-0 text-hot" />{it}</li>)}
              </ul>
            </Reveal>
          ))}
        </div>
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          <Link href="/book" className="btn-hot">Book Your Appointment</Link>
          <Link href="/policies" className="btn-ghost-dark">Booking Policies</Link>
        </div>
      </section>
    </>
  );
}

export function CareLinks() {
  const { state } = useStore();
  const list = state.careGuides.filter((g) => g.published && (!g.restricted || g.providerReviewed));
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {list.map((g) => (
        <Link key={g.id} href={`/care/${g.slug}`} className="card group flex items-center justify-between p-6 transition hover:ring-hot">
          <span><span className="eyebrow">Care Guide</span><span className="mt-1 block font-serif text-2xl text-luxe">{g.title}</span></span>
          <span className="text-hot transition group-hover:translate-x-1">→</span>
        </Link>
      ))}
    </div>
  );
}
