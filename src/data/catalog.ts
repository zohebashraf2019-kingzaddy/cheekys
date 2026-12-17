/**
 * Service catalog — seeded from Cindi's published price list.
 * Every value here is editable from /admin → Services. In production the live
 * catalog is read from Supabase; this file is the default/seed.
 *
 * Durations marked `demoDuration: true` are placeholders for the prototype —
 * Cindi must confirm real appointment lengths.
 */

export type CategoryId =
  | "manicures"
  | "pedicures"
  | "enhancements"
  | "addons"
  | "toothgems"
  | "packages"
  | "specials";

export const categories: { id: CategoryId | "all"; label: string }[] = [
  { id: "all", label: "All Services" },
  { id: "manicures", label: "Manicures" },
  { id: "pedicures", label: "Pedicures" },
  { id: "enhancements", label: "Nail Enhancements" },
  { id: "addons", label: "Nail Art & Add-Ons" },
  { id: "toothgems", label: "Tooth Gems" },
  { id: "packages", label: "Packages" },
  { id: "specials", label: "Specials" },
];

export type Service = {
  id: string;
  category: CategoryId;
  name: string;
  description: string;
  details: string;
  /** null = "Contact for Pricing" / quote required */
  price: number | null;
  startingAt?: boolean;
  durationMin: number;
  demoDuration?: boolean;
  image: string;
  enabled: boolean;
  /** Owner must confirm before publishing */
  needsConfirmation?: string;
  /** For packages: ids of the bundled services */
  includes?: string[];
  /** Set only when the owner configures a package price (e.g. from her price list) */
  packagePrice?: number | null;
  source?: "price-list" | "suggested";
};

export type AddOn = {
  id: string;
  name: string;
  price: number | null;
  unit?: "per nail" | "each";
  durationMin: number;
  enabled: boolean;
  approved: boolean;
  source: "price-list" | "suggested";
};

const IMG = {
  burgundy: "/images/work-burgundy-gel.jpg",
  champagne: "/images/work-champagne-glitter.jpg",
  bow: "/images/work-bow-accent.jpg",
  almond: "/images/work-rose-glitter-almond.jpg",
  coffin: "/images/work-rose-glitter-almond.jpg",
  crystal: "/images/work-bow-accent.jpg",
  pedi: "/images/banners/service-menu.webp",
  badge: "/images/banners/tooth-gems.webp",
};

export const services: Service[] = [
  // MANICURES
  {
    id: "classic-manicure", category: "manicures", name: "Classic Manicure", price: 30, durationMin: 45, demoDuration: true,
    description: "A timeless manicure featuring nail shaping, grooming, and a polished finish.",
    details: "Includes nail shaping, cuticle grooming and a clean polished finish. Perfect for a fresh, put-together look.",
    image: IMG.champagne, enabled: true, source: "price-list",
  },
  {
    id: "gel-manicure", category: "manicures", name: "Gel Manicure", price: 35, durationMin: 60, demoDuration: true,
    description: "A beautiful gel manicure with a smooth, glossy finish and your choice of color.",
    details: "Shaping, cuticle care and a cured gel color for a long-lasting, high-shine finish. Choose any color from the collection.",
    image: IMG.burgundy, enabled: true, source: "price-list",
  },
  {
    id: "french-manicure", category: "manicures", name: "French Manicure", price: 40, durationMin: 60, demoDuration: true,
    description: "A sophisticated manicure featuring the timeless French tip design.",
    details: "A clean, elegant French tip finish — classic white or ask about a custom tip color.",
    image: IMG.crystal, enabled: true, source: "price-list",
  },
  {
    id: "deluxe-spa-manicure", category: "manicures", name: "Deluxe Spa Manicure", price: 45, durationMin: 75, demoDuration: true,
    description: "A relaxing manicure experience with additional pampering and a beautiful finish.",
    details: "Everything in a manicure plus extra pampering time for your hands. Ask Cindi about what's included in the current spa ritual.",
    image: IMG.bow, enabled: true, source: "price-list",
  },
  // PEDICURES
  {
    id: "classic-pedicure", category: "pedicures", name: "Classic Pedicure", price: 35, durationMin: 45, demoDuration: true,
    description: "Essential foot and toenail grooming with a polished finish.",
    details: "Toenail shaping, grooming and a polished finish for clean, pretty toes.",
    image: IMG.pedi, enabled: true, source: "price-list",
  },
  {
    id: "gel-pedicure", category: "pedicures", name: "Gel Pedicure", price: 45, durationMin: 60, demoDuration: true,
    description: "A professional pedicure finished with your preferred gel color.",
    details: "A full pedicure finished in cured gel for a glossy, chip-resistant look.",
    image: IMG.pedi, enabled: true, source: "price-list",
  },
  {
    id: "spa-pedicure", category: "pedicures", name: "Spa Pedicure", price: 55, durationMin: 75, demoDuration: true,
    description: "An elevated pedicure experience designed for relaxation and pampering.",
    details: "A slower, more indulgent pedicure for when you need real me-time.",
    image: IMG.pedi, enabled: true, source: "price-list",
  },
  // ENHANCEMENTS
  {
    id: "gel-x", category: "enhancements", name: "Gel-X Extensions", price: 55, startingAt: true, durationMin: 105, demoDuration: true,
    description: "Gel nail extensions designed to complement your preferred length, shape, and style.",
    details: "Soft-gel extensions sized and shaped to you. Final price depends on length and design — Cindi will confirm.",
    image: IMG.coffin, enabled: true, source: "price-list",
  },
  {
    id: "hard-gel-full-set", category: "enhancements", name: "Hard Gel Full Set", price: 55, durationMin: 105, demoDuration: true,
    description: "A structured gel nail enhancement with a customized finish.",
    details: "A strong, structured hard-gel set built and shaped to your preferred length and style.",
    image: IMG.crystal, enabled: true, source: "price-list",
  },
  {
    id: "builder-gel", category: "enhancements", name: "Builder Gel", price: 50, durationMin: 75, demoDuration: true,
    description: "Strength and structure for your natural nails with a flawless gel overlay.",
    details: "A builder-gel overlay that adds strength to natural nails while keeping them looking natural.",
    image: IMG.almond, enabled: true, source: "price-list",
  },
  {
    id: "full-set-fill", category: "enhancements", name: "Full Set Fill", price: 45, durationMin: 75, demoDuration: true,
    description: "Maintenance for an existing compatible nail enhancement set.",
    details: "Rebalance and refresh your current compatible gel set. Sets from other technicians may need a consult.",
    image: IMG.coffin, enabled: true, source: "price-list",
    needsConfirmation: "Confirm fill price with Cindi (partially cropped in one screenshot; $45 shown on full price list).",
  },
  // TOOTH GEMS
  {
    id: "tooth-gem-single", category: "toothgems", name: "Single Tooth Gem", price: null, durationMin: 30, demoDuration: true,
    description: "One sparkling gem for a subtle, glamorous smile.",
    details: "A single crystal placed on the tooth of your choice. Contact Cindi for current pricing and availability.",
    image: IMG.badge, enabled: true, source: "suggested",
  },
  {
    id: "tooth-gem-multiple", category: "toothgems", name: "Multiple Tooth Gems", price: null, durationMin: 45, demoDuration: true,
    description: "A few gems placed to frame your smile.",
    details: "Two or more gems in a placement you choose together with Cindi.",
    image: IMG.badge, enabled: true, source: "suggested",
  },
  {
    id: "tooth-gem-custom", category: "toothgems", name: "Custom Tooth Gem Design", price: null, durationMin: 60, demoDuration: true,
    description: "A one-of-a-kind gem design made for your smile.",
    details: "Bring your inspiration — Cindi will design a custom layout with you.",
    image: IMG.badge, enabled: true, source: "suggested",
  },
  {
    id: "tooth-gem-crystal", category: "toothgems", name: "Crystal Tooth Gem Design", price: null, durationMin: 45, demoDuration: true,
    description: "A crystal-cluster design with maximum sparkle.",
    details: "Clustered crystals for a statement smile. Pricing confirmed at consultation.",
    image: IMG.badge, enabled: true, source: "suggested",
  },
  // PACKAGES — from her price list
  {
    id: "pkg-pedi-mani", category: "packages", name: "Pedicure + Manicure", price: null, packagePrice: 55, durationMin: 90, demoDuration: true,
    description: "Hands and toes, done together — from Cindi's current price list.",
    details: "A manicure and pedicure in one visit at the combo price shown on Cindi's price list.",
    includes: ["classic-manicure", "classic-pedicure"], image: IMG.pedi, enabled: true, source: "price-list",
    needsConfirmation: "Confirm which manicure/pedicure tiers this combo includes.",
  },
  {
    id: "pkg-pedi-gel-mani", category: "packages", name: "Pedicure + Gel Manicure", price: null, packagePrice: 65, durationMin: 105, demoDuration: true,
    description: "A pedicure with a long-lasting gel manicure — from Cindi's current price list.",
    details: "Pedicure plus a glossy gel manicure in one visit at the combo price shown on Cindi's price list.",
    includes: ["gel-manicure", "classic-pedicure"], image: IMG.burgundy, enabled: true, source: "price-list",
    needsConfirmation: "Confirm which pedicure tier this combo includes.",
  },
  // PACKAGES — suggested combos (regular combined price, no discount)
  {
    id: "pkg-gel-gel", category: "packages", name: "Gel Manicure + Gel Pedicure", price: null, durationMin: 120, demoDuration: true,
    description: "Matching gel color on hands and toes.", details: "Suggested combination at the regular combined price.",
    includes: ["gel-manicure", "gel-pedicure"], image: IMG.burgundy, enabled: true, source: "suggested",
  },
  {
    id: "pkg-deluxe", category: "packages", name: "Deluxe Spa Manicure + Spa Pedicure", price: null, durationMin: 150, demoDuration: true,
    description: "The full pampering experience.", details: "Suggested combination at the regular combined price.",
    includes: ["deluxe-spa-manicure", "spa-pedicure"], image: IMG.bow, enabled: true, source: "suggested",
  },
  {
    id: "pkg-gelx-pedi", category: "packages", name: "Gel-X Extensions + Gel Pedicure", price: null, durationMin: 165, demoDuration: true,
    description: "Fresh length plus glossy toes.", details: "Suggested combination at the regular combined price (Gel-X starts at $55).",
    includes: ["gel-x", "gel-pedicure"], image: IMG.coffin, enabled: true, source: "suggested",
  },
];

/**
 * Previously advertised treatments — kept DISABLED and UNPUBLISHED until Cindi
 * confirms current availability, credentials and any legal/medical requirements.
 * They are visible only inside the admin dashboard as locked items.
 */
export const restrictedServices = [
  { id: "lip-enhancement", name: "Lip Enhancement", note: "Disabled — requires owner confirmation of availability, credentials and Nevada requirements." },
  { id: "fat-dissolve", name: "Fat-Dissolving Treatment", note: "Disabled — requires owner confirmation of availability, credentials and Nevada requirements." },
];

export const addOns: AddOn[] = [
  // From Cindi's price list
  { id: "nail-art", name: "Nail Art", price: 5, unit: "per nail", durationMin: 5, enabled: true, approved: true, source: "price-list" },
  { id: "nail-repair", name: "Nail Repair", price: 7, unit: "per nail", durationMin: 10, enabled: true, approved: true, source: "price-list" },
  { id: "soak-off", name: "Soak Off / Gel Removal", price: 25, unit: "each", durationMin: 20, enabled: true, approved: true, source: "price-list" },
  { id: "polish-change", name: "Nail Polish Change", price: 12, unit: "each", durationMin: 20, enabled: true, approved: true, source: "price-list" },
  // Suggested — require owner approval + price before publishing
  { id: "rhinestones", name: "Rhinestones & Crystals", price: null, durationMin: 15, enabled: true, approved: false, source: "suggested" },
  { id: "chrome", name: "Chrome Finish", price: null, durationMin: 10, enabled: true, approved: false, source: "suggested" },
  { id: "glitter", name: "Glitter Finish", price: null, durationMin: 10, enabled: true, approved: false, source: "suggested" },
  { id: "3d-art", name: "3D Nail Art", price: null, durationMin: 20, enabled: true, approved: false, source: "suggested" },
  { id: "charms", name: "Nail Charms", price: null, durationMin: 10, enabled: true, approved: false, source: "suggested" },
  { id: "extra-length", name: "Additional Length", price: null, durationMin: 15, enabled: true, approved: false, source: "suggested" },
  { id: "detailed-french", name: "Detailed French Tips", price: null, durationMin: 15, enabled: true, approved: false, source: "suggested" },
];

export function serviceById(list: Service[], id: string) {
  return list.find((s) => s.id === id);
}

/** Regular combined price of a package's included services (no discount). */
export function packageRegularPrice(list: Service[], pkg: Service): { total: number; startingAt: boolean } | null {
  if (!pkg.includes) return null;
  let total = 0;
  let startingAt = false;
  for (const id of pkg.includes) {
    const s = serviceById(list, id);
    if (!s || s.price == null) return null;
    total += s.price;
    if (s.startingAt) startingAt = true;
  }
  return { total, startingAt };
}

/** The price a customer actually pays for a service (packagePrice wins if configured). */
export function effectivePrice(list: Service[], s: Service): { amount: number | null; startingAt: boolean } {
  if (s.category === "packages") {
    if (s.packagePrice != null) return { amount: s.packagePrice, startingAt: false };
    const r = packageRegularPrice(list, s);
    return r ? { amount: r.total, startingAt: r.startingAt } : { amount: null, startingAt: false };
  }
  return { amount: s.price, startingAt: !!s.startingAt };
}

export function priceLabel(list: Service[], s: Service) {
  const p = effectivePrice(list, s);
  if (p.amount == null) return "Contact for Pricing";
  return `${p.startingAt ? "From " : ""}$${p.amount}${p.startingAt ? "+" : ""}`;
}

export function durationLabel(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (!h) return `${m} min`;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}
