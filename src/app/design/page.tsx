import type { Metadata } from "next";
import { Designer } from "@/components/designer/Designer";
import { PageHero } from "@/components/PageHero";
export const metadata: Metadata = { title: "Design Your Dream Set", description: "Design your nails — shape, length, color, finish and art — preview them live and book with Cindi." };
export default function Page() {
  return (<><PageHero eyebrow="Interactive Nail Designer" script="Design Your" title="Dream Set" sub="Your design preview is for inspiration. Final pricing and design availability will be confirmed by Cindi." /><section className="marble py-16"><div className="container-x"><Designer /></div></section></>);
}
