import type { Metadata } from "next";
import { About } from "@/components/sections/About";
import { TrustStrip } from "@/components/sections/Hero";
import { Reviews } from "@/components/sections/Misc";
export const metadata: Metadata = { title: "About Cindi", description: "Meet Cindi Avelar — licensed nail technician and the artist behind Cheeky's Glam House in Spanish Springs, NV." };
export default function Page() { return (<><About /><TrustStrip /><Reviews /></>); }
