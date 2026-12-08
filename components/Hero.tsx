import Image from "next/image";
import { CheckCircle2 } from "lucide-react";
import { Container } from "@/components/Container";
import { CountUp } from "@/components/CountUp";
import { HeroActions } from "@/components/HeroActions";
import { assetPath } from "@/data/paths";
import { siteContent } from "@/data/site";

export function Hero() {
  const { hero, stats, highlights } = siteContent;

  return (
    <section id="top" className="relative isolate overflow-hidden bg-navy-950 text-white">
      <Image
        src={assetPath("/hero-logistics-bg.jpg")}
        alt=""
        fill
        priority
        sizes="100vw"
        className="absolute inset-0 -z-20 object-cover object-[62%_center]"
      />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(2,11,20,0.96)_0%,rgba(3,20,38,0.88)_38%,rgba(3,20,38,0.52)_66%,rgba(3,20,38,0.28)_100%)]" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_18%_22%,rgba(255,74,28,0.16),transparent_28rem),radial-gradient(circle_at_78%_30%,rgba(245,200,95,0.10),transparent_30rem)]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-36 bg-gradient-to-t from-[#f8fbff] to-transparent" />

      <Container className="pb-24 pt-28 sm:pb-20 sm:pt-36 lg:pb-24 lg:pt-44">
        <div className="max-w-3xl">
          <p
            data-reveal
            className="inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-gold-400 backdrop-blur sm:text-xs"
          >
            <span className="h-2 w-2 rounded-full bg-ember-500" />
            {hero.eyebrow}
          </p>
          <h1
            data-reveal
            style={{ ["--reveal-delay" as string]: "80ms" }}
            className="mt-5 max-w-4xl text-[2.3rem] font-extrabold leading-[1.05] tracking-tight text-white sm:mt-6 sm:text-6xl lg:text-7xl"
          >
            {hero.headline}
          </h1>
          <p
            data-reveal
            style={{ ["--reveal-delay" as string]: "160ms" }}
            className="mt-5 max-w-2xl text-base font-medium leading-7 text-white/[0.78] sm:mt-6 sm:text-xl sm:leading-8"
          >
            {hero.subheadline}
          </p>
          <div data-reveal style={{ ["--reveal-delay" as string]: "240ms" }}>
            <HeroActions primary={hero.primaryCta} secondary={hero.secondaryCta} />
          </div>
          <ul
            data-reveal
            style={{ ["--reveal-delay" as string]: "320ms" }}
            className="mt-7 flex flex-wrap gap-x-5 gap-y-2"
          >
            {highlights.map((item) => (
              <li className="inline-flex items-center gap-2 text-sm font-bold text-white/85" key={item}>
                <CheckCircle2 className="h-4 w-4 text-teal-400" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-14 grid grid-cols-2 gap-3 sm:mt-16 lg:grid-cols-5">
          {stats.map((stat, index) => (
            <div
              data-reveal
              style={{ ["--reveal-delay" as string]: `${index * 70}ms` }}
              className={`relative min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-white p-4 shadow-soft transition hover:-translate-y-1 sm:p-5 ${
                index === stats.length - 1 ? "col-span-2 lg:col-span-1" : ""
              }`}
              key={stat.label}
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-ember-500 to-gold-400" />
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{stat.label}</p>
              <p className="mt-2 text-xl font-extrabold leading-tight text-navy-950 sm:text-2xl">
                <CountUp value={stat.value} />
              </p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
