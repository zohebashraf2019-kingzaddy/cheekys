import type { Metadata } from "next";
import { Specials } from "@/components/sections/Misc";
export const metadata: Metadata = { title: "Specials", description: "Current specials and promotions at Cheeky's Glam House." };
export default function Page() { return <Specials />; }
