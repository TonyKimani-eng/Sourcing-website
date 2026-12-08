import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ButtonLink";
import { Container } from "@/components/Container";
import { WhatsAppIcon, whatsAppLink } from "@/components/WhatsAppIcon";
import { routePath } from "@/data/paths";
import { siteContent } from "@/data/site";

export function ContactCta() {
  const { finalCta, brand } = siteContent;

  return (
    <section id="contact" className="bg-white px-4 py-20 sm:py-28">
      <Container
        className="relative overflow-hidden rounded-3xl bg-navy-950 px-6 py-14 text-center text-white shadow-soft sm:px-10 lg:py-20"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_20%,rgba(255,74,28,0.25),transparent_28rem),radial-gradient(circle_at_84%_80%,rgba(245,200,95,0.18),transparent_28rem)]" />
        <svg className="absolute inset-0 h-full w-full opacity-25" viewBox="0 0 800 300" preserveAspectRatio="none" aria-hidden="true">
          <path className="route-dash" d="M-20 240 C 180 120, 320 300, 520 150 S 760 60, 820 110" fill="none" stroke="#f5c85f" strokeWidth="2" />
        </svg>
        <div data-reveal className="relative">
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-gold-400">Contact</p>
          <h2 className="mx-auto mt-4 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
            {finalCta.headline}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/[0.72] sm:text-lg sm:leading-8">{finalCta.description}</p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <ButtonLink href={`${routePath("/products")}#sourcing-order`} variant="gold" className="group w-full gap-2 sm:w-auto">
              {finalCta.button}
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </ButtonLink>
            <a
              href={whatsAppLink(brand.phone, "Hi Teekay, I'd like a quote for importing from China.")}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 text-sm font-extrabold text-white transition hover:-translate-y-0.5 sm:w-auto"
            >
              <WhatsAppIcon /> WhatsApp us
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
