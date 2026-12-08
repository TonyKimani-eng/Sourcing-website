import { BadgePercent, Headset, MessageSquareText, PackageCheck, Route, ShieldCheck } from "lucide-react";
import { Container } from "@/components/Container";
import { SectionHeader } from "@/components/SectionHeader";
import { siteContent } from "@/data/site";

const reasonIcons = [ShieldCheck, BadgePercent, MessageSquareText, Headset, PackageCheck, Route];

export function WhyChooseUs() {
  return (
    <section className="relative overflow-hidden bg-navy-950 py-20 text-white sm:py-28">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(217,169,45,0.18),transparent_28rem),radial-gradient(circle_at_80%_80%,rgba(17,169,157,0.16),transparent_30rem)]" />
      <svg className="absolute inset-x-0 bottom-0 h-40 w-full opacity-20" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
        <path className="route-dash" d="M0 120 C 300 20, 500 160, 800 70 S 1100 40, 1200 90" fill="none" stroke="#f5c85f" strokeWidth="2" />
      </svg>
      <Container>
        <div className="relative grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <SectionHeader
            eyebrow="Why choose us"
            title="Built for trust, speed, and clear communication"
            description="From supplier checks to freight updates, Teekay helps reduce uncertainty when importing from China."
            inverse
            align="left"
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {siteContent.reasons.map((reason, index) => {
              const Icon = reasonIcons[index] ?? ShieldCheck;
              return (
                <div
                  data-reveal
                  style={{ ["--reveal-delay" as string]: `${index * 70}ms` }}
                  className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.07] p-5 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-gold-400/40 hover:bg-white/[0.12]"
                  key={reason}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-400 text-navy-950 transition group-hover:bg-ember-500 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <p className="font-bold text-white/90">{reason}</p>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
