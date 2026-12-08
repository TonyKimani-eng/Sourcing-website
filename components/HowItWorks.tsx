import { Link2, MapPinned, ShieldCheck, Ship } from "lucide-react";
import { Container } from "@/components/Container";
import { SectionHeader } from "@/components/SectionHeader";
import { siteContent } from "@/data/site";

const stepIcons = [Link2, ShieldCheck, Ship, MapPinned];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-[#f8fbff] py-20 sm:py-28">
      <Container>
        <SectionHeader
          eyebrow="How it works"
          title="A simple import process from product link to delivery"
          description="Teekay keeps each step clear so you always know what is happening with your order."
        />
        <div className="relative grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <div className="absolute left-[12%] right-[12%] top-[3.25rem] hidden h-0.5 bg-[repeating-linear-gradient(90deg,#11a99d_0_10px,transparent_10px_18px)] opacity-40 lg:block" />
          {siteContent.howItWorks.map((step, index) => {
            const Icon = stepIcons[index] ?? Link2;
            return (
              <article
                data-reveal
                style={{ ["--reveal-delay" as string]: `${index * 100}ms` }}
                className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-soft ring-1 ring-slate-100 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_60px_rgba(3,20,38,0.14)]"
                key={step.title}
              >
                <div className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-ember-500 to-gold-400 transition duration-500 group-hover:scale-x-100" />
                <div className="flex items-center justify-between">
                  <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-950 text-gold-400 transition duration-300 group-hover:bg-ember-500 group-hover:text-white">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-5xl font-extrabold text-slate-100 transition group-hover:text-gold-400/30">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-6 text-xl font-extrabold text-navy-950">{step.title}</h3>
                {index === 1 ? (
                  <p className="mt-3 leading-7 text-slate-600">
                    We source, verify the supplier, and prepare a clear quote. A{" "}
                    <a
                      href="#sourcing-fee"
                      className="font-bold text-teal-600 underline decoration-teal-500 decoration-2 underline-offset-4 transition hover:text-ember-500"
                    >
                      sourcing fee
                    </a>{" "}
                    applies for supplier search, product checks, and order coordination.
                  </p>
                ) : (
                  <p className="mt-3 leading-7 text-slate-600">{step.description}</p>
                )}
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
