import type { MetadataRoute } from "next";
import { business } from "@/config/business";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/about", "/services", "/design", "/gallery", "/specials", "/policies", "/contact", "/book", "/privacy", "/terms", "/accessibility"];
  return pages.map((p) => ({ url: `${business.siteUrl}${p}`, lastModified: new Date(), changeFrequency: p === "" ? "weekly" : "monthly", priority: p === "" ? 1 : p === "/book" || p === "/services" ? 0.9 : 0.6 }));
}
