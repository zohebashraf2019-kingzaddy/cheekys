import { Suspense } from "react";
import type { Metadata } from "next";
import { careGuides } from "@/data/content";
import { CareGuideView } from "@/components/sections/CareGuide";

export function generateStaticParams() {
  return careGuides.map((g) => ({ slug: g.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = careGuides.find((x) => x.slug === slug);
  const restricted = !g || g.restricted || !g.published;
  return { title: g?.title ?? "Care", robots: restricted ? { index: false, follow: false } : undefined };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <Suspense><CareGuideView slug={slug} /></Suspense>;
}
