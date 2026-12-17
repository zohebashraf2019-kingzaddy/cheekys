import { Suspense } from "react";
import type { Metadata } from "next";
import { Portal } from "@/components/portal/Portal";
import { PageHero } from "@/components/PageHero";
export const metadata: Metadata = { title: "My Appointments", robots: { index: false } };
export default function Page() {
  return (<><PageHero eyebrow="Client Portal" title="My Appointments" /><section className="blush-bg min-h-[50vh] py-16"><div className="container-x"><Suspense><Portal /></Suspense></div></section></>);
}
