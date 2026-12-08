import { Boxes, Plane, Search, Ship, type LucideIcon } from "lucide-react";
import { Container } from "@/components/Container";
import { IconBadge } from "@/components/IconBadge";
import { SectionHeader } from "@/components/SectionHeader";
import { siteContent } from "@/data/site";

const serviceIcons: Record<string, LucideIcon> = {
  AF: Plane,
  SF: Ship,
  PS: Search,
  CC: Boxes
};

export function Services() {
  return (
    <section id="services" className="bg-white py-20 sm:py-28">
      <Container>
        <SectionHeader
          eyebrow="Services"
          title="Freight and sourcing support for personal and business imports"
          description="Choose the support you need, from a single product search to consolidated cargo movement."
        />
        <div className="grid gap-5 md:grid-cols-2">
          {siteContent.services.map((service, index) => {
            const Icon = serviceIcons[service.icon] ?? Boxes;
            return (
              <article
                data-reveal
                style={{ ["--reveal-delay" as string]: `${(index % 2) * 100}ms` }}
                className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-7 shadow-soft transition duration-300 hover:-translate-y-1.5 hover:border-ember-500/30 hover:shadow-[0_24px_60px_rgba(3,20,38,0.14)]"
                key={service.title}
              >
                <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-ember-500/[0.06] transition duration-500 group-hover:scale-150" />
                <Icon className="absolute -bottom-6 -right-4 h-36 w-36 text-slate-100 transition duration-500 group-hover:-rotate-6 group-hover:text-teal-50" aria-hidden="true" />
                <div className="relative">
                  <IconBadge className="transition duration-300 group-hover:bg-ember-500 group-hover:text-white group-hover:ring-ember-500">
                    <Icon />
                  </IconBadge>
                  <h3 className="mt-6 text-2xl font-extrabold text-navy-950">{service.title}</h3>
                  <p className="mt-3 max-w-xl leading-7 text-slate-600">{service.description}</p>
                </div>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
