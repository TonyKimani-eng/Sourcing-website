import { ChevronDown } from "lucide-react";
import { Container } from "@/components/Container";
import { SectionHeader } from "@/components/SectionHeader";
import { siteContent } from "@/data/site";

export function Faq() {
  return (
    <section id="faq" className="bg-[#f8fbff] py-20 sm:py-28">
      <Container>
        <SectionHeader
          eyebrow="FAQ"
          title="Common questions before importing"
          description="Quick answers about timing, sourcing, consolidation, payments, and restricted goods."
        />
        <div className="mx-auto grid max-w-4xl gap-3">
          {siteContent.faqs.map((faq, index) => (
            <details
              data-reveal
              style={{ ["--reveal-delay" as string]: `${index * 50}ms` }}
              className="group rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-sm transition open:border-teal-200 open:shadow-soft"
              key={faq.question}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-extrabold text-navy-950 sm:text-lg [&::-webkit-details-marker]:hidden">
                {faq.question}
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal-600 transition duration-300 group-open:rotate-180 group-open:bg-teal-500 group-open:text-white">
                  <ChevronDown className="h-5 w-5" />
                </span>
              </summary>
              <p className="mt-4 leading-7 text-slate-600">{faq.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
