import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Bell, CircleCheck, MessageCircle, Rocket, Sparkles } from "lucide-react";
import type { Product } from "@/data/products";
import type { ProductContent } from "@/data/product-content";
import { site } from "@/lib/site";
import "./coming-soon.css";

/** Fixed star positions (percent of the hero), so the server and the browser render the same markup. */
const STARS = [
  [6, 14, 0], [14, 72, 1.1], [22, 34, 2.3], [31, 88, 0.6], [44, 8, 1.8], [52, 62, 2.9],
  [63, 22, 0.3], [71, 80, 1.5], [79, 44, 2.6], [88, 12, 0.9], [93, 66, 2], [38, 50, 3.1],
] as const;

type Props = { product: Product; content: ProductContent };

/**
 * Product page for an upcoming product (product.upcoming): an animated teaser instead of the
 * purchase page. Nothing can be bought here; visitors can ask to be told at launch.
 */
export function ComingSoon({ product: p, content: c }: Props) {
  const notifyHref = `/contact-us?product=${p.slug}&notify=launch`;
  const whatsappHref = `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hi, please tell me when ${p.name} launches.`)}`;
  const teasers = c.why.slice(0, 6);

  return (
    <div
      className="cs-page"
      style={{ background: `radial-gradient(120% 90% at 50% 0%, ${p.theme.to}55, transparent 60%), linear-gradient(160deg, ${p.theme.from}, #05030f 70%)`, ["--cs-to" as string]: p.theme.to }}
    >
      <div className="cs-aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="cs-grid" aria-hidden="true" />
      {STARS.map(([x, y, d], i) => (
        <span key={i} aria-hidden="true" className="cs-star" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }} />
      ))}

      <section className="container-x grid items-center gap-12 pt-12 pb-16 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16 lg:pt-20 lg:pb-24">
        <div className="cs-rise">
          <Link href="/products" className="flex w-fit items-center gap-1.5 text-sm font-medium text-white/70 hover:text-white">
            <ArrowLeft aria-hidden="true" className="size-4" /> All products
          </Link>

          <p className="mt-8 inline-flex items-center gap-2 rounded-full bg-amber-400 px-4 py-1.5 text-xs font-bold tracking-[.18em] text-ink uppercase shadow-lg shadow-amber-400/30">
            <span aria-hidden="true" className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-ink/60" />
              <span className="relative inline-flex size-2 rounded-full bg-ink" />
            </span>
            Upcoming Release
          </p>

          <h1 className="mt-6 text-5xl leading-[1.05] font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
            <span className="cs-shine">{p.name}</span>
            <span className="mt-3 block text-2xl leading-snug font-semibold text-white/90 sm:text-3xl">{p.tagline}</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-white/75 sm:text-lg sm:leading-8">{p.summary}</p>

          <ul className="mt-6 flex flex-wrap gap-2">
            {p.chips.map((chip) => (
              <li key={chip} className="cs-glass rounded-full px-3.5 py-1.5 text-[13px] font-medium text-white/90">
                {chip}
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href={notifyHref}
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[15px] font-semibold text-ink shadow-xl shadow-black/30 transition hover:-translate-y-0.5 hover:bg-amber-100"
            >
              <Bell aria-hidden="true" className="size-[18px]" /> Notify me at launch
            </Link>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="cs-glass inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/15"
            >
              <MessageCircle aria-hidden="true" className="size-[18px]" /> Ask on WhatsApp
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
        </div>

        {p.image && (
          <div className="cs-stage cs-rise px-2 sm:px-6" style={{ animationDelay: ".15s" }}>
            <span aria-hidden="true" className="cs-orbit cs-orbit--1">
              <i />
            </span>
            <span aria-hidden="true" className="cs-orbit cs-orbit--2">
              <i />
            </span>
            <div className="cs-banner">
              <Image
                src={p.image}
                alt={`${p.name} – ${p.tagline} (preview)`}
                width={923}
                height={470}
                quality={70}
                preload
                fetchPriority="high"
                sizes="(min-width: 1024px) 640px, 100vw"
              />
            </div>
          </div>
        )}
      </section>

      {teasers.length > 0 && (
        <section aria-labelledby="cs-teaser-title" className="container-x pb-16 lg:pb-20">
          <h2 id="cs-teaser-title" className="flex items-center justify-center gap-2 text-center text-2xl font-semibold sm:text-3xl">
            <Sparkles aria-hidden="true" className="size-6 text-amber-300" /> A first look at what&apos;s coming
          </h2>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {teasers.map((t, i) => (
              <li key={t.title} className="cs-glass cs-rise rounded-2xl p-6" style={{ animationDelay: `${0.25 + i * 0.08}s` }}>
                <CircleCheck aria-hidden="true" className="size-6 text-amber-300" />
                <h3 className="mt-3 text-lg font-semibold">{t.title}</h3>
                <p className="mt-2 text-sm leading-6 text-white/70">{t.text}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="container-x pb-20">
        <div className="cs-glass flex flex-col items-center gap-5 rounded-3xl px-6 py-10 text-center sm:px-12">
          <span aria-hidden="true" className="inline-flex size-14 items-center justify-center rounded-2xl bg-amber-400 text-ink shadow-lg shadow-amber-400/30">
            <Rocket className="size-7" />
          </span>
          <h2 className="text-2xl font-semibold sm:text-3xl">{p.name} is almost ready for launch</h2>
          <p className="max-w-2xl text-base leading-7 text-white/75">
            We&apos;re putting the finishing touches on {p.name}. Leave your details and we&apos;ll tell you the moment it
            goes live, or browse the products that are ready to launch today.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href={notifyHref} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[15px] font-semibold text-ink hover:bg-amber-100">
              <Bell aria-hidden="true" className="size-[18px]" /> Notify me at launch
            </Link>
            <Link href="/products" className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-[15px] font-semibold text-white hover:bg-white/10">
              Browse available products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
