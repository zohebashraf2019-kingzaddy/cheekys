import type { Metadata } from "next";
import { Gallery } from "@/components/sections/Gallery";
import { PageHero } from "@/components/PageHero";
export const metadata: Metadata = { title: "Gallery", description: "Real gel nail work by Cindi at Cheeky's Glam House — Spanish Springs, Sparks and Reno, NV." };
export default function Page() {
  return (<><PageHero eyebrow="Portfolio" title="My Work" sub="Tap any set to view it full screen, save it as inspiration or book the look." /><section className="bg-luxe py-16"><div className="container-x"><Gallery /></div></section></>);
}
