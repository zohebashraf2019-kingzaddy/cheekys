import { Sparkles } from "@/components/ui";

export function PageHero({ eyebrow, title, script, sub }: { eyebrow: string; title: string; script?: string; sub?: string }) {
  return (
    <section className="marble relative overflow-hidden py-20 text-center sm:py-24">
      <Sparkles />
      <div className="container-x relative">
        <p className="eyebrow">{eyebrow}</p>
        {script && <p className="mt-2 font-script text-5xl text-neon neon-text">{script}</p>}
        <h1 className="mt-2 font-serif text-5xl font-medium text-ivory sm:text-6xl">{title}</h1>
        <div className="rose-line mx-auto mt-5" />
        {sub && <p className="mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-blush/75">{sub}</p>}
      </div>
    </section>
  );
}
