"use client";

import Image from "next/image";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthButtons } from "@/components/Auth";
import { WhatsAppIcon, whatsAppLink } from "@/components/WhatsAppIcon";
import { assetPath, routePath } from "@/data/paths";
import { siteContent } from "@/data/site";
import { navHref } from "@/data/nav";

export function SiteHeader({ onHome = true }: { onHome?: boolean }) {
  const { brand, nav } = siteContent;
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setIsMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isMenuOpen]);

  const solid = isScrolled || isMenuOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        solid
          ? "bg-navy-950/95 shadow-[0_10px_40px_rgba(3,20,38,0.35)] backdrop-blur-md"
          : "bg-gradient-to-b from-navy-950/80 to-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:h-20 sm:px-6 lg:px-8">
        <a href={onHome ? "#top" : routePath("/")} className="flex min-w-0 items-center gap-3">
          <Image
            src={assetPath(brand.logo)}
            alt={`${brand.name} logo`}
            width={48}
            height={48}
            className="h-10 w-10 shrink-0 rounded-full bg-white object-contain p-0.5 ring-2 ring-gold-400/60 sm:h-12 sm:w-12"
            priority
          />
          <span className="hidden min-w-0 leading-tight text-white min-[420px]:block">
            <span className="block text-sm font-extrabold sm:text-base">{brand.shortName}</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-400 sm:text-[11px]">
              Sourcing &amp; Shipping
            </span>
          </span>
        </a>

        <nav className="ml-auto hidden items-center gap-0.5 xl:flex" aria-label="Main">
          {nav.map((item) => (
            <a
              href={navHref(item, onHome)}
              className="whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
              key={item}
            >
              {item}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-3">
          <AuthButtons compact />
          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-gold-400 hover:text-gold-400 xl:hidden"
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {isMenuOpen ? (
        <nav id="mobile-menu" className="menu-in border-t border-white/10 bg-navy-950 px-4 pb-6 pt-2 xl:hidden" aria-label="Mobile">
          <div className="mx-auto grid max-w-7xl gap-1 sm:grid-cols-2">
            {nav.map((item) => (
              <a
                href={navHref(item, onHome)}
                onClick={() => setIsMenuOpen(false)}
                className="flex min-h-12 items-center rounded-xl px-4 text-base font-bold text-white/90 transition hover:bg-white/10 hover:text-gold-400"
                key={item}
              >
                {item}
              </a>
            ))}
          </div>
          <a
            href={whatsAppLink(brand.phone, "Hi Teekay, I'd like help importing from China.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mx-auto mt-4 flex min-h-12 max-w-7xl items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-extrabold text-white"
          >
            <WhatsAppIcon /> Chat on WhatsApp
          </a>
        </nav>
      ) : null}
    </header>
  );
}
